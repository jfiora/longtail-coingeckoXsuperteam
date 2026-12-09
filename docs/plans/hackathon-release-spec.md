# Spec — Fases Pendientes hacia Release v1.0 (Hackathon Superteam × CoinGecko × Seeker)

**Estado:** Fases A y B completadas (Fases C–D pendientes de ejecución según [`AGENTS.md`](../../AGENTS.md))  
**Fecha:** 8 dic 2026  
**Deadline del track:** **15 dic 2026, 23:59 UTC** *(Listing: "Long Tail: Seeker Mobile Apps with CoinGecko Data")*  
**Documentos relacionados:** [`AGENTS.md`](../../AGENTS.md) · [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md) · [`seeker-app.md`](seeker-app.md) · [`product-v3.md`](product-v3.md) · [`railway-postgres-state.md`](railway-postgres-state.md)  
**Issues abiertas vinculadas:** `#9`, `#10`, `#11`, `#12`, `#18`

---

## 1. Propósito de este Spec

Unificar en un plan ejecutable, honesto y acotado a los **7 días restantes** las brechas reales detectadas tras el merge de `PR #24` (`cf405fd`), reconciliando la identidad visual de **MacroStrategy** con el foco del jurado de **Solana Mobile Seeker + CoinGecko Long-Tail Data**.

El objetivo es pasar de una app visualmente sólida pero con datos fríos y features simuladas a un producto **listo para el Solana dApp Store**, con tesis clara, adaptable a cualquier token del *long tail* de Solana y totalmente usable por un juez desde cero.

---

## 2. Diagnóstico Real de Partida (Auditado el 8 dic 2026)

### 2.1 Lo que ya funciona en `main`
- **`api-rs`:** 200 tests en verde (`199` unitarios + `1` parity en `cargo test --locked`). Clave de CoinGecko aislada en servidor (`cg.rs`), rutas públicas `GET`/`HEAD` (`server.rs`), `social` con verificación Ed25519 + nonce de un uso + verificación de Memo on-chain en devnet (`social.rs`).
- **Infra Railway:** `api-production-e29f050e.up.railway.app` y `social-production-b7aab98f.up.railway.app` responden `200 {"ok":true}` en `/health`.
- **`mobile/`:** App Android nativa (Expo + RN 0.88 + `@wallet-ui/react-native-kit` MWA + Reanimated 4) con el diseño editorial Receipts (`PR #24`), dock convexo de 5 tabs (`Tape`, `Theses`, `Brief`, `Ranks`, `Me`), caché MMKV (`stale-while-revalidate`), sello `VerdictStamp` con haptics y `ShareReceiptModal` con exportación PNG nativa.

