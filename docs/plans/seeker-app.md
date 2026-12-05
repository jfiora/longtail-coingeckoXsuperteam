# Spec — MacroStrategy (Seeker Mobile App)

Estado: **aprobado el 4 dic 2026 · actualizado el 5 dic 2026 (pivote de producto y sistema visual)**.
Stack: Expo + React Native + TypeScript (mobile) · Rust (`api-rs` + `social`) · PostgreSQL (Railway).
Deadline del track: **15 dic 2026, 23:59 UTC**.
Fuente: listing *"Long Tail: Seeker Mobile Apps with Coingecko Data"* (Superteam Earn).

Decisiones del maintainer (4–5 dic): (1) binario separado `social` con POST; (2) Solana devnet; (3) `web/` no está inscripta en otro track; (4) postura/auditoría en paper sin fondos en juego; (5) emulador Android con Fake Wallet; (6) vencimiento único de 1 h; (7) identidad **MacroStrategy** en modo claro con rojo carmesí institucional y sistema de veredictos verificables (cero estética de apuestas o trading).

---

## 1. Identidad, Propuesta de Valor y Alcance

### Nombre y posicionamiento
- **Nombre:** **MacroStrategy** *(guiño directo a la convicción macro en mercados 24/7, con tono editorial serio).*
- **Tagline:** *Verify the noise. Seal the thesis.*
- **Qué ES:** Una app Android nativa de **inteligencia verificable para mercados 24/7 en Solana** (acciones tokenizadas, ETFs, commodities/RWA y crypto). Centraliza datos reales de CoinGecko, cruza precio contra el último cierre de la NYSE, liquidez real del pool, consenso entre emisores y estructura de mercado, y devuelve en una sola tarjeta un **veredicto accionable con evidencia citada** (*Qué pasó · A favor vs. En contra · Qué hacer ahora*). El usuario puede **respaldar o desafiar** ese veredicto firmándolo con su wallet (MWA) en Solana devnet, auditando en vivo si los datos del motor superan al instinto humano.
- **Qué NO ES:** No es un DEX, no es un bot de trading, no es un CoinMarketCap pasivo ni un casino estilo Pump.fun. No ejecuta swaps, no mueve fondos, no da consejos financieros ni obliga al usuario a interpretar 10 indicadores sueltos.

### El gancho central (por qué existe en mobile)
1. **Centraliza y resuelve en 5 segundos:** en lugar de abrir X, CoinMarketCap y un DEX para adivinar si un velazo de fin de semana es real o un pool vacío, MacroStrategy entrega el diagnóstico cerrado en una tarjeta legible por cualquier usuario.
2. **Solo tiene sentido en el bolsillo:** cuando Wall Street está cerrado y un RWA se despega del cierre NYSE o cambia de régimen con liquidez real, el diagnóstico llega por **push notification** directo al teléfono.
3. **Prueba criptográfica sin humo (*Motor vs. Instinto*):** cada lectura del usuario (a favor o en contra del motor) queda sellada con un Memo en Solana devnet contra el precio exacto de CoinGecko y se resuelve automáticamente al vencimiento.

Como `web/` no está inscripta en otro track, el repo entero es un único proyecto. El README separa lo anterior al 1 dic (`api-rs`, `web`, `oracle`) de lo nuevo desde el 1 dic (`mobile/`, servicio `social`, motor de veredictos y auditoría on-chain).

---

## 2. Sistema de Diseño: Paleta, Tipografía y Voz

### Filosofía visual
Estética **Editorial Financiera + Táctil Moderna** (cruce entre papel de prensa financiera y utilitario móvil limpio). Menos texto, más tarjetas visuales de lectura inmediata y jerarquía estricta: **máximo 4 datos visibles en primer nivel**; toda la profundidad técnica (SMC, Wyckoff, `score_tape`, pools, trades) vive detrás de un switch **Simple / Pro**.

### Paleta de colores — Light Mode + Rojo Carmesí Institucional

> **Regla de oro del color:** El **Rojo Carmesí** representa exclusivamente **autoridad, identidad MacroStrategy, verificación y sello on-chain**. **Nunca** se usa para pérdidas, caídas ni errores de mercado.

