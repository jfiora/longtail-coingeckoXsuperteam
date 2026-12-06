# Spec — Producto v3 (Receipts): Nivel 0 y Nivel 1

Estado: **propuesto el 6 dic 2026** (tesis y recorte aprobados por Joaquín en el grupo; este spec en sí está pendiente de su aprobación).
Fuente: documento "Producto v3: la forma completa" (5 dic 2026, 21:50 ART), secciones 0–12. Este spec solo baja a requisitos la **sección 10, Nivel 0 y Nivel 1**. Los Niveles 2 y 3 quedan fuera.
Relacionado: [AGENTS.md](../../AGENTS.md) · [seeker-app.md](seeker-app.md) · [railway-postgres-state.md](railway-postgres-state.md)
Cierre del hackathon: **15 dic 2026, 23:59 UTC**.

---

## 1. Tesis

Dejamos de ser una app de análisis y pasamos a ser **el lugar donde los calls quedan sellados y no se pueden borrar**. El análisis (sanitización + SMC/Wyckoff) es el arma que se usa *antes* de hacer un call.

- Tagline: *Every call, sealed onchain. No deletes. No cap.*
- Línea para el juez: *A Seeker app where degens check a token in 3 seconds, make a call signed on Solana, and climb a leaderboard that can't be faked, with CoinGecko as the referee.*
- Usuario principal: el trader degen de Solana que ya hace calls en grupos y en X. Secundario: el seguidor que quiere saber a quién copiar. Terciario: el curioso que pregunta "¿es un rug?".

Loop: Discover (Tape) → Check → Read (Engine) → Call (swipe + MWA) → Live → Resolve (CoinGecko, sello, push) → Flex (receipt card, rank).

## 2. Reglas que no cambian

- **Devnet solamente.** Los calls son en papel sobre precios reales de CoinGecko; el sello es la prueba, no la plata.
- La clave de CoinGecko vive en `api-rs`, nunca en el APK. Todo lo que pega a CoinGecko pasa por `api-rs` con caché (10–15 s para el tape). Cada número en pantalla dice **"Data by CoinGecko"**.
- Solo `oracle` (y la herramienta `anchor`) montan el keypair de devnet ([AGENTS.md](../../AGENTS.md)). Nunca se commitean ni imprimen claves.
- **Prohibido sembrar datos falsos.** Leaderboard, N y aciertos salen solo de calls reales (del Engine bot y del equipo).
- Faltante = `—`, nunca `0`. `N` siempre visible.
- Copy permitido: "Call", "Sealed", "Receipts", "Fade", "Heat". Prohibido: "advice", "guaranteed", confeti, tragamonedas, "100x". Footer: *Paper calls · Not financial advice*.

## 3. Nivel 0 — bloqueantes (6–7 dic)

### N0.1 Backend público y monitoreado
- `api` y `social` públicos con https en Railway, monitoreados (que una caída se detecte antes de que la vea el juez).
- Estado al 6 dic 00:30 ART: `api-production-e29f050e.up.railway.app/health` y `social-production-b7aab98f.up.railway.app/health` responden 200; `/status` y `/oracle` del api de Railway dan 404 porque `record` y `oracle` no corren ahí.
- Hecho cuando: hay un chequeo periódico de `/health` de ambos servicios con alerta, y el APK de release apunta a esas URLs.

### N0.2 Clave Analyst de CoinGecko
- Reclamar la clave del plan Analyst antes de que venza la oferta el **12 dic**. Acción humana (Joaquín).

### N0.3 Airdrop de devnet en la app
- La app pide un airdrop de devnet para la wallet conectada, así el juez puede firmar con una wallet nueva.
- Con 0 SOL, el error es claro y ofrece el airdrop, en lugar de una falla genérica de firma.

### N0.4 APK nuevo probado en limpio
- APK de release nuevo, instalado en un emulador **limpio** con una Fake Wallet **nueva**: conectar, airdrop, firmar un call, verlo sellado.

### N0.5 Engine bot encendido ya
- El motor publica calls reales y sellados 24/7 (aunque sea con el motor actual en 1d/1h) sobre trending pools y activos seguidos, firmados por el servicio `oracle`, el único que monta el keypair de devnet. Objetivo: acumular N real desde hoy hasta el juicio.
- Hecho cuando: el leaderboard de `social` muestra `engine.n > 0` creciendo, cada call del Engine tiene su Memo verificable en devnet, y ningún otro servicio monta el keypair.

## 4. Nivel 1 — el loop mínimo que gana (7–11 dic)