### 2.2 Brechas bloqueantes encontradas en producción y código
1. **Screener vivo mayormente en `WAIT` (`31/32`):** En `GET /screener?universe=all` sobre Railway, solo `STRK` arrojó veredicto direccional (`long`, `71`). Todos los RWAs (`8/8`) y `31/32` filas devolvieron `side: null` (`WAIT`) y `convictionScore: 0`, porque `analytics.rs` evalúa únicamente velas diarias (`1d`) con umbral rígido (`score >= 60 && margin >= 12`) y `screener.rs` fuerza `conviction_score = 0` cuando `guardrail_active` es verdadero. Activos con dislocación real en `/weekend` (`KORU +6.47%`, `SOXL +6.44%`, `ANT` con 19 velas) figuran sin lectura útil.
2. **Ruido y timeout en frío en `/screener`:** Aparecen `SOFID` (`$0.999`), `FIGR_HELOC` (`$1.02`) y duplicados (`SOL`/`WSOL`, `BTC`/`WBTC`/`CBBTC`, `XAU`/`PAXG`), mientras `MSTR` (presente en `/weekend`) falta en `/screener`. Además `server.rs` pre-calienta `/weekend` al boot (`spawn_weekend_keeper`) pero **no pre-calienta `/screener`**, causando timeouts >10s en frío.
3. **`social` vacío (`N = 0`):** En Railway, `/leaderboard` devuelve `{"engine":{"n":0},"auditors":[]}` y `/feed` devuelve `{"calls":[]}`. No corre un Engine bot en devnet acumulando historial real ni existe `GET /calls?address=<pubkey>` para recuperar calls abiertos/resueltos tras reinstalar.
4. **Fricción para jueces y demos:** No hay airdrop devnet in-app cuando el saldo es `0 SOL` (`assertCanPayTransactionFee` corta con error); sellar un call exige **2 firmas MWA** (tx Memo + `signMessages`) y un único vencimiento fijo de **1 hora** (`CALL_TTL_SECS = 3600`), impidiendo ver una resolución en vivo durante una demo de 3 minutos; y sellar `wait` siempre resuelve `flat`.
5. **Features móviles simuladas o desconectadas:**
   - `ScanMintModal` tiene visor láser pero **no abre la cámara** ni consulta `GET /catalog?q=` ni verifica un mint SPL arbitrario.
   - `SmcChartSvg` dibuja una caja `FVG ZONE` y línea de `sweep` en coordenadas fijas ignorando `tape.data.paint`.
   - `ShareReceiptModal` usa un pseudo-QR 7×7 no escaneable (`buildMiniQrCells`) y una curva `Math.sin` sintética (`buildTrajectoryPoints`) en lugar de datos reales.
   - `AndroidWidgetModal` es un modal de preview y su toggle `ON/OFF` en `Me` es un `useState` sin persistencia ni widget real.
   - El botón `★` en `Tape` no sincroniza `follow` con `social`, `FollowFeature` aborta en silencio si falta `EXPO_PUBLIC_EAS_PROJECT_ID`, y `social` no envía push al resolverse una tesis.
6. **Entrega e idioma:** `README.md` está en español, la atribución en UI mezcla `"Coingecko"` con `"CoinGecko"`, y falta publicar el APK release + video demo ≤ 3 min.

---

## 3. Tesis Unificada del Producto

> **MacroStrategy — 24/7 Wall Street & Solana Conviction Desk**  
> *Verify the noise. Seal the thesis. Zero deletes.*

1. **Por qué solo tiene sentido en el teléfono (Seeker):** Combina vigilancia 24/7 de **RWAs tokenizados** (cuando Wall Street cierra y el precio en Solana se despega del cierre NYSE) con un **escáner QR/Mint de 3 segundos para cualquier token long-tail de Solana**, push notifications accionables y sellado criptográfico en un tap desde el bolsillo.
2. **Adaptabilidad real (Long Tail):** No se limita a una lista fija de 32 activos; cualquier mint SPL escaneado por cámara o buscado por nombre se audita on-chain vía CoinGecko y permite sellar una tesis verificable.
3. **Motor vs. Instinto sin humo:** Todas las posturas (del Motor y de los usuarios) se sellan como Memo en Solana devnet y se resuelven contra el dato real de CoinGecko como árbitro.

---

## 4. Invariantes (No Negociables según `AGENTS.md`)

- **Un solo backend (`api-rs/`):** No agregar servidores en Node/Python ni otros lenguajes.
- **Superficie pública `api` read-only (`GET`/`HEAD`):** Todo lo nuevo en `api` retorna `405` para otros métodos. Los `POST` viven exclusivamente en `social`.
- **Aislamiento estricto de secretos:** La `COINGECKO_API_KEY` nunca entra en el APK ni en logs/errores. Solo `oracle` (y `anchor`) montan el keypair de devnet en modo lectura; `api`, `record`, `social` y `mobile` nunca montan keypairs.
- **Devnet solamente:** Sin ejecución de swaps, sin fondos reales y sin mainnet.
- **Honestidad de datos:** Dato faltante = `—`, nunca `0`. Todo porcentaje de acierto muestra `N`. Precios fuera de horario NYSE y series spot se etiquetan como proxy. Atribución unificada: **`Data by CoinGecko API`** y disclaimer **`Not financial advice. Market data for informational verification only.`**
- **UI 100% en inglés** (incluyendo errores nuevos visibles y `README.md`).

