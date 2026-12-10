# MacroStrategy

Un repo, dos momentos. Cada cifra visible sale de un campo de CoinGecko. Si el dato no llegó, la pantalla muestra `—`, nunca `0`. La atribución en pantalla es `Data by Coingecko API`.

## Antes del 1 dic 2026

`api-rs`, `web`, el recorder y el oracle. A las 16:00 ET, con el mercado cerrado, y a las 09:30 ET, la web muestra cuánto se movió en Solana un stock, ETF o commodity tokenizado respecto del último cierre de la NYSE, si el pool tenía reserva, si los emisores de la misma unidad coincidían, y si el lunes confirmó el precio anclado antes de la campana.

```bash
npm install && npm run dev
```

`npm run dev` levanta la API de Rust con `docker compose up -d --build api` en `http://127.0.0.1:8787` y Vite en `http://127.0.0.1:5173`. La API de Node que estaba en `api/` se borró. Sin clave, las rutas que piden CoinGecko responden 503.

Copiá `.env.example` a `.env` en la raíz. El archivo no lleva claves.

| Variable | Para qué |
|---|---|
| `COINGECKO_API_KEY` | Header de CoinGecko. No va en la URL ni al navegador. |
| `COINGECKO_API_PLAN` | `pro` (Analyst o más) o `demo`. Pools y trades piden `pro`. |
| `SOLANA_RPC_URL` | RPC del Memo. Default `https://api.devnet.solana.com`. |
| `SOLANA_CLUSTER` | `devnet` por defecto. |
| `SOLANA_KEYPAIR_PATH` | JSON de `solana-keygen`, relativo a la raíz. No se commitea. Lo montan solo `oracle` y `anchor`. |
| `DATABASE_URL` | Postgres de `social`. No se commitea. `social` no monta keypair. |

El recorder graba snapshots. El `oracle` compromete el finde y el resultado en devnet. `GET /weekend` responde el último finde guardado que tiene Memo; si no hay ninguno firmado, responde la mesa de sesión en vivo con `memo: null`.

`docker compose run --rm backfill` escribe `data/backfill/weekends.json` desde precios tokenizados horarios. La API lo sirve en `/api/backfill`.

El servicio `oracle` es el único que monta el keypair de devnet (solo lectura, `KEYPAIR_DIR`). El estado es `data/oracle.json`, servido en `GET /api/oracle`. `docker compose run --rm --no-deps --entrypoint oracle oracle simulate` no envía nada. `docker compose run --rm --no-deps --entrypoint oracle oracle verify` recomputa los registros desde la cadena.

La liquidez es la reserva del pool contra la reserva guardada el viernes. Si la muestra de trades no cruza el cierre, no hay conteo.

El proxy público de solo lectura que usa el APK v0.1 es `https://web-production-f8c49f90.up.railway.app/api`. nginx deja pasar `GET` y `HEAD`. `social` no pasa por ese proxy.

## Desde el 1 dic 2026

La app Android en `mobile/` (Expo, React Native, Mobile Wallet Adapter) y el binario `social` en `api-rs`. No es una web ni un webview.

La app abre en Follows. La barra es Feed, Screener, Follows, Record y Profile. Screener lee el radar. El expediente de un activo muestra el veredicto, la evidencia y el modo Pro. Desde ahí se sella una tesis de papel: Bullish, Bearish o Wait, firmada como Memo en Solana devnet y guardada por `social`. A la hora, `social` la cierra contra el precio de CoinGecko. Record muestra las tesis resueltas y la tasa del motor y de cada auditor, siempre con `N`. Una tesis resuelta muestra el sello y una tarjeta para compartir.

La clave de CoinGecko no entra en el APK. La app llama a `api-rs` y a `social`.

Desarrollo en el emulador:

```bash
./run-mobile.sh --check   # verifica Node, JDK 17, Android SDK, emulador y AVD
./run-mobile.sh           # emulador + build de desarrollo (expo run:android)
```

Por defecto la app apunta al demo público en https: `api` en `https://api-production-e29f050e.up.railway.app` y `social` en `https://social-production-b7aab98f.up.railway.app`. `--api-url` y `--social-url` (o `EXPO_PUBLIC_API_URL` y `EXPO_PUBLIC_SOCIAL_URL`) apuntan a otro origen. `--local` usa `http://10.0.2.2:8787` y `http://10.0.2.2:8790`; para eso corré `docker compose up -d --build api` y `docker compose --profile social up -d --build social`.

