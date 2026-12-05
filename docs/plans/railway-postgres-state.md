# Spec — Estado compartido en Postgres para `api`, `record` y `oracle` en Railway

Estado: **propuesto el 5 dic 2026** (pendiente de aprobación e implementación).
Relacionado: [AGENTS.md](../../AGENTS.md) · [docs/plans/seeker-app.md](seeker-app.md)

---

## 1. Contexto y estado actual en Railway

El 5 dic 2026 se ajustó el proyecto `longtail-macro` (`production`) en Railway para que sea consumido directamente por la app mobile (`mobile/`):

- **`web` dado de baja:** eliminado porque solo se usa el backend y la app mobile consume los endpoints directamente por HTTPS.
- **`api`** (`api-rs`, binario `api`): expuesto en `https://api-production-e29f050e.up.railway.app` (`/health`, `/screener`, `/weekend`, `/tape`, `/news`, `/catalog`, `/insights`, `/desk`, `/mints`, `/backfill`, etc.), con el volumen `longtail-data` montado en `/data`.
- **`social`** (`api-rs`, binario `social`): desplegado en `https://social-production-b7aab98f.up.railway.app` (`/health`, `/calls`, `/calls/{id}`, `/feed`, `/leaderboard`, `/push-token`, más los workers `resolve_due` y `notify_shifts`).
- **`Postgres`** (`ghcr.io/railwayapp-templates/postgres-ssl:18`): provisionado en el mismo entorno para `social`.

Con esto cubrimos el 100% de las rutas que hoy consume la app mobile (`M1–M8`).

---

## 2. El problema

Aunque `api` y `social` funcionan en producción, **`record` y `oracle` no están corriendo en Railway**, por lo que las funcionalidades históricas, boletines y anclajes del oráculo están vacíos en el backend público:

- `GET /status` → `404` (`"Todavía no hay estado del recorder."`)
- `GET /bulletins` → `open: null, close: null, weekend: null, live: null`
- `GET /snapshots` → solo contiene los archivos `data/sample/*.json`
- `GET /oracle` → `404` (`"Todavía no hay estado del oráculo."`)
- `GET /anchors` → `{"cluster":"devnet","anchors":[]}`

### Por qué no se pudieron levantar como servicios separados tal cual están hoy

1. **Restricción de volúmenes en Railway:** un volumen persistente (`longtail-data` → `/data`) solo puede montarse en **un único servicio** (`api`). Hoy `api`, `record` y `oracle` coordinan estado leyendo y escribiendo archivos locales bajo `DATA_DIR` (`/data/YYYY-MM-DD/*.json`, `/data/status.json`, `/data/oracle.json`, `/data/anchors.json`), por lo que servicios separados en Railway no comparten `/data`.
2. **Aislamiento del keypair devnet ([AGENTS.md](../../AGENTS.md)):**
   > *"Only `oracle` and the `anchor` tool mount the devnet keypair, read-only. Never mount it in `web`, `api` or `recorder`."*
   Meter `record` y `oracle` dentro del mismo contenedor que `api` resolvería el disco compartido, pero rompería la regla de seguridad de no exponer el keypair devnet a `api` ni `record`.
3. **Carga del keypair en Railway:** hoy `api-rs/src/bin/oracle.rs` solo lee `ANCHOR_KEYPAIR` como ruta a un archivo JSON en disco (`Keypair::load`), no desde una variable de entorno secreta.

---

## 3. Propuesta (Opción B) — Estado compartido en Postgres + servicios aislados

Aprovechar la instancia **Postgres** ya provisionada en Railway para compartir `snapshots`, `status`, `oracle` y `anchors` entre servicios independientes, manteniendo el modo disco local sin cambios para `compose.yaml` (`fx-server`) y los tests.

### 3.1. Regla dual-mode (`DATA_DIR` vs. `DATABASE_URL`)

- **Sin `DATABASE_URL`:** `api`, `record` y `oracle` siguen leyendo y escribiendo en `DATA_DIR` (`data/`) exactamente igual que hoy (cero cambios para `compose.yaml`, `fx-server` y `cargo test --locked`).
- **Con `DATABASE_URL`:** leen y escriben en Postgres (reutilizando el helper de conexión y TLS de `api-rs/src/social.rs`, incluyendo `?sslmode=disable` sobre la red privada `postgres.railway.internal`).

### 3.2. Esquema mínimo en Postgres

```sql
CREATE TABLE IF NOT EXISTS state_snapshots (
    path TEXT PRIMARY KEY,          -- ej. data/2026-12-05/2026-12-05T23-00-00.000Z.json
    day TEXT NOT NULL,              -- YYYY-MM-DD (o 'sample')
    name TEXT NOT NULL,             -- <ISO-con-guiones>.json
    captured_at TEXT NOT NULL,      -- ISO UTC con milisegundos
    bytes BIGINT NOT NULL,
    sha256 TEXT NOT NULL,
    body TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_state_snapshots_captured_at ON state_snapshots (captured_at);

CREATE TABLE IF NOT EXISTS state_kv (
    key TEXT PRIMARY KEY,           -- 'status' | 'oracle' | 'anchors' | 'backfill'
    body JSONB NOT NULL,
    updated_at TEXT NOT NULL
);
```

### 3.3. Cambios por módulo en `api-rs`