---

## 5. Fases Pendientes

### Fase A — Datos Vivos, Motor Multi-Timeframe y Screener Sano (`api-rs`) ✅ COMPLETADA
**Objetivo:** Eliminar el "todo en `WAIT` / `0`", acelerar `/screener` en frío y limpiar el catálogo.

#### A.1 Pre-calentamiento de `/screener` al boot (`api-rs/src/server.rs`) — ✅
- [x] Agregar `spawn_screener_keeper` junto a `spawn_weekend_keeper` en `live_router`:
  - Calienta `Universe::All` al iniciar y lo refresca periódicamente antes de expirar `SCREENER_STALE` (evitando bloquear requests de la app en Railway).
  - Mantener el patrón *stale-while-revalidate* sin fan-outs duplicados (`screener_build_lock`).

#### A.2 Higiene del catálogo y cobertura RWA (`api-rs/src/catalog.rs`, `screener.rs`, `sessiondesk.rs`) — ✅
- [x] Ampliar `STABLES` para excluir stablecoins/tokens de paridad fija observados (`sofid`, `figr_heloc`, etc.) y filtrar monedas cuyo `current_price` sea estable pegado a `$1.00` si pertenecen a categorías stablecoin.
- [x] Deduplicar equivalentes wrapped manteniendo la entrada canónica de mayor liquidez/relevancia (`sol` vs `wsol`, `btc` vs `wbtc`/`cbbtc`, `xau` vs `paxg` claramente diferenciados por universo `rwa` vs `solana`).
- [x] Asegurar presencia de los RWAs insignia (incluyendo `MSTR`, `NVDA`, `TSLA`, `SPYx`/`SPY`, `XAU`) cuando estén en `/rwas/markets`.
- [x] Si un RWA en `/weekend` tiene `< 20` velas diarias on-chain (ej. `ANT` con 19, `KORU`, `SOXL`), habilitar fallback a `/rwas/{id}/market_chart` (`tokenized_prices`) para el cálculo de cinta/tendencia, marcando `source = "coingecko-rwa-proxy"` (o nota explícita) en lugar de devolver `unavailable`.

#### A.3 Motor Multi-Timeframe y Score Continuo (`api-rs/src/tape.rs`, `analytics.rs`, `screener.rs`) — ✅
- [x] Extender `Timeframe` en `GET /tape` para soportar `15m`, `1h`, `4h` además de `1d`, `1w`, `1M`:
  - Pools Solana: `/onchain/networks/solana/pools/{pool}/ohlcv/minute?aggregate=15` (`15m`) y `/ohlcv/hour?aggregate=1|4` (`1h`, `4h`).
  - Fallback spot: `/coins/{id}/ohlc?vs_currency=usd&days=1|7` cuando no hay pool Solana calificado.
- [x] Separar **Conviction Score (`0–100`)** de **Guardrail**:
  - Cuando haya `>= 20` velas cerradas pero el margen entre `long_score` y `short_score` sea `< 12` o `< 60`, conservar `tapeScore` y `convictionScore` reales calculados (no pisarlos a `0`), exponiendo `side: null` (`Range / Wait`) junto con `lean: "long" | "short" | "neutral"` y `atr` para la banda de rango.
  - En RWAs, incorporar el `|gap|` contra cierre NYSE y la paridad entre emisores al sesgo/alerta cuando el mercado NYSE está cerrado.

---

### Fase B — Engine Bot 24/7, Horizontes Rápidos y Auditabilidad en `social` (`api-rs`) ✅ COMPLETADA
**Objetivo:** Poblar `Ranks` y `Theses` con historial real verificable (`N > 0`), permitir resoluciones en `15m` y sincronizar calls por wallet.

