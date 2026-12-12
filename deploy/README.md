# Public demo (fx-server)

The demo at https://longtail-demo.taile5a25a.ts.net is two services in `compose.yaml`:

- `web`: nginx edge (`deploy/edge`). Proxies GET/HEAD `/api/*` to `api:8787` and redirects `/` to the landing. The landing reads `/api/oracle` from here.
- `ts`: Tailscale Funnel node `longtail-demo` (profile `public`). Its serve config is `deploy/ts/serve.json` and points only at `http://web:8080`.

Funnel can reach the API only through nginx: `ts` is on the `edge` network only, `api` on `app` only.

Rules on the recording host:

- Do not run `docker compose down` or `--remove-orphans`, and do not delete the `ts-state` volume (it holds the node identity).
- Redeploy one service with `docker compose up -d --build --no-deps <service>`.
- Start the Funnel node with `docker compose --profile public up -d ts` only when `TS_AUTHKEY_DIR/authkey` exists.