1. **Módulo compartido `pg` / `store`:** extraer `connect` / `tls_connector` / `wants_tls` / `db_error` desde `api-rs/src/social.rs` a un módulo compartido para no duplicar lógica de conexión ni manejo de errores.
2. **`snapshots.rs` y `status.rs` (`record`):**
   - `record` escribe cada snapshot en `state_snapshots` (calculando `sha256` una vez) y actualiza `state_kv['status']` tras cada intento.
   - `Status::load` arranca desde `state_kv['status']` para conservar `lastOk*` entre reinicios.
3. **`bulletin.rs`:**
   - Seleccionar pares (`live`, `close`, `open`, `weekend`) leyendo metadatos y contenido de `state_snapshots` (ignorando `data/sample/`).
4. **`oracle.rs`, `anchors.rs` y `solana.rs` (`oracle`):**
   - Implementar `Snaps` sobre Postgres (`PgSnaps`) para `before(target, max_ms)` y `after(target, max_ms)` usados en commit (`09:25 ET`) y resolve (`10:00 ET`).
   - `load_weeks`, `Oracle::save` y `anchors::{load, append}` leen/escriben `state_kv['oracle']` y `state_kv['anchors']`.
   - En `solana.rs` / `bin/oracle.rs`: aceptar `ANCHOR_KEYPAIR_JSON` (variable secreta con el arreglo JSON de 64 bytes) además de `ANCHOR_KEYPAIR` (ruta de archivo), validando longitud y clave pública y sin imprimir nunca el secreto en logs o errores.
5. **`server.rs` (`api`):**
   - `GET /snapshots`, `GET /snapshot/{day}/{name}`, `GET /status`, `GET /bulletins`, `GET /anchors`, `GET /oracle` y `GET /backfill` leen del store Postgres cuando `DATABASE_URL` está configurada (con fallback a `DATA_DIR` si algún archivo estático como `data/sample` o `data/backfill/weekends.json` solo vive en disco).
   - `anchors::verify` valida `hash_matches` y `snapshot_matches` contra el `sha256` almacenado en `state_snapshots`.
   - Todas las rutas de `api` mantienen `GET`/`HEAD` únicamente (`405` para el resto).

### 3.4. Topología final en Railway (`longtail-macro` / `production`)

| Servicio | Binario (`api-rs`) | Dominio público | Variables clave | Acceso a secretos |
|---|---|---|---|---|
| `api` | `api` | Sí (`api-production-e29f050e.up.railway.app`) | `DATABASE_URL`, `COINGECKO_API_KEY`, `DATA_DIR` | Solo `COINGECKO_API_KEY` |
| `record` | `record` | No | `DATABASE_URL`, `COINGECKO_API_KEY` | Solo `COINGECKO_API_KEY` |
| `oracle` | `oracle` | No | `DATABASE_URL`, `ANCHOR_RPC` (devnet), `ANCHOR_KEYPAIR_JSON` | **Único** con keypair devnet (sin `COINGECKO_API_KEY`) |
| `social` | `social` | Sí (`social-production-b7aab98f.up.railway.app`) | `DATABASE_URL`, `COINGECKO_API_KEY`, `SOLANA_RPC_URL` | Solo `COINGECKO_API_KEY` |
| `Postgres` | Imagen oficial | No (red privada) | `DATABASE_URL` | Credenciales DB |

---

## 4. Fases de implementación y criterios de aceptación

1. **Fase 1 — Conexión compartida + tests unitarios:** extraer conexión Postgres de `social.rs` y agregar `Keypair::from_json` en `solana.rs` con tests de validación (sin imprimir secretos).
2. **Fase 2 — Store Postgres para `record` (`snapshots` + `status` + `bulletin`):** escribir y consultar `state_snapshots` y `state_kv['status']`, manteniendo paridad de JSON en `/snapshots`, `/snapshot/{day}/{name}`, `/status` y `/bulletins`.
3. **Fase 3 — Store Postgres para `oracle` y `anchors`:** implementar `PgSnaps`, persistencia de `oracle` y `anchors` en `state_kv`, y `ANCHOR_KEYPAIR_JSON` en `bin/oracle.rs`.
4. **Fase 4 — Despliegue en Railway y verificación:** crear servicios `record` y `oracle` en Railway, configurar `DATABASE_URL` en `api`/`record`/`oracle` y cargar `ANCHOR_KEYPAIR_JSON` devnet en `oracle`.

### Hecho cuando

- [ ] `cargo test --locked` en `api-rs/` pasa en verde (incluyendo tests de `Keypair::from_json`, store/serialización y modo disco intacto).
- [ ] `compose.yaml` sin `DATABASE_URL` sigue funcionando idéntico sobre `./data`.
- [ ] En Railway, `record` escribe snapshots y actualiza `GET /status`, `GET /snapshots` y `GET /bulletins`.
- [ ] En Railway, `oracle` arranca con su keypair devnet aislado, publica su `payer` en `GET /oracle` y `GET /anchors` responde sin errores.
- [ ] Ningún servicio distinto de `oracle` tiene acceso a `ANCHOR_KEYPAIR` / `ANCHOR_KEYPAIR_JSON`.
- [ ] CI en `.github/workflows/ci.yml` (`cargo test`, `docker compose build`, `osv-scanner`) pasa en verde.