#### B.1 Engine Bot automático en devnet (`api-rs/src/bin/oracle.rs`, `api-rs/src/engine_bot.rs`, `api-rs/src/solana.rs`) — ✅
- [x] Agregar un subcomando/loop en `oracle` (`oracle engine [--once]` y opcionalmente concurrente en `oracle run` cuando hay `ENGINE_BOT=1` o `SOCIAL_BASE_URL`/`ENGINE_SOCIAL_URL`) que cada ciclo tome las principales oportunidades de `GET /screener` (RWAs + Solana), construya los términos canónicos, firme y envíe la tx `Memo` en devnet y la registre en `POST /calls` (`engine` + address pública del oráculo), soportando `ANCHOR_KEYPAIR_JSON` además de `ANCHOR_KEYPAIR`.
- Resultado esperado: al llegar al 15 dic, el tablero público tendrá `N >= 50` tesis resueltas reales con enlace verificable a Solana Explorer.
- **Estado de `#18` (`railway-postgres-state.md`):** Mantener el dual-mode Postgres para `record`/`oracle` solo si no bloquea la entrega de `Engine Bot` y `Token Check`; si el tiempo aprieta, priorizar que `oracle` (con su keypair devnet) alimente `social` vía HTTPS contra Railway sin requerir migrar todo `snapshots`/`status` a Postgres. *(Ver Decisión Abierta 1).*

#### B.2 Horizontes `15m | 1h | 4h | 24h`, `Range` con Banda ATR y 1 Firma MWA (`api-rs/src/social.rs`, `resolve.rs`, `track.rs`) — ✅
- [x] **Horizontes soportados:** Permitir `horizon: "15m" | "1h" | "4h" | "24h"` (default `1h` para retrocompatibilidad). `check_payload` valida que `expiresAt - at` coincida exactamente con el horizonte elegido (`900s`, `3600s`, `14400s`, `86400s`).
- [x] **`Range` reemplaza a `Wait` firmable:**
  - Añadir lado `"range"` con banda explícita (`bandPct`, derivada de `ATR_14` del timeframe, piso `0.35%`) incluida en los términos hasheados del Memo.
  - `resolve::judge_with_band`: `"range"` gana (`win`) si `|(at_expiry - sealed) / sealed| <= bandPct`, de lo contrario `loss`. Mantener lectura de `"wait"` solo por compatibilidad con registros históricos.
- [x] **Reducción de fricción a 1 firma MWA:**
  - Permitir que `POST /calls` acepte autenticación derivada de la propia transacción devnet (`v: 2` con `247macro:v2:<hash>` donde `nonce`, `exp` y parámetros forman parte de los términos del Memo firmado por `fee_payer == address`), manteniendo compatibilidad con el sobre `{address, signature, payload}` (`v: 1`) existente.
- [x] **Consulta por wallet:** Agregar `GET /calls?address=<pubkey>&status=open|resolved|all` (solo lectura, con límite y validación base58) para que `Theses` y `Me` recuperen todas las tesis del usuario desde Postgres sin depender del almacenamiento local MMKV.
- [x] **Push al resolver tesis:** En `resolve_due()` de `social.rs`, cuando una tesis pasa de abierta a `win`/`loss`, si el `address` tiene `ExpoPushToken` registrado en `social_push_tokens`, enviar push inmediata (`track::resolved_alert_text`).

---

### Fase C — Long-Tail Onchain Scanner & Experiencia Nativa Seeker (`api-rs` + `mobile/`)
**Objetivo:** Convertir las piezas simuladas en capacidades móviles reales que exploten CoinGecko Onchain y el hardware del teléfono.

