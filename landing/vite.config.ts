import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Static build: `npm run build` writes dist/, which any static host (Vercel included) can serve.
// No server code and no API proxy: the scoreboard calls the public oracle URL from the browser.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