| Rol | Nombre | Hex | Uso exacto |
|---|---|---|---|
| **Fondo base** | Warm Paper | `#F7F6F3` | Fondo principal de pantallas (reduce fatiga visual y da tono editorial) |
| **Superficie Card** | Pure White | `#FFFFFF` | Tarjetas de veredicto, expediente, feed y bottom sheets |
| **Superficie sutil** | Stone Wash | `#EFEDE8` | Chips inactivos, contenedores de evidencia secundaria, skeleton loaders |
| **Borde** | Hairline Sand | `#E5E2DA` | Separadores `1px` de cards y divisores internos |
| **Texto primario** | Ink Black | `#141413` | Títulos, precios principales, veredictos |
| **Texto secundario** | Warm Slate | `#57554E` | Subtítulos, explicaciones cortas, labels |
| **Texto terciario** | Muted Stone | `#8A877E` | Timestamps, disclaimers, atribución CoinGecko, estado vacío `—` |
| **Marca / Sello** | **Institutional Crimson** | `#C41E3A` | Logo, CTA principal (*Seal on Solana*), sello de verificación, indicador de estado activo |
| **Marca pressed** | Deep Crimson | `#8E1228` | Estado *pressed* de botones primarios y borde de sello |
| **Marca tint** | Crimson Blush | `#FDF2F4` | Fondo suave de badges sellados on-chain y bloque *"Qué hacer ahora"* |
| **Alcista / Confirmado** | Deep Emerald | `#0F766E` | Lectura alcista (`BULLISH`), evidencia *A favor*, resolución `CONFIRMED` (tint `#ECFDF5`) |
| **Bajista** | Editorial Cobalt | `#1D4ED8` | Lectura bajista (`BEARISH`) (tint `#EFF6FF`) |
| **No confirmado / Alerta** | Muted Amber | `#B45309` | Evidencia *En contra*, resolución `MISSED`, advertencia de liquidez delgada o fuera de horario NYSE (tint `#FFFBEB`) |
| **Neutral / Esperar** | Cool Slate | `#475569` | Lectura `WAIT` / `NEUTRAL`, resolución `FLAT` (tint `#F1F5F9`) |

### Tipografía (2 familias livianas en el APK)
- **Inter** (`Medium 500`, `SemiBold 600`, `Bold 700`): títulos de cards, veredictos en lenguaje humano, navegación y botones.
- **JetBrains Mono** (`Regular 400`, `Medium 500`, `Bold 700`) con `fontVariant: ['tabular-nums']` obligatorio: precios, deltas, gaps vs. NYSE, liquidez, tasa de acierto + `N`, hashes de Solana y timestamps.

### Tono y reglas de copy (inglés en UI)
- **Acción operativa, nunca consejo financiero:** en lugar de *"Buy now"* o *"Enter Long"*, usar acciones claras sobre atención y riesgo: *"Thin weekend pool — wait for Monday NYSE open"*, *"Liquidity confirms move — monitor breakout zone"*, *"Issuers diverge 2.8% — do not chase spread"*.
- **Cero vocabulario de apuestas:** reemplazar `Bet / Win / Loss / Long / Short / Mirror` en el copy visible por `Seal Thesis / Confirmed / Missed / Flat / Bullish / Bearish / Wait / Back Engine / Challenge Engine`.
- **Honestidad de datos:** mostrar siempre `—` (nunca `0`) cuando falte un dato, etiquetar proxies y precios fuera de horario NYSE, y nunca mostrar porcentajes de acierto sin `N` visible (ej. `71% · N=14`).

---

## 3. Sistema de Animaciones y Haptics (A fondo)

Se descarta por completo cualquier animación tipo casino, slot machine o confeti (estilo Pump.fun). Todo el movimiento sigue una física **Editorial Táctil**: seco, con peso físico real, 60 fps en UI thread vía `react-native-reanimated` y sincronizado con `expo-haptics`.