#### C.1 Endpoint Long-Tail `GET /token-check` (`api-rs`)
- Nuevo endpoint `GET /token-check?mint=<base58>` (y soporte de búsqueda por `?q=` vía `catalog::search_catalog`):
  - Consulta en CoinGecko (cacheados 60s):
    1. `/onchain/networks/solana/tokens/{mint}` (precio, FDV/MCap, volumen 24h, metadata).
    2. `/onchain/networks/solana/tokens/{mint}/pools?page=1` (liquidez del pool principal en USD, par, edad/created_at si existe, dirección del pool).
    3. `/onchain/networks/solana/tokens/{mint}/trades` o métricas de `transactions` del pool (buys vs sells recientes).
    4. `/onchain/networks/solana/tokens/{mint}/info` o `/top_holders` si están disponibles en el plan actual; si un campo no viene en la respuesta, devolver `null` (renderizado como `—`, jamás inventado).
  - Calcula de forma determinista **`SafetyGrade` (`A`..`F`)** y lista `reasons[]` en inglés claro citando cada cifra real de CoinGecko.
  - Devuelve también `assetId` / `poolAddress` para navegar directo al expediente y poder sellar una tesis sobre **cualquier token SPL**, incluso si no está en las 32 filas del screener.

#### C.2 Cámara QR Real + Mint Check en `ScanMintModal` (`mobile/`)
- Instalar `expo-camera` (compatible con Expo SDK 58 y prebuild Android) con permiso `CAMERA` declarado limpiamente en `mobile/app.json`.
- En `ScanMintModal`:
  - Vista de cámara real con el retículo carmesí ya diseñado; al detectar un QR (dirección Solana base58, URI `solana:<mint>`, o URL de Jupiter/DexScreener/Birdeye/Pump que contenga un mint base58), parsear el mint automáticamente con feedback háptico (`impactAsync(Medium)`).
  - Mantener fallback de pegado directo de mint y búsqueda en vivo contra `GET /catalog?q=...` + `GET /token-check?mint=...` (para que funcione perfecto también en emulador sin cámara física).
  - Mostrar tarjeta de **3-Second Safety Grade (`A–F`)** con liquidez, edad/volumen, buys/sells y botón directo a `Open Evidence & Seal`.
  - Si `grade === 'F'`, no bloquear el call pero mostrar advertencia explícita antes de sellar: `"High-risk pool — your sealed record will show it."`

#### C.3 Faucet Devnet In-App + Selector de Horizonte y `Range` (`mobile/`)
- **Devnet Airdrop:** En `WalletConnectModal` y en `CallFeatureTake` (cuando `balance < fee`), agregar botón `"Request 1 Devnet SOL"` (`requestAirdrop` sobre el RPC devnet activo + link fallback a `https://faucet.solana.com` copiando la address al portapapeles si el RPC público rate-limitea).
- **Horizontes (`15m`, `1h`, `4h`, `24h`) y selector `Bullish | Range | Bearish`:**
  - Mostrar antes de firmar la regla exacta de resolución (ej. `"15m Range: Confirmed if expiry stays within ±0.8% of $133.25"`).
  - Permitir sellar múltiples calls del mismo activo a lo largo del tiempo (no pisar el historial por `(address, assetId)`).
- **Selector de timeframe en Expediente y Brief:** Chips `15m | 1h | 4h | 1d` leyendo `GET /tape?tf=...`.

#### C.4 Honestidad Visual: Gráficos Reales, Share Card Real y Atribución (`mobile/`)
- **`SmcChartSvg` (`sparkline-svg.tsx`):** Renderizar `paint.boxes` (FVG / OB reales escalados al dominio `min..max` de los precios), `paint.band` (`high/low/eq`), `reading.entry` y `reading.level`. Si `paint.boxes` está vacío, **no dibujar ninguna caja `FVG ZONE` falsa**.
- **`ShareReceiptModal` (`share-receipt-modal.tsx`):**
  - Reemplazar `buildTrajectoryPoints` (actualmente `Math.sin`) por la serie real de precios de la ventana del call o, si no está disponible, una recta limpia `Sealed → Expiry` sin ondas inventadas.
  - Reemplazar `buildMiniQrCells` (actualmente un hash visual 7×7 no escaneable) por un QR real apuntando a `explorerTx(call.tx)` o por un sello tipográfico verificable con el hash y enlace real.
