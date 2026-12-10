/** Product identity and links. */
export const product = {
  name: "MacroStrategy",
  tagline: { lead: "Wall Street closes. Tokenized stocks", accent: "don't." },
  description:
    "Call long, short or wait on tokenized stocks on Solana. Every call is sealed on devnet with the CoinGecko price and resolves in 1 hour. Paper trading only.",
  x: [
    { handle: "@MacroStratSOL", href: "https://x.com/MacroStratSOL" },
    { handle: "@fi0rdi", href: "https://x.com/fi0rdi" },
    { handle: "@enltddd", href: "https://x.com/enltddd" },
  ],
  legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ],
  /** Public, read-only Weekend Oracle endpoint (GET). Override at build time with VITE_ORACLE_URL. */
  apiUrl: import.meta.env.VITE_ORACLE_URL || "https://longtail-demo.taile5a25a.ts.net/api/oracle",
};