El script busca el SDK en `ANDROID_HOME`, `~/Library/Android/sdk` (macOS) o `~/Android/Sdk` (Linux), y el JDK 17 en `JAVA_HOME`, `/usr/libexec/java_home -v 17`, Homebrew, `/usr/lib/jvm` o `~/.jdk`. Si falta algo, imprime el comando exacto para instalarlo. `--create-avd` instala la imagen del sistema y crea el AVD `macrostrategy` (`arm64-v8a` en Apple Silicon). `--metro-only` levanta solo Metro; `--no-emulator` no inicia el emulador. El log del emulador queda en `$TMPDIR/longtail-emulator.log`. `./run-mobile.sh --help` lista todo.

### MacBook con Apple Silicon (M1 o posterior)

```bash
brew install node@22 && brew link --overwrite node@22
brew install --cask zulu@17 android-studio
```

Abrí Android Studio una vez y completá el asistente; instala el SDK en `~/Library/Android/sdk`. En Settings > Languages & Frameworks > Android SDK > SDK Tools, marcá *Android SDK Command-line Tools (latest)* y *Android Emulator*. Después:

```bash
./run-mobile.sh --check
./run-mobile.sh --create-avd   # instala system-images;android-36;google_apis;arm64-v8a y crea el AVD
./run-mobile.sh                # las próximas veces alcanza con esto
```

Funciona con el bash 3.2 que trae macOS. La app usa el demo público; no hace falta Docker en la Mac.

El APK de release no acepta esas URLs. `scripts/release-apk.sh` solo acepta https público: rechaza localhost, la IP del emulador, la LAN y cualquier URL con query. `EXPO_PUBLIC_API_URL` para ese APK es `https://web-production-f8c49f90.up.railway.app/api`. `EXPO_PUBLIC_SOCIAL_URL` tiene que ser el origen https de `social`, no el proxy de la web. El demo público de `social` es `https://social-production-b7aab98f.up.railway.app`; va directo porque nginx no deja pasar `POST`. `mobile/.env.example` lista las variables de la app y no contiene claves.

## Landing

`landing/` es la landing de MacroStrategy: Vite + React, build estático, con el kit Desk vendorizado de `jfiora/ui-framework-v1`. El scoreboard del Weekend Oracle lee `GET /api/oracle` en vivo desde el navegador y muestra "unavailable" si falla; no hay números escritos a mano. Build: `cd landing && npm ci && npm run build` (sale en `landing/dist`).

Vercel: proyecto nuevo con *Root Directory* `landing`. El preset Vite se detecta solo (build `npm run build`, output `dist`). Detalles en [`landing/README.md`](landing/README.md).

## How Coingecko API is used

La clave va en el header `x-cg-pro-api-key` o `x-cg-demo-api-key`, según `COINGECKO_API_PLAN`. No va en la URL, ni en el navegador, ni en el APK.

En la web, la carta de la acción usa `GET /rwas/markets`, `GET /rwas/{id}/market_chart`, `GET /onchain/networks/solana/tokens/{mint}/pools` y `GET /onchain/networks/solana/tokens/{mint}/trades`. Cada cifra de la tabla enlaza el request.

En la app, Screener y el expediente leen `GET /screener`, `GET /tape` y `GET /weekend` de `api-rs`. El precio sellado y el precio al vencer salen de esa misma API. `social` cierra la tesis con el punto de CoinGecko más cercano al vencimiento: `/coins/{id}/market_chart` para crypto y `/rwas/{id}/market_chart` (`tokenized_prices`) para un RWA. Fuera del horario de la NYSE, ese precio de RWA se etiqueta como proxy tokenizado, no como cierre oficial.

La atribución visible, también en la tarjeta compartida, es `Data by Coingecko API`.

## How Solana Mobile is used

La app se creó con `npx solana-mobile@latest create` (template `expo-kit-wallet`). No corre en Expo Go: Mobile Wallet Adapter usa módulos nativos, así que hace falta un development build (`npx expo run:android`) o el APK de release.

En el emulador se prueba con Fake Wallet. Connect muestra la address. Sign message firma un mensaje de prueba. Sellar una tesis arma una transacción con un Memo del programa `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr` en devnet; la wallet la firma y la envía, y `social` vuelve a leer ese Memo antes de guardar la tesis. El cluster de la app es devnet. No hay swap ni movimiento de fondos: el único costo es el fee de devnet del Memo. La pantalla enlaza la transacción en el explorer.

## How Solana is used

En el producto anterior al 1 dic, los pools de Solana son la reserva de la acción. El anchor de Rust manda un Memo del mismo programa con el hash del finde. La web enlaza esa transacción. El cluster por defecto es devnet.