| ID | Momento / Componente | Coreografía (`react-native-reanimated`) | Curva / Timing | Haptic (`expo-haptics`) |
|---|---|---|---|---|
| **A1** | **Verdict Stamp Reveal (M6)** *(animación firma)* | Al abrir una tesis resuelta, la tarjeta entra limpia y el sello carmesí (`CONFIRMED` / `MISSED` / `FLAT`) cae desde `scale: 2.2, opacity: 0, rotate: -14deg` a `scale: 1, opacity: 1, rotate: -4deg`. Al impactar: micro-vibración del card (`translateY: 3 → 0`) y anillo sutil de tinta carmesí que expande y desaparece (`opacity: 0.28 → 0`). | `withSpring({ damping: 14, stiffness: 260, mass: 1.1 })` + settle `180ms` | Al impacto exacto: `impactAsync(Heavy)` + `120ms` después `notificationAsync(Success)` si `CONFIRMED` o `Warning` si `MISSED` |
| **A2** | **On-Chain Seal Lock-in (M4)** | Al volver la firma de MWA y confirmarse el Memo en devnet, el botón carmesí se contrae a una píldora de verificación con checkmark trazado, y el hash del Memo aparece con *fade + slideUp* (`8px → 0`). | `withTiming(260ms, Easing.out(Easing.cubic))` | Al tocar *Seal*: `impactAsync(Medium)`. Al confirmar devnet: `notificationAsync(Success)` |
| **A3** | **Evidence Split Reveal (M3)** | Al abrir el expediente de un activo, las barras comparativas de *Supports (Emerald)* vs. *Contradicts (Amber)* crecen desde `width: 0%` con *stagger* de `60ms` entre ítems para dirigir la vista primero al veredicto y luego a la prueba. | `withTiming(340ms, Easing.out(Easing.quad))` | Ninguno (solo visual) |
| **A4** | **Simple ↔ Pro Mode Toggle (M3)** | Al activar **Pro Mode** (SMC, Wyckoff, `score_tape`, pools, trades), la sección técnica se despliega con transición de layout suave sin saltos bruscos ni re-render abrupto. | `LinearTransition.springify().damping(18).stiffness(180)` + `FadeInDown.duration(200)` | `selectionAsync()` |
| **A5** | **Briefing Feed Stagger (M2 / M8)** | Al cargar las tarjetas del *Daily Brief* o el *Track Record*, las primeras 5 cards entran con desplazamiento corto (`12px → 0`, `opacity: 0 → 1`) y *stagger* de `45ms`. | `FadeInUp.duration(240).delay(index * 45)` | `impactAsync(Light)` al completar pull-to-refresh |
| **A6** | **Back vs. Challenge Selector (M4)** | Selector segmentado táctil con indicador deslizante (`translateX`) que cambia sutilmente el borde del sheet entre Emerald (*Back Engine*) y Crimson (*Challenge Engine*). | `withSpring({ damping: 20, stiffness: 280 })` | `selectionAsync()` |
| **A7** | **Share Card Snapshot & Export (M6)** | Al tocar *Share Proof*, la *Evidence Card* hace un micro-lift (`scale: 1 → 0.97 → 1.02 → 1`) simulando impresión de tarjeta antes de invocar `react-native-view-shot` + Android Share Sheet nativo. | `withSequence(timing(90ms), spring(180ms))` | `impactAsync(Light)` |

### Reglas técnicas de animación
- **Worklets puros:** todas las animaciones corren en el UI thread (`useAnimatedStyle`, `useSharedValue`), nunca con `Animated` clásico en JS thread.
- **Accesibilidad:** respetar `useReducedMotion()` de Reanimated (si está activo, reemplazar springs/scales por fades simples de `150ms`).
- **Peso del APK:** cero archivos Lottie pesados ni librerías de partículas/confeti.

---

## 4. Requisitos del track que el diseño debe cumplir

- Scaffold con `npx solana-mobile@latest create` (template oficial). Parar ahí no alcanza.
- Connect y sign por MWA funcionando, probado primero con Fake Wallet.
- Clave de CoinGecko solo en backend. La app llama a `api-rs` y a `social`.
- Atribución `"Data by Coingecko API"` en cada pantalla con datos y en cada Share Card exportada.
- APK instalable en GitHub release, video ≤3 min, README con `"How Coingecko API is used"` y `"How Solana Mobile is used"`, `.env.example` sin claves.
- Sin web, PWA ni webview como app.

> **Nota técnica:** Expo Go no sirve porque MWA usa módulos nativos de Android. Se requiere *development build* (`npx expo run:android`) en el emulador `Medium_Phone` con Fake Wallet instalada y JDK 17.

---

## 5. Funcionalidad

### MVP (entra sí o sí)

