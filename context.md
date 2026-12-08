# MacroStrategy — Contexto Completo del Producto

> **Propósito de este documento:** Ser la fuente única de contexto sobre **qué es MacroStrategy**, qué problema resuelve, qué promete de punta a punta, cómo funciona cada pantalla, motor y servicio, y cuál es el estado real de cada capacidad frente al roadmap del producto.  
> **Track objetivo:** *Long Tail: Seeker Mobile Apps with CoinGecko Data* (Superteam Earn × CoinGecko API × Solana Mobile) · **Cierre:** 15 dic 2026, 23:59 UTC.

---

## 1. Identidad, Tesis y Posicionamiento

### 1.1 Qué es MacroStrategy
**MacroStrategy** (*"24/7 Wall Street & Solana Conviction Desk"*) es una **aplicación móvil nativa para Android / Solana Seeker** que convierte datos en vivo de CoinGecko y telemetría on-chain de Solana en **veredictos accionables verificables** sobre:
1. **Mercados tokenizados 24/7 (RWAs):** acciones, ETFs y commodities tokenizados en Solana (`NVDA`, `TSLA`, `MSTR`, `SPYx`, `XAU`, `ANT`, `KORU`, `SOXL`, etc.) que siguen cotizando cuando Wall Street cierra.
2. **Tokens Long-Tail y Majors en Solana:** tokens del ecosistema Solana, pools nuevos o en tendencia, y criptomonedas globales (`BTC`, `ETH`, `SOL`, etc.), incluyendo **cualquier mint SPL escaneado o buscado por el usuario**.

- **Tagline:** *Verify the noise. Seal the thesis. Zero deletes.*
- **Pitch en una línea:** *Wall Street closes at 4pm ET. Solana never does. Scan any token or tokenized stock in 3 seconds, read deterministic CoinGecko evidence, and seal your thesis onchain with zero deletes.*
- **Estética y tono (*Receipts / Form 8-K*):** Cruce entre precisión editorial financiera (documentos SEC EDGAR, Warm Ivory `#FFF8F7`, tipografía tabular `Space Mono`) y sátira institucional de alta convicción estilo MicroStrategy/Michael Saylor (monolitos Obsidian-Crimson, mascota **Chairman Flame** con ojos láser, sellos de cera `CONFIRMED` / `MISSED` / `RANGE HELD`, y tarjetas compartibles `Form 8-K`).

### 1.2 Qué problema resuelve
1. **Dislocación 24/7 sin contexto:** Los fines de semana o fuera de horario NYSE, un stock tokenizado en Solana puede moverse +5% en un pool de $3,000 de reserva o diferir entre emisores. Hoy un usuario tiene que cruzar X, CoinGecko y un DEX para saber si ese movimiento tiene liquidez real o es una trampa.
2. **Riesgo en el Long Tail de Solana:** Con millones de tokens on-chain, los usuarios en móvil necesitan saber en **3 segundos** si un mint tiene liquidez suficiente, concentración saludable, actividad real y si no es un rug obvio antes de tomar postura.
3. **Cuentas de calls sin rendición de cuentas:** En redes sociales los callers borran los aciertos fallidos y exageran resultados. En MacroStrategy cada postura queda **sellada con hash SHA-256 vía Memo en Solana devnet** y se resuelve automáticamente con el precio real de CoinGecko como árbitro único. **Cero borrados. Siempre con `N` visible.**

### 1.3 Qué NO es (Límites estrictos de producto)
- **No es un DEX ni un bot de trading:** No ejecuta swaps ni mueve fondos del usuario.
- **No es asesoramiento financiero:** Todas las lecturas son diagnósticos informativos deterministas (`Not financial advice. Market data for informational verification only.`).
- **No es un casino estilo Pump.fun:** Prohibido el vocabulario de apuestas (`bet`, `100x`, `guaranteed`, `copy-trade`), confeti o tragamonedas.
- **No es webview ni PWA:** Es una app Android nativa (Expo / React Native + Mobile Wallet Adapter).
- **Devnet solamente:** Las tesis son en *paper*; la wallet solo firma un Memo de devnet (fee mínimo de red) y una autorización criptográfica.

