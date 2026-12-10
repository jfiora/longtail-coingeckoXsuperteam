import { product } from "./product";
import { Footer, Logo, Nav } from "./ui/ui";

const logo = <Logo name={product.name} />;
const sections = [{ label: "How it works", href: "#how" }, { label: "Perps", href: "#perps" }, { label: "Weekend gap", href: "#gap" }, { label: "Oracle", href: "#oracle" }];

/** `home` is the prefix for the landing's own anchors: empty on the landing, "/" on the other pages. */
export function SiteNav({ home = "" }: { home?: "" | "/" }) {
  return (
    <Nav
      logo={logo}
      logoHref={home || "#top"}
      links={sections.map((s) => ({ ...s, href: home + s.href }))}
      cta={{ label: "Follow on X", href: product.x[0].href }}
    />
  );
}

export function SiteFooter() {
  return (
    <Footer
      logo={logo}
      tagline="Weekend recap of tokenized stocks on Solana while Wall Street is closed. Paper trading only, not financial advice."
      links={product.x.map((x) => ({ label: x.handle, href: x.href }))}
      pages={product.legal}
      legal={<>Built for the Long Tail hackathon (CoinGecko API × Superteam) by @fi0rdi and @enltddd. Prices from CoinGecko. Runs on Solana devnet.</>}
    />
  );
}
