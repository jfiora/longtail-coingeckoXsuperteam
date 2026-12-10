import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "./motion";
import { cn } from "./ui/cn";
import { Badge, Container, sides } from "./ui/ui";

// Decorative strokes, not market data.
const strokes = {
  long: "M4 132 L60 104 L104 118 L168 70 L214 84 L316 12",
  short: "M4 12 L60 42 L104 28 L168 76 L214 62 L316 132",
};

/** Announcement only: no date, no link, and it says it is not live yet. */
export function Perps() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(".perps-panel", { scale: 0.92, y: 60, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top 25%", scrub: 0.5 } });
      gsap.from(".perps-card", { y: (i: number) => (i ? -50 : 50), opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".perps-cards", start: "top 85%" } });
      gsap.fromTo(".perps-stroke", { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".perps-cards", start: "top 80%", end: "bottom 60%", scrub: 0.5 } });
    });
  }, { scope: ref });

  return (
    <section id="perps" ref={ref} data-tone="light" className="scroll-mt-16 overflow-hidden bg-bg pb-20 sm:pb-28">
      <Container>
        <div data-tone="crimson" className="perps-panel crimson-card grid gap-10 rounded-[36px] p-6 py-10 sm:p-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <Badge dot>Coming soon</Badge>
            <h2 className="mt-5 font-display text-4xl leading-[1.02] font-bold tracking-[-0.035em] sm:text-6xl">Perps, long and short. Right from the app.</h2>
            <p className="mt-5 max-w-md text-lg leading-7 text-ink-muted">Soon you'll be able to trade perps from MacroStrategy, whichever way you see the market going.</p>
            <p className="mt-4 max-w-md leading-6 text-ink-muted">Not live yet. Today the app is paper calls on Solana devnet.</p>
          </div>
          <div className="perps-cards grid grid-cols-2 gap-3 sm:gap-4">
            {(["long", "short"] as const).map((k) => (
              <div key={k} className={cn("perps-card flex flex-col justify-between gap-12 rounded-3xl border border-line bg-surface p-4 sm:p-6", sides[k].cls)}>
                <svg viewBox="0 0 320 144" fill="none" aria-hidden className="w-full overflow-visible">
                  <path className="perps-stroke" d={strokes[k]} pathLength={1} strokeDasharray={1} stroke="currentColor" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <p className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl"><span aria-hidden className="mr-2 text-[.6em]">{sides[k].icon}</span>{sides[k].label}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
