#!/usr/bin/env bash
set -euo pipefail

# Builds the MacroStrategy release APK.
# Both origins must be public https. Loopback and cleartext are refused, so the
# APK cannot point at localhost. The CoinGecko key is not an input and is not
# inlined. social is a different origin from the GET-only web proxy.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ -z "${EXPO_PUBLIC_API_URL:-}" || -z "${EXPO_PUBLIC_SOCIAL_URL:-}" ]]; then
  echo "Set EXPO_PUBLIC_API_URL and EXPO_PUBLIC_SOCIAL_URL to public https origins." >&2
  exit 1
fi

CHECKED="$(node --input-type=module -e '
import { releaseBaseUrl } from "./scripts/release-urls.mjs"
for (const name of ["EXPO_PUBLIC_API_URL", "EXPO_PUBLIC_SOCIAL_URL"]) {
  const url = releaseBaseUrl(process.env[name], true)
  if (!url) {
    console.error(name + " must be a public https origin. Loopback and cleartext are refused.")
    process.exit(1)
  }
  console.log(url)
}
')"
export EXPO_PUBLIC_API_URL="$(printf '%s\n' "$CHECKED" | sed -n '1p')"
export EXPO_PUBLIC_SOCIAL_URL="$(printf '%s\n' "$CHECKED" | sed -n '2p')"

if [[ -n "${EXPO_PUBLIC_DEVNET_RPC:-}" ]]; then
  RPC="$(node --input-type=module -e '
import { releaseBaseUrl } from "./scripts/release-urls.mjs"
const url = releaseBaseUrl(process.env.EXPO_PUBLIC_DEVNET_RPC, true)
if (!url) {
  console.error("EXPO_PUBLIC_DEVNET_RPC must be a public https endpoint with no query string.")
  process.exit(1)
}
console.log(url)
')"
  export EXPO_PUBLIC_DEVNET_RPC="$RPC"
fi

echo "api    $EXPO_PUBLIC_API_URL"
echo "social $EXPO_PUBLIC_SOCIAL_URL"

cd "$ROOT/mobile"
if [[ ! -d node_modules ]]; then
  npm ci
fi

exec npx expo run:android --variant release
