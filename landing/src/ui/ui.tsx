/* Landing UI kit. Started from the Desk kit of jfiora/ui-framework-v1, restyled after the MacroStrategy app. */
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

export type Tone = "dark" | "light" | "crimson";
export type Link = { label: string; href: string };

const card = "rounded-3xl border border-line bg-surface";
const label = "font-mono text-xs uppercase tracking-[.08em]";

/* ---------- Buttons and logo ---------- */
export function ButtonLink({ variant = "primary", size = "md", className, ...p }: ComponentProps<"a"> & { variant?: "primary" | "secondary"; size?: "sm" | "md" }) {
  return (
    <a
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-full font-display font-semibold transition-[background-color,opacity] duration-150 active:translate-y-px",
        size === "sm" ? "h-9 px-4 text-sm" : "h-12 px-7 text-base",
        variant === "primary" ? "bg-brand text-on-brand hover:opacity-90" : "border border-line-strong text-ink hover:bg-surface-2",
        className,
      )}
      {...p}
    />
  );
}

/** The fire mascot in color, transparent background. */
export function Mascot({ className }: { className?: string }) {
  return <img src="/mascot.webp" alt="" width={624} height={624} className={className} />;
}

/** White mascot plus the name. For dark backgrounds only. */
export function Logo({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-[-0.02em] text-ink">
      <img src="/logo-white.png" alt="" width={267} height={208} className="h-9 w-auto" />
      {name}
    </span>
  );
}

/* ---------- Nav ---------- */
export function Nav({ logo, logoHref, links, cta }: { logo: ReactNode; logoHref: string; links: Link[]; cta: Link }) {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <nav aria-label="Main" className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        <a href={logoHref} className="shrink-0">{logo}</a>
        <div className="hidden gap-7 text-sm text-ink-muted md:flex">
          {links.map((l) => <a key={l.href} href={l.href} className="transition-colors hover:text-ink">{l.label}</a>)}
        </div>
        <ButtonLink size="sm" href={cta.href} target="_blank" rel="noreferrer">{cta.label}</ButtonLink>
      </nav>
    </header>
  );
}

/* ---------- Badges ---------- */
export type Side = "long" | "short" | "wait";
export const sides: Record<Side, { label: string; icon: string; cls: string }> = {
  long: { label: "Long", icon: "▲", cls: "text-positive" },
  short: { label: "Short", icon: "▼", cls: "text-negative" },
  wait: { label: "Wait", icon: "◆", cls: "text-ink" },
};

export function Badge({ tone = "brand", dot, className, children }: { tone?: "brand" | "neutral"; dot?: boolean; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex min-h-7 items-center gap-2 rounded-full px-3 py-1", label, tone === "brand" ? "bg-brand-soft text-brand-strong" : "bg-surface-2 text-ink-muted", className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

/* ---------- Data ---------- */
export function Panel({ title, meta, children, className }: { title?: string; meta?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden", card, className)}>
      {(title || meta) && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line px-5 py-3.5">
          <span className="font-display font-semibold text-ink">{title}</span>
          {meta && <span className={cn(label, "text-ink-muted")}>{meta}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

export function Metric({ label: name, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-3 p-5", card)}>
      <span className="text-sm text-ink-muted">{name}</span>
      <span className="font-display text-5xl leading-none font-bold tracking-[-0.04em] tabular-nums text-ink">{value}</span>
      {hint && <span className="text-sm text-ink-muted">{hint}</span>}
    </div>
  );
}

export type Column = { key: string; label: string; align?: "left" | "right" };
export function DataTable({ caption, columns, rows }: { caption: string; columns: Column[]; rows: Record<string, ReactNode>[] }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn("px-5 py-3 font-medium text-ink-muted", c.align === "right" && "text-right")}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-line last:border-b-0">
              {columns.map((c) => (
                <td key={c.key} className={cn("px-5 py-3", c.align === "right" && "text-right font-mono tabular-nums")}>{row[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Layout ---------- */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-8", className)}>{children}</div>;
}

/** Full-width section. Children marked with data-reveal fade in on scroll (see App). */
export function Section({ id, tone, title, subtitle, children, className }: { id: string; tone: Tone; title: ReactNode; subtitle?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} data-tone={tone} className={cn("scroll-mt-16 bg-bg py-20 sm:py-28", className)}>
      <Container>
        <div data-reveal className="mb-10 max-w-3xl sm:mb-14">
          <h2 className="font-display text-4xl leading-[1.04] font-bold tracking-[-0.035em] text-balance text-ink sm:text-6xl">{title}</h2>
          {subtitle && <p className="mt-5 max-w-2xl text-lg leading-7 text-pretty text-ink-muted">{subtitle}</p>}
        </div>
        {children}
      </Container>
    </section>
  );
}

export function Steps({ steps }: { steps: { title: string; body: string; tag: string }[] }) {
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {steps.map((s, i) => (
        <li key={s.title} data-reveal className={cn("p-6 sm:p-7", card)}>
          <div className="flex items-center justify-between gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-brand-soft font-display text-lg font-bold text-brand-strong">{i + 1}</span>
            <span className="text-sm text-ink-muted">{s.tag}</span>
          </div>
          <h3 className="mt-8 font-display text-2xl leading-tight font-bold tracking-[-0.02em] text-ink">{s.title}</h3>
          <p className="mt-2 leading-6 text-ink-muted">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function Footer({ logo, tagline, links, pages, legal }: { logo: ReactNode; tagline: string; links: Link[]; pages: Link[]; legal: ReactNode }) {
  return (
    <footer className="border-t border-line bg-bg py-12">
      <Container>
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            {logo}
            <p className="mt-3 text-sm leading-6 text-ink-muted">{tagline}</p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer" className="text-ink-muted transition-colors hover:text-ink">{l.label}</a></li>)}
          </ul>
        </div>
        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 text-sm leading-5 text-ink-muted md:flex-row md:items-start md:justify-between md:gap-8">
          <p>{legal}</p>
          <nav aria-label="Legal">
            <ul className="flex gap-x-6">
              {pages.map((l) => <li key={l.href}><a href={l.href} className="-my-2 inline-block py-2 underline underline-offset-4 transition-colors hover:text-ink">{l.label}</a></li>)}
            </ul>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