| # | Feature | Enfoque MacroStrategy · Criterio de listo |
|---|---|---|
| **M1** | Connect y sign con MWA | Fake Wallet en emulador conecta, firma un mensaje y muestra la address abreviada. *(Completado en `main`)* |
| **M2** | **Daily Brief & Market Radar** | Pantalla principal abre con las **Verdict Cards** destacadas (activos con desvío real o gap NYSE) + acceso al radar completo desde `GET /screener`. Máx. 4 datos por card: activo, precio/gap NYSE, etiqueta de veredicto (`BULLISH` / `BEARISH` / `WAIT` + badge de liquidez) y línea corta de acción. Vacío `—` y nunca `0` si falta dato. |
| **M3** | **Evidence Dossier (Simple / Pro)** | Vista **Simple** por defecto: (1) Veredicto principal, (2) bloque **Supports vs. Contradicts** citando campos reales de CoinGecko (gap NYSE, reserva del pool, consenso de emisores), (3) caja carmesí **"What to watch now"**. Switch **Pro Mode**: despliega `score_tape`, lectura SMC/Wyckoff, niveles, pools, trades y proxies etiquetados. |
| **M4** | **Seal Thesis (Back or Challenge Engine)** | Desde cualquier expediente, el usuario elige **respaldar o desafiar** el veredicto del motor eligiendo postura (`BULLISH` / `BEARISH` / `WAIT`), firma por MWA una tx con **Memo en Solana devnet** que contiene el hash de `{asset, stance, engine_verdict, cg_price, timestamp, expiry_1h}` y registra en `social`. Paper: sin fondos en juego. |
| **M5** | **Resolución: Motor vs. Instinto** | Al vencer 1 h, el resolver compara contra el precio real de CoinGecko (etiquetando explícitamente cuando es precio tokenizado fuera de horario NYSE) y fija `confirmed` / `missed` / `flat` tanto para el usuario como para el veredicto original del motor. Sin simulaciones. |
| **M6** | **Verdict Stamp Reveal & Evidence Share Card** | Animación táctil de sello carmesí (**A1**) con `react-native-reanimated` + `expo-haptics` y generación de **Evidence Card** (estilo editorial Light + Carmesí con precio inicial/final CoinGecko, hash verificable en Solana Explorer y atribución `"Data by Coingecko API"`) exportable vía share sheet nativo. |
| **M7** | **Diagnostic Push Alerts** | Notificación push nativa cuando un activo seguido cambia de `WAIT` a un veredicto accionable con liquidez confirmada o abre un gap relevante con NYSE cerrada. El copy llega ya digerido (ej. *"NVDAx +3.4% off-hours · Thin pool warning — tap for evidence"*). Expo push token + job en backend. |
| **M8** | **Public Track Record (Engine vs. Community)** | Feed cronológico minimalista solo de tesis firmadas y resueltas (con link a evidencia/Explorer) + comparativa **Engine Accuracy vs. Top Auditors**, siempre con `N` visible. Sin comentarios, sin follows, sin botón de copiar trades. |

### Stretch (solo con MVP instalado y probado)
Escaneo QR de mint, widget Android (card de veredicto/gap en home screen), SKR / Genesis Token / Seeker Connect (verificar paquete y API vigentes antes). Swap Jupiter (exige mainnet: fuera de alcance). dApp Store: KYC y portal no entran en plazo.

### Fuera de alcance
Ejecución de trades/swaps, fondos reales, copy-trading / *mirror call*, comentarios, follows, DMs, moderación, imágenes de perfil, tokenomics propio, gamificación de casino.

---

## 6. Backend

- `api-rs` actual: sin cambios de contrato en `/api/snapshots`, `/api/status` ni `GET /screener`.
- **Capa determinista de Veredicto (sin alucinaciones):** los textos estructurados (*Veredicto*, *Supports vs. Contradicts*, *What to watch now*) se construyen determinísticamente a partir de los campos reales de `GET /screener` (gap vs. NYSE, reserva del pool, divergencia entre emisores, `score_tape`), garantizando que cada número en pantalla provenga de CoinGecko. Puede vivir como helper puro compartido en `mobile/src/lib/verdict.ts` (o campo aditivo no-breaking en backend).
- **Nuevo binario `social`** en `api-rs/src/bin/social.rs`, servicio compose con `x-hard` (`read_only`, `cap_drop: ALL`, `no-new-privileges`). **No** se publica por el nginx GET-only de `web` y no monta ningún keypair.
- Rutas: `POST /calls`, `POST /push-token`, `GET /feed`, `GET /leaderboard`, `GET /calls/{id}`.
  - Cada `POST` exige firma Ed25519 de la wallet sobre un payload con nonce y expiración, sin cuentas ni contraseñas. Rate limit por address e IP y límites de tamaño de body.
  - En `calls` se almacena también `engine_stance` (veredicto del motor al momento de sellar) para que `GET /leaderboard` y `GET /feed` expongan la métrica comparativa **Engine vs. Human** con `N` real.
