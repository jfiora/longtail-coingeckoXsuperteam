# landing (MacroStrategy)

Static landing page for MacroStrategy ([@MacroStratSOL](https://x.com/MacroStratSOL)). Palette and fonts come from the app (`docs/DESIGN_SYSTEM.md`).

- Stack: Vite + React + Tailwind CSS v4 + GSAP. Static output, no server code.
- `src/ui/`: components (`ui.tsx`) and the color tokens (`theme.css`). Started from the Desk kit of ui-framework-v1, now its own thing. Colors go by tone: `data-tone="dark|light|crimson"` on any element. `npm run check:contrast` checks every text color at 4.5:1 or better.
- `src/motion.ts`: GSAP setup (ScrollTrigger, SplitText, useGSAP). Every animation runs inside `gsap.matchMedia()` with `MOTION_OK`, so `prefers-reduced-motion` gets the static page.
- `src/Perps.tsx`: the "coming soon" notice for long and short perps. No date and no links until it ships.
- `privacy/` and `terms/`: the HTML entries of `/privacy` and `/terms` (text in `src/legal/`). Each one builds to its own `index.html`, so a direct load works without rewrites. The privacy policy describes what the code stores: update it when that changes.
- `src/Chrome.tsx`: nav and footer shared by every page.
- `src/product.ts`: name, copy, X links and the oracle API URL.
- `src/Scoreboard.tsx`: the Weekend Oracle scoreboard. It fetches `https://longtail-demo.taile5a25a.ts.net/api/oracle` from the browser (the API answers with `access-control-allow-origin: *`). While loading it says so; if the request fails it shows "unavailable". No numbers are hardcoded or cached.
- Fire mascot: `public/logo-white.png` (logo in the nav and footer, dark backgrounds only), `public/mascot.webp` (hero) and `public/og.jpg` (og:image).
- `public/favicon.png`: the favicon (48x48). Only the favicon: it is too small for the logo.
- The dApp Store and Google Play badges say "coming soon" and have no links.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run typecheck
npm run check:contrast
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