### 1.4 Usuarios objetivo
- **Principal:** Trader o analista móvil en Solana (usuario de Seeker / Phantom / Solflare) que sigue activos 24/7, revisa tokens nuevos y quiere construir un track record público imposible de falsificar.
- **Secundario:** Usuario macro/crypto que vigila acciones tokenizadas y RWAs fuera de horario NYSE desde el bolsillo.
- **Terciario:** Comprador curioso que escanea un QR o pega un mint SPL antes de actuar y pregunta *"¿esto tiene liquidez real o es un rug?"*.

---

## 2. El Loop Completo del Producto

El ciclo de experiencia prometido por MacroStrategy consta de **7 pasos conectados**:

```text
Discover (Tape)
   ↓  explora RWAs 24/7, Weekend Gaps y pools de Solana — o busca cualquier token
Scan & 3s Safety Check
   ↓  escanea QR con cámara / pega mint SPL → Safety Grade A–F en 3 segundos
Brief & Evidence Dossier (Simple / Pro)
   ↓  lee el veredicto determinista, Supports vs. Contradicts, SMC/Wyckoff y noticias
Seal Thesis on Solana (MWA Memo)
   ↓  elige Bullish / Bearish / Range + horizonte → firma Memo en devnet (Back o Challenge Engine)
Live Tracking & Push Alerts
   ↓  monitorea PnL en tiempo real, widget de inicio y alertas cuando cambia el régimen o vence
Resolve & Verdict Stamp
   ↓  CoinGecko cierra la tesis al vencimiento → push + sello animado + háptico físico
Flex & Track Record (Ranks)
      exporta Evidence Card Form 8-K (PNG / X) y sube en el leaderboard Engine vs. Humanos
```

---

## 3. Mapa Detallado de Capacidades (Lo que hace y promete cada módulo)

