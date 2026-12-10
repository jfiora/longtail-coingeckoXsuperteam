import {
  DataTable, DeskBadge, DeskButtonLink, DeskFooter, DeskHero, DeskLogo, DeskNav, DeskSection, DeskSteps,
  Panel, SideBadge, TickerStrip,
} from "./desk/desk";
import { Scoreboard } from "./Scoreboard";
import { product } from "./product";

// Tickers of the tokenized assets the oracle tracks. Symbols only: no hardcoded prices.
const tickers = ["TSLA", "NVDA", "MSTR", "COIN", "SPCX", "SOXL", "KORU", "XAU", "ANT"].map((symbol) => ({ symbol, note: "24/7" }));

const steps = [
  { tag: "Seeker", title: "Make the call", body: "Pick a tokenized stock and call it: long, short or wait. Paper trading only, no real funds at risk." },
  { tag: "Solana devnet", title: "Sealed on-chain", body: "Your call is stamped on Solana devnet together with the CoinGecko price at that moment. No edits afterwards." },
  { tag: "1 hour", title: "Resolves in 1h", body: "One hour later the call resolves against the CoinGecko price, and the result lands on your scoreboard." },
];

const gap = [
  { time: "Friday 16:00 ET", event: "Wall Street closes", state: <SideBadge side="wait" /> },
  { time: "Sat – Sun", event: "Tokenized stocks keep trading on Solana", state: <DeskBadge dot>live 24/7</DeskBadge> },
  { time: "Monday 09:30 ET", event: "Wall Street opens and catches up to the weekend", state: <SideBadge side="wait" /> },
];

export function App() {
  const logo = (
    <DeskLogo
      name={product.name}
      icon={<img src="/avatar.jpg" alt="" width={20} height={20} className="size-5 rounded-[4px]" />}
    />
  );
  return (
    <>
      <DeskNav
        logo={logo}
        links={[{ label: "How it works", href: "#how" }, { label: "Weekend gap", href: "#gap" }, { label: "Oracle", href: "#oracle" }]}
        cta={{ label: "Follow on X", href: product.x[0].href }}
      />
      <TickerStrip label="Tokenized assets tracked" items={tickers} />
      <main>
        <DeskHero
          badge={<DeskBadge dot>Solana Seeker · Android · Paper only</DeskBadge>}
          title={product.tagline}
          subtitle={product.description}
          actions={
            <>
              <DeskButtonLink href="#how">How it works</DeskButtonLink>
              <DeskButtonLink variant="secondary" href="#oracle">Weekend Oracle</DeskButtonLink>
            </>
          }
          aside={
            <Panel title="Call ticket" meta="illustration">
              <div className="space-y-5 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xl font-semibold tracking-[-0.03em]">TSLA</span>
                  <span className="font-mono text-xs uppercase tracking-[.08em] text-ink-muted">tokenized · Solana</span>
                </div>
                <div className="flex flex-wrap gap-2" aria-label="Possible calls">
                  <SideBadge side="long" /><SideBadge side="short" /><SideBadge side="wait" />
                </div>
                <dl className="divide-y divide-line border-y border-line font-mono text-xs">
                  {[["Price source", "CoinGecko"], ["Sealed on", "Solana devnet"], ["Resolves in", "1h"], ["Mode", "Paper trading"]].map(([k, v]) => (
                    <div key={k} className="flex justify-between py-2.5"><dt className="uppercase tracking-[.08em] text-ink-muted">{k}</dt><dd className="text-ink">{v}</dd></div>
                  ))}
                </dl>
              </div>
            </Panel>
          }
        />

        <DeskSection id="how" eyebrow="How it works" title="Call it. Seal it. Settle it." subtitle="A one-hour loop built for the hours the traditional market is not watching.">
          <DeskSteps steps={steps} />
        </DeskSection>

        <DeskSection
          id="gap"
          eyebrow="The weekend gap"
          title="Stocks stop. Prices don't."
          subtitle="Tokenized equities trade on Solana all weekend. When Wall Street reopens, the price has often already moved."
        >
          <div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
            <Panel title="A trading weekend" meta="US equities, ET">
              <DataTable
                caption="Timeline of a trading weekend"
                columns={[{ key: "time", label: "When" }, { key: "event", label: "What happens" }, { key: "state", label: "State", align: "right" }]}
                rows={gap.map((g) => ({ time: <span className="font-mono text-xs">{g.time}</span>, event: g.event, state: g.state }))}
              />
            </Panel>
            <div className="flex flex-col justify-center gap-4 text-[15px] leading-6 text-ink-muted">
              <p className="text-lg leading-7 text-ink">24/7 equities are coming, and nobody has learned to read them yet.</p>
              <p>Off-hours liquidity, weekend gaps and onchain price noise are new. MacroStrategy gets people ready for 24/7 equities before the bell stops ringing for good.</p>
            </div>
          </div>
        </DeskSection>

        <DeskSection
          id="oracle"
          eyebrow="Weekend Oracle"
          title="A public scoreboard, committed before the open."
          subtitle="Each week the oracle commits a prediction to Solana devnet before Monday's open (cutoff 09:30 ET) and resolves it after 10:00 ET. Live numbers, straight from the API."
        >
          <Scoreboard />
          <p className="mt-4 text-[13px] leading-5 text-ink-muted">Tokenized prices, thin markets, a few assets and a few weeks: descriptive, not a guarantee. Devnet only, paper trading.</p>
        </DeskSection>

        <DeskSection id="get" eyebrow="Get the app" title="Coming soon on Solana dApp Store and Google Play.">
          <div className="flex flex-wrap items-center gap-3">
            <DeskBadge tone="neutral">Solana dApp Store · coming soon</DeskBadge>
            <DeskBadge tone="neutral">Google Play · coming soon</DeskBadge>
            <span className="text-[15px] text-ink-muted">No downloads yet. Follow <a className="text-brand-strong underline underline-offset-4" href={product.x[0].href} target="_blank" rel="noreferrer">@MacroStratSOL</a> for the launch.</span>
          </div>
        </DeskSection>
      </main>
      <DeskFooter
        logo={logo}
        tagline="Weekend recap of tokenized stocks on Solana while Wall Street is closed. Paper trading only, not financial advice."
        links={product.x.map((x) => ({ label: x.handle, href: x.href }))}
        legal={<>Built for the Long Tail hackathon (CoinGecko API × Superteam) by @fi0rdi and @enltddd. Prices from CoinGecko. Runs on Solana devnet.</>}
      />
    </>
  );
}
