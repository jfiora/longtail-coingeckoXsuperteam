// Fails if a text color of src/ui/theme.css drops under 4.5:1 on a background of its own tone.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/ui/theme.css", import.meta.url), "utf8");
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const onSurfaces = (text) => ["bg", "surface", "surface-2"].map((bg) => [text, bg]);
const pairs = [...["ink", "ink-muted", "brand-strong", "positive", "negative"].flatMap(onSurfaces), ["brand-strong", "brand-soft"], ["on-brand", "brand"]];

let failed = 0;
for (const [, tone, body] of css.matchAll(/\[data-tone="(\w+)"\]\s*\{([^}]*)\}/g)) {
  const v = Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
  const results = pairs.map(([fg, bg]) => ({ fg, bg, r: ratio(v[fg], v[bg]) })).sort((a, b) => a.r - b.r);
  console.log(`${tone}: lowest ${results[0].r.toFixed(2)}:1 (${results[0].fg} on ${results[0].bg})`);
  for (const { fg, bg, r } of results) if (r < 4.5) { failed++; console.error(`  FAIL ${fg} on ${bg}: ${r.toFixed(2)}:1`); }
}
process.exit(failed ? 1 : 0);