- Persistencia: Postgres de Railway (`DATABASE_URL` por variable de entorno, nunca en el repo).
- Verificación on-chain: el servidor revalida que el Memo exista en Solana devnet con el hash correcto antes de aceptar el registro.
- Resolver: job que cierra tesis vencidas a 1 h contra el precio real de CoinGecko.
- Hosting público en Railway para que los jueces puedan probar el APK directamente contra el backend sin localhost.

---

## 7. Riesgos y reglas

- Disclaimer visible en pantallas de datos y Share Card: `"Not financial advice. Market data for informational verification only."` Prohibido lenguaje de apuestas o recomendaciones de compra/venta.
- Nunca mostrar tasas de acierto sin `N` visible. Cero cifras inventadas o de ejemplo en UI ni README.
- Atribución `"Data by Coingecko API"` obligatoria en cada vista con datos y en toda imagen exportada.
- Seguridad: ni API keys ni keypairs en el APK ni en el repo. Antes de mergear: `npm audit` y OSV con 0 vulnerabilidades, incluyendo `mobile/package-lock.json` en OSV y CI.
- CI: typecheck + tests de `mobile/` y `cargo test` del binario `social`. No se mergea con CI en rojo.

---

## 8. Pruebas (derivadas del spec)

- **Rust (`social`):** firma Ed25519 válida e inválida, nonce reutilizado, payload expirado, Memo ausente o con hash distinto, resolución `confirmed / missed / flat` (usuario y motor) con precios de fixture, rate limit, rutas solo con el método correcto.
- **Mobile:** typecheck y tests unitarios de lógica pura (motor determinista de veredictos *Supports/Contradicts*, hash de tesis, formateo numérico, estado vacío `—` vs `0`).
- **E2E manual en emulador con Fake Wallet:** connect → revisar veredicto en Daily Brief → abrir expediente (Simple/Pro) → respaldar o desafiar con firma MWA en devnet → recibir resolución + animación de sello carmesí → exportar Evidence Share Card. Grabar el demo video ≤3 min desde este flujo.

---

## 9. Fases de ejecución

### Fase 0 — Tooling, MCPs y Skills *(completada 4 dic)*
- Skills instaladas en `.agents/skills/` y `~/.agents/skills/`: `coingecko`, `solana-dev`, `solana-mobile`, `solana-mobile-wallet`, `solana-mobile-publishing`, `seeker-connect`, `seeker-domains`, `seeker-genesis-token`, `integration-privy`.
- MCPs activos: `coingecko`, `coingecko-docs`, `solana-mcp`.
- **Gate:** `agy mcp list` muestra los 3 MCPs activos y los 9 `SKILL.md` validan sin secretos.

### Fase 1 — Entorno Android + Scaffold + M1 Wallet Flow *(completada 4–5 dic)*
- JDK 17 en user-space, emulador `Medium_Phone`, Fake Wallet (devnet), `mobile/` creado con `npx solana-mobile@latest create` y **M1** funcionando en dev build (`npx expo run:android`).

### Fase 2 — Tema Light Carmesí + Daily Brief (M2) + Evidence Dossier (M3) *(en `main` · ajuste visual/veredicto 5–6 dic)*
- Utilidades puras portadas (`format.ts`, `verify.ts`) + nueva capa determinista `verdict.ts` (*Veredicto + Supports/Contradicts + What to watch now*) y tokens `theme.ts` (**Light Mode + Carmesí**).
- Actualizar **M2** (Daily Brief de veredictos + Radar) y **M3** (Expediente Simple/Pro con switch **A4**).
- Atribución `"Data by Coingecko API"` y disclaimer `"Not financial advice"` en toda pantalla.
- Publicar **APK v0.1** en GitHub Release apuntando a `api-rs` en Railway.
- **Gate:** APK v0.1 navegable contra datos reales sin API keys en el bundle y con sistema visual Light + Carmesí aplicado.

