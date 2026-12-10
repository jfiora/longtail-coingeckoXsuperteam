import { useRef } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "./motion";
import { product } from "./product";
import { cn } from "./ui/cn";
import { Badge, ButtonLink, Container, Mascot, sides, type Side } from "./ui/ui";

function SideCard({ side, text, className }: { side: Side; text: string; className: string }) {
  const s = sides[side];
  return (
    <div className={cn("ember-card flex h-[360px] w-[270px] flex-col justify-between rounded-[32px] border border-line p-7", className)}>
      <span className={cn("text-4xl", s.cls)} aria-hidden>{s.icon}</span>
      <div>
        <p className={cn("font-display text-5xl font-bold tracking-[-0.04em]", s.cls)}>{s.label}</p>
        <p className="mt-2 text-ink-muted">{text}</p>
      </div>
    </div>
  );
}

function CallCard() {
  return (
    <div data-tone="crimson" className="fan-center crimson-card z-10 w-[300px] rounded-[32px] border border-line p-6 text-center shadow-[0_24px_80px_rgb(184_29_43/.55)]">
      <Mascot className="hero-icon mx-auto -mt-36 size-56 max-w-none drop-shadow-[0_12px_40px_rgb(255_122_26/.45)]" />
      <p className="mt-1 font-display text-5xl font-bold tracking-[-0.04em]">TSLA</p>
      <p className="mt-1 text-sm text-ink-muted">Example call · tokenized on Solana</p>
      <ul className="mt-5 grid grid-cols-3 gap-2" aria-label="Possible calls">
        {(Object.keys(sides) as Side[]).map((k) => (
          <li key={k} className={cn("rounded-2xl bg-surface py-3 font-display font-semibold", sides[k].cls)}>
            <span aria-hidden className="block text-sm">{sides[k].icon}</span>{sides[k].label}
          </li>
        ))}
      </ul>
      <dl className="mt-5 space-y-2 text-sm">
        {[["Price", "CoinGecko"], ["Sealed on", "Solana devnet"], ["Resolves in", "1 hour"]].map(([k, v]) => (
          <div key={k} className="flex justify-between"><dt className="text-ink-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const split = SplitText.create(".hero-title", { type: "words" });
      gsap.timeline({ defaults: { ease: "power3.out", duration: 0.8 } })
        .from(".hero-badge", { opacity: 0, y: -16, duration: 0.5 })
        .from(split.words, { opacity: 0, yPercent: 70, rotation: 5, stagger: 0.07 }, "<.1")
        .from(".hero-copy", { opacity: 0, y: 20, stagger: 0.1 }, "-=.5")
        .from(".fan-center", { opacity: 0, y: 120, ease: "back.out(1.3)", clearProps: "transform" }, "-=.6")
        .from(".hero-icon", { opacity: 0, scale: 0.3, rotation: -25, ease: "back.out(2)", clearProps: "transform" }, "-=.4")
        .from(".fan-left, .fan-right", { opacity: 0, x: 0, y: 0, rotation: 0, scale: 0.8, ease: "back.out(1.4)", clearProps: "transform" }, "<");

      // Scroll-linked, on wrappers the entrance does not touch.
      gsap.to(".fan", { y: 70, ease: "none", scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: 0.6 } });
      gsap.to(".hero-glow", { opacity: 0.35, scale: 1.2, ease: "none", scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: 0.6 } });
      return () => split.revert();
    });

    // Pointer tilt, only where there is a mouse.
    mm.add(MOTION_OK + " and (hover: hover) and (pointer: fine)", () => {
      const hero = ref.current!;
      gsap.set(".fan", { transformPerspective: 1200 });
      const ry = gsap.quickTo(".fan", "rotationY", { duration: 0.6, ease: "power3" });
      const rx = gsap.quickTo(".fan", "rotationX", { duration: 0.6, ease: "power3" });
      const move = (e: PointerEvent) => {
        ry((e.clientX / innerWidth - 0.5) * 12);
        rx((0.5 - e.clientY / innerHeight) * 8);
      };
      const reset = () => { ry(0); rx(0); };
      hero.addEventListener("pointermove", move);
      hero.addEventListener("pointerleave", reset);
      return () => {
        hero.removeEventListener("pointermove", move);
        hero.removeEventListener("pointerleave", reset);
      };
    });
  }, { scope: ref });

  return (
    <section id="top" ref={ref} data-tone="dark" className="relative overflow-hidden bg-bg">
      <div aria-hidden className="hero-glow pointer-events-none absolute inset-0" />
      <Container className="relative pt-12 pb-20 text-center sm:pt-20 sm:pb-28">
        <a href="#perps" className="hero-badge inline-block rounded-full">
          <Badge dot>Coming soon: long + short perps</Badge>
        </a>
        <h1 className="hero-title mx-auto mt-6 max-w-5xl font-display text-[44px] leading-[1.02] font-bold tracking-[-0.045em] text-balance sm:text-7xl lg:text-[92px]">
          {product.tagline.lead} <span className="text-brand-strong">{product.tagline.accent}</span>
        </h1>
        <p className="hero-copy mx-auto mt-6 max-w-2xl text-lg leading-7 text-balance text-ink-muted sm:text-xl sm:leading-8">{product.description}</p>
        <div className="hero-copy mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="#how">How it works</ButtonLink>
          <ButtonLink variant="secondary" href="#oracle">See the scoreboard</ButtonLink>
        </div>
        <div className="fan mt-36 grid place-items-center">
          <SideCard side="long" text="You think it goes up." className="fan-left" />
          <SideCard side="short" text="You think it goes down." className="fan-right" />
          <CallCard />
        </div>
      </Container>
    </section>
  );
}