- **Atribución unificada:** Corregir `"Data by Coingecko API"` → **`"Data by CoinGecko API"`** en `screener-ui-attribution.tsx`, `share-receipt-modal.tsx`, `receipt-detail-modal.tsx`, `track-feature-feed.tsx`, `scan-mint-modal.tsx`, `android-widget-modal.tsx` y `settings-feature-entry.tsx`.

#### C.5 Sincronización de Follows + Push y Decisión sobre Android Widget (`mobile/`)
- **Follows & Push:** Sincronizar el botón `★` de `Tape` y `Brief` con `social` cuando haya wallet conectada (con opt-in de notificaciones claro). Añadir notificaciones locales programadas al vencimiento de un call abierto como respaldo inmediato cuando el dispositivo no tenga token EAS remoto.
- **Android Widget:** *(Ver Decisión Abierta 2)* Implementar widget real de Home Screen con `react-native-android-widget` mostrando Weekend Gap líder + calls abiertos, **o** remover el switch `ON/OFF` falso y dejar claro si es solo una vista previa o un widget nativo real.
- **Seeker Native Polish (si Fase A–C.4 cierra antes del 12 dic):**
  - Integrar resolución de dominios **`.skr`** (`seeker-domains`) en `Ranks` y `Me`.
  - Mostrar badge **Seeker Verified** mediante verificación de **Seeker Genesis Token (SGT)** (`seeker-genesis-token`).

---

### Fase D — Hardening, CI, README en Inglés, APK Release y Submit (`#12`)
**Objetivo:** Cero vulnerabilidades, prueba limpia en emulador reseteado, documentación impecable y submission enviada con colchón antes del **15 dic 23:59 UTC**.

1. **Seguridad y Auditoría:**
   - `cargo test --locked` en `api-rs/` (incluyendo tests nuevos de `token-check`, `15m/1h/4h`, `range`, `GET /calls?address=`).
   - `npm run typecheck`, `npm run lint:check`, `npm test`, `npm audit` en `mobile/`.
   - Escaneo OSV sin vulnerabilidades:
     ```bash
     docker run --rm -v "$PWD:/src:ro" -w /src ghcr.io/google/osv-scanner:latest \
       scan source -L package-lock.json -L mobile/package-lock.json -L api-rs/Cargo.lock
     ```
   - Confirmar 0 secretos en el repo y en el bundle del APK (`scripts/release-urls.test.mjs`).
2. **Documentación en Inglés (`README.md`):**
   - Reescribir `README.md` en inglés profesional conservando la separación histórica (`Before Dec 1` vs `MacroStrategy Seeker App`), con secciones explícitas exigidas por el track:
     - **"How CoinGecko API is used"** (endpoints RWA, Onchain Solana, Markets/OHLCV, News, Insights, Search + atribución `"Data by CoinGecko API"`).
     - **"How Solana Mobile is used"** (MWA, Memo Program v2 en devnet, `.skr`/SGT si entra, cámara QR, push alerts, Android native build).
     - Screenshots reales (2–4 capturas o GIFs) y link directo al APK en GitHub Releases.
3. **APK Release + E2E Limpio en Emulador:**
   - Construir release APK con `./scripts/release-apk.sh` apuntando a `https://api-production-e29f050e.up.railway.app` y `https://social-production-b7aab98f.up.railway.app` (o proxy GET-only si aplica).
   - Instalar en emulador Android limpio con Fake Wallet nueva y verificar flujo completo: *Connect → Request Devnet SOL → Scan/Search Long-Tail Token → Safety Grade → Brief Swipe → Seal 15m Thesis → Receive Resolution + Stamp Haptic → Share PNG Card → Inspect on Solana Explorer & Ranks (`N > 0`)*.
   - Publicar `v1.0.0` en GitHub Releases con el `.apk` adjunto.
4. **Video Demo (≤ 3 min) & Submission:**
   - Grabar flujo real en pantalla (sin mockups) destacando el problema 24/7, datos CoinGecko en vivo, hardware móvil + MWA + devnet Explorer.
   - Enviar en Superteam Earn antes del **15 dic, 23:59 UTC** (objetivo interno: **14 dic**).

---

