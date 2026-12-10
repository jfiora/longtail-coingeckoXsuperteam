# landing (MacroStrategy)

Static landing page for MacroStrategy ([@MacroStratSOL](https://x.com/MacroStratSOL)), built with the **Desk** kit from `jfiora/ui-framework-v1`.

- Stack: Vite + React + Tailwind CSS v4. Static output, no server code.
- `src/desk/`: Desk components (`desk.tsx`), `cn.ts` and the `desk` theme tokens (`theme.css`), vendored from ui-framework-v1 (`packages/ui/src/desk.tsx`, `packages/tokens/theme.css`). No npm package for the kit exists, so they are copied here. Update them by hand when the kit changes.
- `src/product.ts`: name, copy, X links and the oracle API URL.
- `src/Scoreboard.tsx`: the Weekend Oracle scoreboard. It fetches `https://longtail-demo.taile5a25a.ts.net/api/oracle` from the browser (the API answers with `access-control-allow-origin: *`). While loading it says so; if the request fails it shows "unavailable". No numbers are hardcoded or cached.
- `public/avatar.jpg`: the @MacroStratSOL profile picture (app icon), used as logo, favicon and og:image. It is the only image.
- The dApp Store and Google Play badges say "coming soon" and have no links.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run typecheck
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
```

`VITE_ORACLE_URL` overrides the oracle URL at build time (optional).

## Deploy on Vercel

1. New project from `jfiora/longtail-coingeckoXsuperteam`.
2. **Root Directory: `landing`**.
3. Framework preset: Vite (detected). Build command `npm run build`, output directory `dist`, install command `npm ci`.
4. No environment variables are needed. Set `VITE_ORACLE_URL` only to point the scoreboard at another oracle URL.

The landing only reads the public, read-only `GET /api/oracle`. It does not add a backend or open any new route.
