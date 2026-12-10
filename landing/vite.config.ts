import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Vercel serves privacy/index.html at /privacy. Vite's dev and preview servers would fall back to the home page.
const noTrailingSlash = (req: { url?: string }, _res: unknown, next: () => void) => {
  req.url = req.url?.replace(/^\/(privacy|terms)(?=\?|$)/, "/$1/");
  next();
};
const pages: Plugin = {
  name: "pages",
  configureServer: (server) => void server.middlewares.use(noTrailingSlash),
  configurePreviewServer: (server) => void server.middlewares.use(noTrailingSlash),
};

// Static build: `npm run build` writes dist/, which any static host (Vercel included) can serve.
// No server code and no API proxy: the scoreboard calls the public oracle URL from the browser.
// Each page is its own HTML file (dist/privacy/index.html), so a reload works without rewrites.
export default defineConfig({
  plugins: [react(), tailwindcss(), pages],
  build: {
    rollupOptions: {
      input: ["index.html", "privacy/index.html", "terms/index.html"],
    },
  },
});