### Fase 3 — Backend `social` + Seal Thesis (M4) + Resolución Motor vs. Usuario (M5) *(Días 6–9)*
- Nuevo binario `api-rs/src/bin/social.rs` endurecido (`x-hard`), conectado a Postgres de Railway (`calls`, `push_tokens`, `nonces`).
- Endpoints autenticados por firma Ed25519 + verificación on-chain del Memo en devnet + job de resolución a 1 h contra CoinGecko (resolviendo postura del usuario y veredicto del motor).
- **M4** y **M5** en `mobile/`: selector Back/Challenge (**A6**), firma Memo vía MWA con animación de sellado (**A2**) y registro en `social`.
- **Gate:** `cargo test` de `social` en verde, deploy en Railway activo y tesis verificada end-to-end en devnet + Postgres.

### Fase 4 — Verdict Stamp Reveal (M6), Diagnostic Push (M7) y Public Track Record (M8) *(Días 9–11)*
- **M6**: animación de sello carmesí (**A1**) + haptics + captura de Evidence Share Card (**A7**) vía share sheet nativo.
- **M7**: registro de Expo Push Token + job backend con notificaciones de diagnóstico accionable.
- **M8**: Track Record público (feed de tesis verificadas + precisión **Engine vs. Community** con `N` visible).
- **Gate:** push de diagnóstico recibido en emulador, sello animado + share card exportable y track record con datos reales.

### Fase 5 — Hardening, CI, README, Video y Submit *(Días 12–15)*
- Auditoría de seguridad: `npm audit` y OSV (`package-lock.json`, `web/package-lock.json`, `mobile/package-lock.json`, `api-rs/Cargo.lock`) con 0 vulnerabilidades y 0 secretos en APK/repo.
- CI en `.github/workflows/ci.yml` con typecheck/tests de `mobile/` y `cargo test` de `social`.
- Prueba limpia en emulador recién reseteado instalando el APK release final.
- README separado (antes vs. desde 1 dic), `.env.example`, 2–4 screenshots/GIFs, secciones `"How Coingecko API is used"` y `"How Solana Mobile is used"`, demo video ≤3 min con wallet flow, y submit en Superteam Earn antes del **15 dic 23:59 UTC** (colchón en día 14).
- **Gate:** CI verde, APK final publicado en GitHub Release y submission enviada.

---

## 10. Slices (Issues activas)

Partición vigente desde el 5 dic 2026. M1, M2 y M3 base están en `main` (commits `36ab683` y `76b625f`, issue #1 cerrada); el ajuste visual Light Carmesí y la capa `verdict.ts` se integran sobre M2–M3 antes/en paralelo con `#7`.

| Issue | Feature | SP | Bloqueada por |
|---|---|---:|---|
| [#7](https://github.com/jfiora/longtail-coingeckoXsuperteam/issues/7) | M4 · Seal Thesis (Back/Challenge + MWA Memo) | 8 | nadie |
| [#8](https://github.com/jfiora/longtail-coingeckoXsuperteam/issues/8) | M5 · Resolución 1 h (Motor vs. Usuario) | 5 | #7 |
| [#10](https://github.com/jfiora/longtail-coingeckoXsuperteam/issues/10) | M6 · Verdict Stamp Reveal + Evidence Share Card | 5 | #8 |
| [#9](https://github.com/jfiora/longtail-coingeckoXsuperteam/issues/9) | M7 · Diagnostic Push Alerts | 5 | #7 |
| [#11](https://github.com/jfiora/longtail-coingeckoXsuperteam/issues/11) | M8 · Public Track Record (Engine vs. Community) | 3 | #8 |
| [#12](https://github.com/jfiora/longtail-coingeckoXsuperteam/issues/12) | Envío (Fase 5, hardening, video y submit) | 5 | #8, #9, #10, #11 |

`#7` arranca ya. `#8` y `#9` corren en paralelo después de `#7`. `#10` y `#11` esperan `#8`. `#12` cierra el track.

---

## 11. Decisiones cerradas

Ninguna pendiente. Cerradas 4–5 dic: Postgres en Railway, vencimiento único de 1 h, nombre **MacroStrategy**, stack Expo + React Native + TypeScript, identidad **Light Mode + Rojo Carmesí**, enfoque **Motor de Veredictos + Auditoría Motor vs. Humano**, animaciones táctiles editoriales (sin estilo Pump.fun).

*Nota sobre RWA fuera de horario:* con vencimiento de 1 h, una tesis sobre un RWA fuera del horario NYSE se resuelve contra el precio tokenizado en Solana (CoinGecko), etiquetado explícitamente como precio on-chain fuera de horario y nunca como cierre oficial de NYSE.