> **Convención de estado en este mapa:**
> - `[LIVE]` = Implementado y operativo en el código actual.
> - `[PARCIAL]` = Base o UI presente, con piezas pendientes de conectar o endurecer.
> - `[ROADMAP]` = Prometido en los specs ([`seeker-app.md`](docs/plans/seeker-app.md), [`product-v3.md`](docs/plans/product-v3.md), [`DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md), [`hackathon-release-spec.md`](docs/plans/hackathon-release-spec.md)) y pendiente de implementación.

---

### 3.1 `Tape` — Radar de Mercados 24/7 y Descubrimiento (`mobile/` Tab 1)
- **Header editorial minimalista** `[LIVE]`: Mascota *Chairman Flame*, lockup `MacroStrategy [M]`, reloj de sincronización en vivo con CoinGecko, pill de estado de Wallet MWA, botón rápido de escaneo QR/Mint y barra de búsqueda.
- **Filtros planos por categoría** `[LIVE]`: `All`, `Stocks & Gold` (RWAs tokenizados), `Hot Now` (ordenado por convicción), `Crypto` (ecosistema Solana + Majors).
- **Strip de *Weekend Gap*** `[LIVE]`: Tarjetas horizontales con la variación porcentual en vivo en Solana respecto al **último cierre regular de la NYSE (16:00 ET)**, mostrando precio de cierre del viernes y precio tokenizado actual (`proxy`).
- **Monolito oscuro *Hot Right Now*** `[LIVE / PARCIAL]`:
  - `[LIVE]` Card destacada rotatoria con el activo de mayor señal/dislocación, barra visual de score y CTA `Open Evidence`.
  - `[ROADMAP]` Consenso comunitario en vivo (`% say UP` / `% say DOWN`) y botón de `1-tap Make a Call` directo desde la card.
- **Lista *Live Markets*** `[LIVE / PARCIAL]`:
  - `[LIVE]` Filas con monograma, ticker, categoría en lenguaje claro (`Stock`, `ETF`, `Gold`, `Crypto`), badge de postura (`BULLISH`/`BEARISH`/`WAIT`), precio tabular, movimiento (`Gap` o `24h%`) y estrella `★` para fijar al *Brief*.
  - `[ROADMAP]` Sparklines 7d en fila, incorporación de **Trending Pools** y **New Pools** de Solana (`/onchain/networks/solana/trending_pools` y `/new_pools`), edad del pool y badge de *Safety Grade*, además de limpieza de stablecoins residuales y deduplicación de wrapped tokens.
- **Búsqueda Universal Long-Tail** `[PARCIAL]`:
  - `[LIVE]` Filtrado instantáneo sobre el universo cargado en `/screener`.
  - `[ROADMAP]` Búsqueda libre contra todo CoinGecko (`GET /catalog?q=...` + `GET /onchain/search/pools`) desde el input principal para inspeccionar cualquier token fuera del top 32.

---

### 3.2 `Scan Mint & 3s Safety Check` — Hardware de Cámara + Auditoría SPL
- **Visor QR con Cámara Nativa** `[PARCIAL → ROADMAP]`:
  - `[LIVE]` Modal `ScanMintModal` con visor animado carmesí, botón de linterna, chips de activos recientes y buscador local sobre las filas cargadas.
  - `[ROADMAP]` Integración real con `expo-camera` para escanear códigos QR de direcciones Solana base58, URIs `solana:<mint>` o links de Jupiter/DexScreener/Birdeye/Pump, con feedback háptico al detectar el mint, y pegado directo de cualquier contract address.
- **Auditoría Instantánea de Seguridad (`GET /token-check?mint=`)** `[ROADMAP]`:
  - Endpoint dedicado en `api-rs` que consulta CoinGecko Onchain (`/tokens/{mint}`, `/tokens/{mint}/pools`, `/tokens/{mint}/trades`, `/tokens/{mint}/info` / `top_holders`).
  - Devuelve **Safety Grade `A–F`** y razones legibles en 3 segundos:
    - Mint Authority & Freeze Authority (si están activas o revocadas).
    - Liquidez real del pool principal en USD (alerta debajo de `$10,000`).
    - Edad del pool.
    - Concentración de holders (Top 10).
    - Presión de compras vs. ventas recientes.
    - Regla de honestidad: si un campo no viene en CoinGecko, muestra `—`, nunca `0`.
  - **Protección sin censura:** Un grado `F` **no bloquea** sellar una tesis, pero muestra advertencia explícita (*"Calling a likely rug — your record will show it"*).

---

### 3.3 `Brief` — Deck Swipeable y Brief Inmersivo (`mobile/` Tab Central)
- **Stage oscuro Obsidian-Crimson con Deck de Gestos** `[LIVE]`:
  - `[LIVE]` Tarjetas flotantes de los activos fijados (`★`) o destacados.
  - `[LIVE]` **Swipe Horizontal (Izquierda / Derecha):** navega entre activos con física de resorte y rotación sutil (`react-native-gesture-handler` + `reanimated`).
  - `[LIVE]` Muestra kicker de fuente (`ONCHAIN CG` / `LIVE CG`), ticker monumental, postura + `convictionScore`, onda sparkline cinética, línea *What to watch now*, métricas `ENTRY` / `LEVEL` / `RESERVE o 24H VOL`, y botón `Seal Thesis`.
  - `[LIVE]` **Drawer *Your Brief Deck*:** gestor rápido para fijar o quitar RWAs y tokens de Solana del deck.
- **Full-Screen Immersive Brief** `[LIVE / PARCIAL]`:
  - `[LIVE]` **Swipe Arriba** (o tap en *SWIPE UP FOR FULL BRIEF*) oculta el dock inferior y abre el dossier inmersivo oscuro con gráfico, caja de invalidación, grilla técnica/on-chain, lista `Supports vs. Contradicts` y wire de noticias CoinGecko (`/news`).
  - `[ROADMAP]` Selector interactivo de timeframes (`15m | 1h | 4h | 1d`) en el gráfico inmersivo, métricas adicionales (RSI-14, flow institucional, escalera soporte/resistencia), y botón explícito de accesibilidad además del swipe.

---

### 3.4 `Evidence Dossier` — Análisis Simple vs. Pro por Activo (`mobile/ /screener/[id]`)
- **Capa 1 — Telemetría de Seguridad (4 tiles)** `[LIVE]`: Fuente verificada (`Pool ✓` / `Spot` / `No Tape`), Liquidez/Volumen, `Tape Score (/100)` y `Conviction Label`, con drawer expandible de dirección de pool, cierre NYSE y conteo de trades.
- **Capa 2 — Motor Determinista (`Simple / Pro`)** `[LIVE / PARCIAL]`:
  - **Modo Simple (por defecto):** Veredicto en lenguaje humano, bloque **Supports (Emerald)** vs. **Contradicts (Amber)** citando exclusivamente campos reales de CoinGecko, y caja carmesí **"What to watch now"**.
  - **Modo Pro (switch animado):** Desglose completo de los 5 factores técnicos (`Manipulation /25`, `Structure /25`, `Zone /20`, `POI /15`, `Volume /15`), precios de referencia (`Entry`, `Level` de invalidación, `Conviction Score`), y para RWAs: cierre oficial NYSE, precio tokenizado proxy, gap %, reserva al cierre del viernes, variación de reserva, spread entre emisores e individualización de cada emisor (`parity`).
  - `[PARCIAL]` `SmcChartSvg`: hoy renderiza la serie real de cierres de CoinGecko, pero la caja `FVG ZONE` y la línea de `sweep` usan coordenadas estáticas; el roadmap conecta directamente `paint.boxes`, `paint.band`, `paint.marks` y el cono de volatilidad `±1σ` calculados por `analytics.rs`.
- **Capa 3 — Follow & Seal Thesis** `[LIVE / PARCIAL]`: Pin al *Brief* + suscripción a alertas push + constructor de tesis on-chain.

---

### 3.5 `Seal Thesis` — Constructor de Tesis y Firma MWA en Solana Devnet
- **Posturas y Auditoría *Motor vs. Instinto*** `[LIVE / ROADMAP]`:
  - `[LIVE]` El sistema detecta automáticamente si el usuario está **respaldando al Motor (`Back Engine`)** o **desafiándolo (`Challenge Engine`)**, almacenando `engine_side` en Postgres para medir posteriormente el acierto relativo.
  - `[LIVE]` Posturas actuales: `Bullish` (`long`), `Wait` (`wait`), `Bearish` (`short`).
  - `[ROADMAP]` Reemplazar `Wait` firmable (que siempre resuelve `flat`) por **`Range`** con banda muerta calculada desde `ATR_14` (piso `±0.35%`): gana (`Confirmed`) si el precio al vencimiento queda dentro de la banda, y pierde (`Missed`) si rompe fuera.
  - `[ROADMAP]` Selector rápido de horizonte: **`15m` · `1h` · `4h` · `24h`** (actualmente fijo en `1h`), permitiendo auditorías rápidas de 15 minutos y swings de 24h, además de **call por swipe** (arriba = Bull, abajo = Bear, mantener = Range).
- **Prueba Criptográfica en Solana Devnet** `[LIVE / ROADMAP]`:
  - `[LIVE]` Los términos canónicos `{asset, at, expiresAt, price, side}` se serializan en JSON determinista y se hashean con `SHA-256` (`247macro:v1:<hash>`).
  - `[LIVE]` La app arma una transacción Solana devnet usando únicamente el **Memo Program v2** (`MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`) — sin transferencia de tokens — y la firma vía **Mobile Wallet Adapter (MWA)**.
  - `[LIVE]` `social` revalida en cadena vía RPC devnet que la tx exista, no haya fallado, sea solo Memo (+ optional ComputeBudget), tenga como `fee_payer` la wallet del usuario y contenga el hash exacto, además de verificar firma Ed25519 + nonce de un uso + ventana de expiración.
  - `[ROADMAP]` Reducir el flujo de 2 popups de wallet (`signAndSendTransaction` + `signMessages`) a **1 sola firma MWA**, y ofrecer **Devnet SOL Airdrop in-app** cuando la wallet tenga `0 SOL`.

---

### 3.6 `Theses` — Ledger de Tesis, Alertas y Feed Social (`mobile/` Tab 2)
- **Pestaña *Open & Setups*** `[LIVE / PARCIAL]`:
  - Tesis abiertas del usuario con PnL en vivo (*Live Mark PnL*), precio sellado vs precio actual, hora de vencimiento, link al Memo en Solana Explorer, y botón rápido de compartir.
  - Tarjeta destacada de la última tesis resuelta (*Featured Resolved*) con `WaxSealBadge` y efecto `SheenSweep`.
  - Lista de *Opportunity Alerts* (activos fuera de `WAIT`) y *CoinGecko Headlines* con indicador de mood (`Upbeat` / `Downbeat` / `Mixed`).
- **Pestaña *Resolved*** `[LIVE / ROADMAP]`:
  - Feed cronológico público de tesis selladas y ya resueltas por `social` al vencimiento usando el punto de precio más cercano de CoinGecko (`/coins/{id}/market_chart` o `/rwas/{id}/market_chart` `tokenized_prices`, etiquetando `resolveProxy: true` fuera de horario NYSE).
  - `[ROADMAP]` Filtros `All / Mine / Open / Resolved`, countdown de resolución segundo a segundo, consulta por wallet en servidor (`GET /calls?address=`), y acciones sociales de **`Co-Sign`** (respaldar con tu propia firma) y **`Fade`** (tomar el lado contrario) sobre calls abiertos de otros callers.

---

### 3.7 `Verdict Stamp` & `Share Studio` — Sello Táctil y Tarjetas Form 8-K
- **Animación firma `VerdictStamp`** `[LIVE]`: Al abrir una tesis resuelta, el sello carmesí (`CONFIRMED` / `MISSED` / `FLAT` o `RANGE HELD`) cae con física spring (`scale 2.2 → 1.0`, `rotate -14° → -4°`), vibración de impacto en el card, anillo de tinta que se expande y haptics sincronizados (`ImpactFeedbackStyle.Heavy` + `Success`/`Warning`, respetando `useReducedMotion`).
- **Receipt Detail Inspector** `[LIVE]`: Modal con tx signature completa, enlace directo a Solana Explorer (devnet), cluster, proxy label y timestamp UTC.
- **Share Form 8-K Studio (`ShareReceiptModal`)** `[LIVE / PARCIAL]`:
  - `[LIVE]` 3 temas coleccionables (*Strategy₿* oscuro/naranja, *Form 8-K* carmesí, *EDGAR Press* papel claro), delta porcentual, grilla `SEALED / EXPIRY / CLUSTER`, exportación PNG nativa (`react-native-view-shot` + `expo-sharing`) e intent directo **`Post on X`**.
  - `[ROADMAP]` Reemplazar el pseudo-QR 7×7 y la trayectoria sinusoidal sintética por un **QR escaneable real** al tx de Explorer y la **curva real de precios** de CoinGecko durante la vida del call, además de tonos editoriales intercambiables (*Form 8-K*, *Saylor Dispatch*, *21/21 Plan*).

---

### 3.8 `Ranks` — Track Record Público: Motor vs. Comunidad (`mobile/` Tab 4)
- **Competencia transparente *Engine vs. Humans*** `[LIVE / ROADMAP]`:
  - `[LIVE]` Tarjeta spotlight con tu posición (`Rank #`), tu récord (`HitRate · N`), el baseline del Engine y cantidad de auditores.
  - `[LIVE]` Lista rankeada con filtros (`All Callers`, `Auditors`, `Engine Baseline`), mostrando siempre `N` junto a cada porcentaje de acierto, y drawer expandible con la address completa.
  - `[ROADMAP]` **Engine Bot autónomo 24/7** (`oracle` firmando Memos en devnet sobre oportunidades reales) para mantener `engine.n > 0` creciendo constantemente en producción; filtro por horizonte (`All`, `15m`, `1h`, `4h`, `24h`), cálculo explícito de *Edge vs Engine*, racha de aciertos (*Win Streak*), botón *Follow Caller* e identidades **`.skr`** + badge **Seeker Verified (SGT)**.

---

### 3.9 `Me` — Perfil, Wallet MWA, Hardware Móvil y Alertas (`mobile/` Tab 5)
- **Resumen del Caller** `[LIVE]`: Anillo SVG animado de Win-Rate + `N`, mejor tesis sellada (*Top Sealed Thesis*) y lista de recibos recientes listos para compartir.
- **Gestión de Wallet Solana Mobile** `[LIVE / ROADMAP]`:
  - `[LIVE]` Conexión MWA (Phantom, Solflare, Seed Vault o Fake Wallet en emulador), visualización de saldo SOL en devnet, historial de actividad on-chain y configuración de cluster (bloqueado a `solana:devnet`).
  - `[ROADMAP]` Botón directo de **Devnet SOL Airdrop** y resolución automática del dominio `.skr` del usuario + verificación de Seeker Genesis Token.
- **Android Home-Screen PnL Widget** `[PARCIAL → ROADMAP]`:
  - `[LIVE]` Modal de vista previa (`AndroidWidgetModal`) que muestra las tesis abiertas.
  - `[ROADMAP]` Widget nativo real en la pantalla de inicio de Android (vía `react-native-android-widget` / Jetpack Glance) mostrando el Weekend Gap líder, tesis abiertas, PnL en vivo y countdown sin abrir la app.
- **Diagnostic Push Alerts (`M7`)** `[PARCIAL → ROADMAP]`:
  - `[LIVE]` Infraestructura en `social` (`POST /push-token` autenticado por wallet + worker `notify_shifts` hacia Expo Push API cuando un activo seguido abandona `WAIT`).
  - `[ROADMAP]` Sincronización bidireccional del botón `★` en `Tape`, notificaciones al **resolverse una tesis propia** (`CONFIRMED` / `MISSED` / `RANGE HELD`), alertas de **Weekend Gap ≥ umbral** fuera de horario NYSE, y resumen diario (*Daily Recap*) configurable.

---

## 4. Motores Analíticos y Servicios Backend (`api-rs/`)

Todo el backend vive en un único crate Rust (`api-rs/`) con **6 binarios** especializados y aislamiento estricto de responsabilidades:

| Binario | Rol | Red / Seguridad |
|---|---|---|
| `api` | Servidor HTTP `GET`/`HEAD` (`:8787`) que sirve screener, tape, weekend, catalog, news, insights, desk, token-check y estado del oráculo. | Público (`GET`/`HEAD`). Guarda `COINGECKO_API_KEY`. Nunca monta keypairs. |
| `social` | Servidor de paper calls (`:8790`) sobre Postgres: valida firmas Ed25519 + Memos en devnet, resuelve calls al vencer y envía pushes Expo. | Público para la app (`POST`/`GET`). No monta keypairs. |
| `record` | Demonio que captura snapshots completos de CoinGecko cada 15 min (y cada 1 min en cierre viernes / apertura lunes). | Interno. Guarda `COINGECKO_API_KEY`. Sin keypairs. |
| `oracle` | Oráculo devnet: hace `commit` (09:25 ET) y `resolve` (10:00 ET) de los gaps de fin de semana en Solana devnet (+ futuro Engine Bot de calls). | Interno. **Único servicio persistente** que monta el keypair de devnet (read-only). |
| `anchor` | CLI manual para anclar y verificar hashes de snapshots en devnet. | Herramienta local (`tools`). Monta keypair read-only. |
| `backfill` | CLI para reconstruir históricos de fines de semana (`data/backfill/weekends.json`) desde series horarias de CoinGecko. | Herramienta local (`tools`). |

### 4.1 Motor Técnico de Tape & Conviction (`analytics.rs`, `screener.rs`)
- **Tape Score (`0–100`) sobre 5 factores deterministas** (requiere `>= 20` velas cerradas y `>= $10,000` de reserva cuando hay pool Solana):
  1. **Dislocation / Sweep (`25 pts`):** barridos de liquidez sobre extremos de 14 velas con rechazo de mecha (`>= 35%`) o z-score `>= 1.5σ`, más reversión/confirmación del gap NYSE en RWAs.
  2. **Structure (`25 pts`):** alineación `EMA_8` vs `EMA_21` normalizada por `ATR_14` + ruptura de swing de 5 velas.
  3. **Value Zone (`20 pts`):** posición relativa en el rango de 20 velas (descuento para `long`, premium para `short`).
  4. **Key Level / POI (`15 pts`):** proximidad a *Fair Value Gaps (FVG)* u *Order Blocks* de impulso (`cuerpo > 1.2 × ATR_14`) no mitigados.
  5. **Volume & Liquidity (`15 pts`):** volumen relativo (`rvol = v_last / sma_v20`) + calidad logarítmica de reserva on-chain (`$10k–$250k`).
- **Conviction Score unificado (`0–100`):**
  - **Crypto:** `60%` Tape + `20%` Contexto de mercado (`turnover vol/mcap`, cambio 24h) + `20%` Catalizadores y Sentimiento (`news` + `insights`).
  - **RWA:** `50%` Tape + `30%` Contexto de sesión (`|gap|` vs NYSE, paridad entre emisores, reserva del pool) + `20%` Catalizadores.

### 4.2 Session Desk & Corporate Treasury Risk Score (`sessiondesk.rs`, `desk.rs`, `score.rs`)
- **Calendario NYSE exacto (`America/New_York`):** Maneja horario de verano (DST), fines de semana, feriados 2025–2026 y *early closes* (13:00 ET).
- **Integridad de RWAs:** Detecta paridad entre emisores (descartando outliers `> 2.5×` como oro por gramo vs onza), compara liquidez del pool actual vs captura del cierre del viernes (`reserveAtClose`) y cuenta trades en sesión vs fuera de horario.
- **Treasury Risk Score (`score.rs`, `GET /desk`, `GET /treasury/{id}`):** Evalúa tesorerías corporativas públicas de `BTC`, `ETH` y `SOL` (ej. Strategy, Metaplanet, Coinbase, etc.) combinando 4 drivers (`sigma 40%`, `exposure 30%`, `mnav 20%`, `flow 10%`). *Ya operativo en `api-rs`; integrable como módulo macro en la app móvil.*

---

## 5. Integración con CoinGecko API y Solana Mobile

### 5.1 Cómo se usa CoinGecko API
La API key (`x-cg-pro-api-key` o `x-cg-demo-api-key`) reside **exclusivamente en `api-rs`** (`cg.rs`) con caché en memoria TTL y sanitización de errores (nunca en URLs, ni en el navegador, ni en el APK).

| Superficie CoinGecko | Endpoints utilizados / planeados | Para qué se usan |
|---|---|---|
| **RWAs Tokenizados** | `/rwas/markets`, `/rwas/{id}?tokens=true`, `/rwas/{id}/market_chart` | Catálogo de acciones/ETFs/commodities tokenizados, paridad entre emisores, serie horaria `tokenized_prices`, cálculo de cierre NYSE y resolución de calls RWA fuera de horario. |
| **Solana Onchain DEX** | `/onchain/networks/solana/tokens/{mint}/pools`, `.../trades`, `.../pools/{pool}/ohlcv/{minute\|hour\|day}`, `.../trending_pools`, `.../new_pools`, `/onchain/search/pools`, `.../tokens/{mint}` | Reservas reales de pools en USD, conteo de trades sesión vs off-hours, velas OHLCV multi-timeframe, descubrimiento long-tail y Safety Grade A–F. |
| **Global Crypto & Spot** | `/coins/markets`, `/coins/{id}`, `/coins/{id}/ohlc`, `/coins/{id}/market_chart`, `/search` | Top ecosistema Solana, global majors, búsqueda universal de cualquier coin, fallback OHLC spot para coins sin pool Solana y precios exactos de resolución. |
| **Catalizadores & Tesorerías** | `/news`, `/insights`, `/companies/public_treasury/{coin}`, `/public_treasury/{entity_id}` | Mood y titulares en vivo, catalizadores por moneda, y Treasury Risk Score corporativo. |

### 5.2 Cómo se usa Solana Mobile & Solana Devnet
- **Scaffold oficial:** Creado con `npx solana-mobile@latest create` (`expo-kit-wallet`). Compilación nativa Android (`expo run:android`) para soportar módulos nativos de MWA (no corre en Expo Go).
- **Wallet Stack:** `@wallet-ui/react-native-kit` + `@solana/kit` + `@solana-program/memo`. Compatible con **Seed Vault (Seeker)**, Phantom, Solflare y Fake Wallet en emulador.
- **Pruebas criptográficas on-chain:**
  - *Paper Calls:* Transacciones `Memo` (`MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`) con `247macro:v1:<sha256>` verificadas por RPC en `social` (`cluster: devnet`).
  - *Weekend Oracle:* Transacciones `Memo` firmadas por `oracle` antes de la apertura (09:25 ET) y tras el open proxy (10:00 ET) verificables con `oracle verify` y `anchor verify`.
- **Identidad Seeker (Roadmap):** Resolución bidireccional de dominios **`.skr`** y verificación de propiedad del **Seeker Genesis Token (SGT)** para badges en `Ranks` y `Me`.

---

## 6. Reglas de Diseño, Honestidad y Seguridad

1. **Honestidad de datos absoluta:**
   - Si falta un dato en CoinGecko o en cadena, se renderiza **`—`**, nunca `0`.
   - Ningún porcentaje de acierto se muestra sin **`N`** visible (ej. `68% · N=25`).
   - Todo precio fuera de horario regular NYSE y toda serie global spot se etiquetan explícitamente como **`proxy`**.
   - Prohibido fabricar datos de muestra, gráficos o números de placeholder en la UI o el README.
2. **Atribución obligatoria:** **`Data by CoinGecko API`** + disclaimer **`Not financial advice. Market data for informational verification only.`** visibles en cada pantalla con datos y en cada tarjeta exportada.
3. **Sistema Visual & Movimiento:**
   - Modo claro editorial por defecto (`Warm Ivory #FFF8F7`, `Pure White #FFFFFF`, tinta `#271817`) con monolitos oscuros reservados para foco (*Hot Right Now*, *Brief*, *Share Cards*).
   - **Rojo Carmesí (`#930019` / `#B81D2B`)** = marca, convicción y sello on-chain; **Emerald (`#15803D`)** = alcista / confirmado; **Amber (`#B45309`)** = alerta / contradicción.
   - Tipografía: `Space Grotesk` (display), `Spline Sans` (body), `Space Mono` con `tabular-nums` obligatorio en toda cifra numérica.
   - Animaciones en UI thread (`react-native-reanimated`) + `expo-haptics`, siempre respetando `useReducedMotion()`.
4. **Seguridad y CI:**
   - 0 secretos en el repo y en el APK (`releaseBaseUrl` rechaza `http://`, `localhost` e IPs privadas en release).
   - `npm audit`, `osv-scanner` (sobre `package-lock.json`, `mobile/package-lock.json`, `api-rs/Cargo.lock`), `cargo test --locked`, `tsc --noEmit` y `expo lint` deben permanecer en verde.

---

## 7. Referencia Rápida de Documentos y Estado

| Documento | Contenido |
|---|---|
| [`README.md`](README.md) | Guía de arranque local, variables de entorno, uso de CoinGecko y Solana Mobile. |
| [`AGENTS.md`](AGENTS.md) | Reglas de arquitectura, seguridad, ops, ClickUp/GitHub y testing del repositorio. |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) | Especificación visual completa v2.0 (tokens, tipografía, mascota Chairman Flame, pantallas, motion). |
| [`docs/plans/analytics-scoring-spec.md`](docs/plans/analytics-scoring-spec.md) | Fórmulas exactas del Tape Score y Conviction Score. |
| [`docs/plans/seeker-app.md`](docs/plans/seeker-app.md) | Spec original de la app móvil MacroStrategy (M1–M8). |
| [`docs/plans/product-v3.md`](docs/plans/product-v3.md) | Evolución *Receipts* (Niveles 0–3: Engine bot, Safety grade A–F, swipe calls, Range, SGT/`.skr`). |
| [`docs/plans/railway-postgres-state.md`](docs/plans/railway-postgres-state.md) | Arquitectura de estado compartido en Postgres para `api`, `record` y `oracle`. |
| [`docs/plans/hackathon-release-spec.md`](docs/plans/hackathon-release-spec.md) | Plan consolidado de las **Fases A–D pendientes** para llegar a Release `v1.0.0` antes del 15 dic 2026. |
