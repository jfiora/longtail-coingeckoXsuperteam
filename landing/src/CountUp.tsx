import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "./motion";

/** Counts from 0 to a real value when it scrolls into view. Screen readers only get the final value. */
export function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const n = { v: 0 };
      gsap.to(n, {
        v: value,
        duration: 1.2,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onUpdate: () => { el.textContent = format(n.v); },
      });
      return () => { el.textContent = format(value); };
    });
  }, { dependencies: [value], revertOnUpdate: true });

  return (
    <>
      <span ref={ref} aria-hidden>{format(value)}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}