## 6. Pruebas Derivadas del Spec

### Rust (`api-rs`)
- `analytics` / `tape`:
  - `15m`, `1h`, `4h` parsean y respetan velas cerradas; `< 20` velas nunca inventa lectura.
  - `convictionScore` refleja el cálculo real sin colapsar a `0` por margen bajo; `SOFID`/`FIGR_HELOC` quedan fuera de `/screener`.
- `token_check`:
  - Mint base58 inválido retorna `400`; mint válido sin pool devuelve grado `F`/sin liquidez con `—` sin inventar datos; `POST /token-check` retorna `405`.
- `social` / `resolve`:
  - Horizontes `15m`, `1h`, `4h`, `24h` validan `expiresAt - at` exacto y rechazan duraciones arbitrarias.
  - `"range"` gana cuando `|(expiry - sealed)/sealed| <= bandPct` y pierde fuera de la banda.
  - `GET /calls?address=...` filtra correctamente y rechaza addresses no base58.
  - `resolve_due` encola push al cerrar una tesis si existe token registrado.

### Mobile (`mobile/`)
- Tests unitarios puros (`src/lib/`): parser de QR/URL de mint Solana (`solana:`, Jupiter, DexScreener, raw base58), cálculo de banda `Range`, mapeo de `SafetyGrade A–F`, formateo con `—` (cero `0` falsos), verificación de atribución `"Data by CoinGecko API"`.
- `tsc --noEmit` y `expo lint` en verde.

---

## 7. Decisiones Abiertas para Aprobación del Mantenedor (Joaquín)

1. **Prioridad de `#18` (`railway-postgres-state.md`):** ¿Mantenemos `#18` completo (snapshots/record en Postgres) en esta semana, o lo diferimos post-hackathon para enfocar `oracle` en el **Engine Bot 24/7 hacia `social`** + `GET /token-check`? *(Recomendado: diferir `#18` completo y usar `oracle` directamente para alimentar `social` en devnet).*
2. **Android Home-Screen Widget:** ¿Invertimos ~1 día en hacerlo real con `react-native-android-widget`, o retiramos el modal/switch de preview en `Me` para evitar features simuladas frente al jurado? *(Recomendado: widget real si `Fase A + B + C.1–C.4` están listas al día 11 dic; si no, retirar el toggle fake).*
3. **Flujo de firma MWA (1 firma vs. 2 firmas):** ¿Aprobás simplificar `POST /calls` para autenticar con la propia tx Memo de devnet (1 solo popup de wallet para el usuario) manteniendo compatibilidad con tests?
4. **Seeker `.skr` + SGT (`seeker-domains`, `seeker-genesis-token`):** Confirmar si entra al cierre de la Fase C una vez estable el flujo core.
5. **Clave CoinGecko Analyst:** Confirmar vigencia del plan Analyst/Pro en Railway antes del **12 dic** (fecha límite mencionada en `product-v3.md`).

---

## 8. Cronograma Sugerido (8–15 dic 2026)

| Días | Foco | Entregable verificable |
|---|---|---|
| **8–9 dic** | **Fase A + B.1** | `/screener` pre-calentado y limpio; `15m`/`1h`/`4h`; Engine Bot corriendo en devnet (`N > 0` en `/leaderboard`). |
| **10 dic** | **Fase B.2 + C.1** | `Range` + horizontes `15m–24h` + `GET /calls?address=` + push al resolver + `GET /token-check?mint=`. |
| **11–12 dic** | **Fase C.2–C.5** | Cámara QR + Safety Check 3s + Airdrop devnet + gráficos SMC/Share Card reales + sync de follows/push (+ widget real o limpieza, `.skr`/SGT). |
| **13 dic** | **Fase D.1–D.2** | OSV + `npm audit` + `cargo test` en verde; `README.md` en inglés con screenshots/GIFs. |
| **14 dic** | **Fase D.3–D.4** | APK release probado en emulador limpio + GitHub Release + Video ≤ 3 min + Submit (colchón 24h antes del cierre). |
