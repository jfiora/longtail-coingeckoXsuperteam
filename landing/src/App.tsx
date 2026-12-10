import { useRef } from "react";
import { Hero } from "./Hero";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "./motion";
import { Perps } from "./Perps";
import { product } from "./product";
import { Scoreboard } from "./Scoreboard";
import { Badge, DataTable, Footer, Logo, Nav, Panel, Section, Steps } from "./ui/ui";

// Tickers of the tokenized assets the oracle tracks. Symbols only: no hardcoded prices.
const tickers = ["TSLA", "NVDA", "MSTR", "COIN", "SPCX", "SOXL", "KORU", "XAU", "ANT"];

const steps = [
  { tag: "Seeker", title: "Make the call", body: "Pick a tokenized stock and call it: long, short or wait. Paper trading only, no real funds at risk." },
  { tag: "Solana devnet", title: "Sealed on-chain", body: "Your call is stamped on Solana devnet together with the CoinGecko price at that moment. No edits afterwards." },
  { tag: "1 hour", title: "Resolves in 1h", body: "One hour later the call resolves against the CoinGecko price, and the result lands on your scoreboard." },
];

const gap = [
  { time: "Friday 16:00 ET", event: "Wall Street closes", state: <Badge tone="neutral">closed</Badge> },
  { time: "Sat – Sun", event: "Tokenized stocks keep trading on Solana", state: <Badge dot>live 24/7</Badge> },
  { time: "Monday 09:30 ET", event: "Wall Street opens and catches up to the weekend", state: <Badge tone="neutral">open</Badge> },
];

export function App() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.set("[data-reveal]", { opacity: 0, y: 40 });
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 88%",
        once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 }),
      });
      // The tape moves with the scroll, never on its own.
      gsap.fromTo(".tape", { xPercent: 0 }, { xPercent: -25, ease: "none", scrollTrigger: { trigger: ".tape", start: "top bottom", end: "bottom top", scrub: 0.6 } });
    });
  }, { scope: ref });

  const logo = <Logo name={product.name} />;
  return (
    <div ref={ref}>
      <Nav
        logo={logo}
        links={[{ label: "How it works", href: "#how" }, { label: "Perps", href: "#perps" }, { label: "Weekend gap", href: "#gap" }, { label: "Oracle", href: "#oracle" }]}
        cta={{ label: "Follow on X", href: product.x[0].href }}
      />
      <main>
        <Hero />

        <div data-tone="crimson" className="overflow-hidden bg-[#7a0018] py-4">
          <ul aria-label="Tokenized assets tracked" className="tape flex w-max gap-10 px-4 font-display text-2xl font-bold tracking-[-0.02em] motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:justify-center sm:text-3xl">
            {tickers.map((t) => <li key={t} className="flex items-center gap-10">{t}<span aria-hidden className="text-brand-strong">/</span></li>)}
            {/* Repeats so the tape always fills the width. */}
            {[1, 2].flatMap((n) => tickers.map((t) => <li key={t + n} aria-hidden className="flex items-center gap-10 motion-reduce:hidden">{t}<span className="text-brand-strong">/</span></li>))}
          </ul>
        </div>

        <Section id="how" tone="light" className="dots" title="Call it. Seal it. Settle it." subtitle="A one-hour loop built for the hours the traditional market is not watching.">
          <Steps steps={steps} />
        </Section>

        <Perps />

        <Section
          id="gap"
          tone="light"
          className="!bg-surface-2"
          title="Stocks stop. Prices don't."
          subtitle="Tokenized equities trade on Solana all weekend. When Wall Street reopens, the price has often already moved."
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,.7fr)] lg:gap-12">
            <div data-reveal>
              <Panel title="A trading weekend" meta="US equities, ET">
                <DataTable
                  caption="Timeline of a trading weekend"
                  columns={[{ key: "time", label: "When" }, { key: "event", label: "What happens" }, { key: "state", label: "Wall Street / Solana", align: "right" }]}
                  rows={gap.map((g) => ({ ...g, time: <span className="font-semibold whitespace-nowrap">{g.time}</span> }))}
                />
              </Panel>
            </div>
            <div data-reveal className="flex flex-col justify-center gap-4 leading-6 text-ink-muted">
              <p className="font-display text-2xl leading-8 font-semibold tracking-[-0.02em] text-ink">24/7 equities are coming, and nobody has learned to read them yet.</p>
              <p>Off-hours liquidity, weekend gaps and onchain price noise are new. MacroStrategy gets people ready for 24/7 equities before the bell stops ringing for good.</p>
            </div>
          </div>
        </Section>

        <Section
          id="oracle"
          tone="dark"
          title={<>A public scoreboard, committed <span className="text-brand-strong">before the open.</span></>}
          subtitle="Each week the Weekend Oracle commits a prediction to Solana devnet before Monday's open (cutoff 09:30 ET) and resolves it after 10:00 ET. Live numbers, straight from the API."
        >
          <div data-reveal><Scoreboard /></div>
          <p className="mt-5 text-sm leading-5 text-ink-muted">Tokenized prices, thin markets, a few assets and a few weeks: descriptive, not a guarantee. Devnet only, paper trading.</p>
        </Section>

        <Section id="get" tone="light" className="dots" title="Coming soon on Solana dApp Store and Google Play.">
          <div data-reveal className="flex flex-wrap items-center gap-3">
            <Badge>Solana dApp Store · coming soon</Badge>
            <Badge>Google Play · coming soon</Badge>
            <span className="w-full text-ink-muted">No downloads yet. Follow <a className="text-brand-strong underline underline-offset-4" href={product.x[0].href} target="_blank" rel="noreferrer">@MacroStratSOL</a> for the launch.</span>
          </div>
        </Section>
      </main>
      <Footer
        logo={logo}
        tagline="Weekend recap of tokenized stocks on Solana while Wall Street is closed. Paper trading only, not financial advice."
        links={product.x.map((x) => ({ label: x.handle, href: x.href }))}
        legal={<>Built for the Long Tail hackathon (CoinGecko API × Superteam) by @fi0rdi and @enltddd. Prices from CoinGecko. Runs on Solana devnet.</>}
      />
    </div>
  );
}