### N1.1 Tape
- Trending y new pools de Solana (`/onchain/networks/solana/trending_pools`, `/new_pools`) servidos por `api-rs` con caché, más búsqueda por **mint** (`/onchain/search/pools`, `/onchain/networks/solana/tokens/{mint}`).
- Cada fila: precio, % 5m/1h, liquidez, edad y Safety grade.

### N1.2 Check
- Una tarjeta con **Safety grade A–F** y razones en lenguaje claro: security (mint/freeze authority), concentración de holders (top 10), liquidez, edad del pool, compras vs. ventas.
- Fuentes: token info y security, `.../tokens/{mint}/top_holders`, `.../tokens/{mint}/pools`, `.../pools/{pool}/trades`. Cada línea cita el dato; faltante = `—`.
- Con grado F el call no se bloquea, pero el botón avisa *"Calling a likely rug — your record will show it"* y queda registrado.

### N1.3 Motor en 15m / 1h / 4h
- Extender `/tape` a OHLCV minuto/hora de pools (`.../pools/{pool}/ohlcv/{minute|hour|day}`; `/coins/{id}/ohlc` de respaldo) para que el horizonte del call coincida con las velas que lee el motor.
- Veredicto **Simple** en una línea (*"Bear · swept highs, lost structure on 15m"*).
- Con menos de 20 velas cerradas se mantiene WAIT y se muestra honesto (*"Too young to read"*).

### N1.4 Call por swipe
- Swipe arriba = Bull, abajo = Bear, mantener = Range (gana si el precio queda dentro de la banda). Range reemplaza a WAIT firmable.
- Horizonte 15m · 1h · 4h · 24h. Banda muerta basada en ATR del timeframe, visible antes de firmar (*"Wins if ≥ +1.8% at 14:15 UTC"*).
- Firma MWA de un Memo en devnet con el hash del call (activo, lado, precio de CoinGecko, horizonte, banda), verificado por `social`. Reusar M4.

### N1.5 Resolve + push + sello + receipt card
- `social` resuelve con el punto de CoinGecko más cercano al vencimiento; ajustar banda y horizontes nuevos. Reusar M5.
- Push del resultado, animación del sello (*SEALED WIN / SEALED MISS / RANGE HELD*) y haptic. Reusar M6 y M7.
- Receipt card compartible: call, precio sellado, precio al vencer, link a la tx de Solana, "Data by CoinGecko".

### N1.6 Ranks
- Leaderboard con el **Engine como caller** y acierto con `N` (N mínimo, p. ej. N ≥ 10) y edge contra el Engine.

## 5. Fuera de alcance de este spec

- Nivel 2: Seeker Genesis Token, `.skr`, Heat y Crowd vs Engine, Follow callers, Fade / Co-sign, widget de Android.
- Nivel 3: chart con marcas SMC, backtest histórico, QR, temporadas, tips, deep link a Jupiter, dApp Store.
- Según la sección 7 del documento: la web se congela y el Postgres compartido para oracle y recorder (#18) "no suma puntos ante el juez" (ver decisión abierta 7).

## 6. Pruebas (derivadas del spec)

- N0.3: con una wallet de 0 SOL, el intento de firma muestra el error claro y el airdrop deja la wallet con saldo en devnet.
- N0.5: cada call del Engine tiene un Memo en devnet que `social` verifica; `engine.n` sube con el tiempo; solo `oracle` monta el keypair.
- N1.3: con < 20 velas cerradas el motor devuelve WAIT / *Too young to read*.
- N1.4: Range gana si el precio al vencer queda dentro de la banda y pierde si sale; la banda mostrada antes de firmar es la que se sella.
- N1.5: la resolución usa el punto de CoinGecko más cercano al vencimiento.
- Ningún número inventado: sin dato, `—`.

## 7. Decisiones abiertas (sección 12 del documento)

- **Decisión 2 — Nombre:** Receipts, Sealed, Callproof u otro. Hasta decidir, el código no renombra la app.
- **Decisión 4 — Deep link "Trade" a Jupiter en mainnet:** pendiente (además es Nivel 3).
- **Decisión 5 — Modo oscuro por defecto:** pendiente; rompe el sistema Light + Carmesí aprobado el 5 dic.
- **Decisión 3 — Engine bot con el keypair del `oracle`:** se toma como aprobada solo por estar en el Nivel 0 y respetar la regla de AGENTS.md; pedir confirmación explícita.
- **(7) #18 Postgres compartido:** el documento lo mata en la sección 7, pero Claude ya lo está implementando. Confirmar si se sigue.
