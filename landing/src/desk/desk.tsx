/* Vendored from jfiora/ui-framework-v1, packages/ui/src/desk.tsx (kit Desk). Keep in sync by hand. */
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

/* Desk: kit oscuro, denso en datos, para productos de trading y mercados.
   Radios chicos (4px), líneas finas, mono con cifras tabulares, verde/rojo solo para datos. */

const r = "rounded-[4px]";

/* ---------- Botones ---------- */
type DeskVariant = "primary" | "secondary" | "ghost";
const deskVariants: Record<DeskVariant, string> = {
  primary: "bg-brand text-on-brand shadow-glow hover:brightness-110",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-surface-2",
  ghost: "text-ink-muted hover:bg-surface-2 hover:text-ink",
};
export function deskButtonClass({ variant = "primary", size = "md", className }: { variant?: DeskVariant; size?: "sm" | "md"; className?: string } = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap font-mono text-xs font-semibold uppercase tracking-[.08em]",
    r,
    "transition-[background-color,filter,color] duration-150 active:translate-y-px",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    size === "sm" ? "h-9 px-3.5" : "h-11 px-5",
    deskVariants[variant], className,
  );
}
export function DeskButtonLink({ variant, size, className, ...p }: ComponentProps<"a"> & { variant?: DeskVariant; size?: "sm" | "md" }) {
  return <a className={deskButtonClass({ variant, size, className })} {...p} />;
}

/* ---------- Logo y nav ---------- */
export function DeskLogo({ name, icon }: { name: string; icon?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-mono text-sm font-semibold uppercase tracking-[.12em] text-ink">
      {icon ?? <i className={cn("inline-block size-4 bg-brand", r)} aria-hidden />}
      {name}
    </span>
  );
}

export type DeskLink = { label: string; href: string };

/** Barra superior de 56px pegada al borde, con línea inferior. */
export function DeskNav({ logo, links = [], cta }: { logo: ReactNode; links?: DeskLink[]; cta?: DeskLink }) {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <nav aria-label="Main" className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        <a href="#top" className="shrink-0">{logo}</a>
        <div className="hidden gap-7 font-mono text-xs uppercase tracking-[.08em] text-ink-muted md:flex">
          {links.map((l) => <a key={l.href} href={l.href} className="transition-colors hover:text-ink">{l.label}</a>)}
        </div>
        {cta && <DeskButtonLink size="sm" href={cta.href} target="_blank" rel="noreferrer">{cta.label}</DeskButtonLink>}
      </nav>
    </header>
  );
}

/* ---------- Ticker strip ---------- */
export type TickerItem = { symbol: string; note?: string; change?: number };
/** Tira de símbolos. Si pasás change se muestra con signo y flecha; sin change, solo el símbolo. */
export function TickerStrip({ items, label }: { items: TickerItem[]; label?: string }) {
  return (
    <div className="border-b border-line bg-surface">
      <ul aria-label={label} className="mx-auto flex w-full max-w-6xl gap-px overflow-x-auto px-4 font-mono text-xs sm:px-8">
        {items.map((t) => (
          <li key={t.symbol} className="flex shrink-0 items-center gap-2 border-r border-line px-4 py-2.5 first:pl-0 last:border-r-0">
            <span className="font-semibold text-ink">{t.symbol}</span>
            {t.note && <span className="text-ink-muted">{t.note}</span>}
            {t.change !== undefined && <Change value={t.change} />}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Datos ---------- */
/** Variación con signo y flecha (el color nunca es la única señal). */
export function Change({ value, digits = 2, className }: { value: number; digits?: number; className?: string }) {
  const up = value >= 0;
  return (
    <span className={cn("font-mono text-xs font-medium tabular-nums", up ? "text-positive" : "text-negative", className)}>
      {up ? "▲ +" : "▼ −"}{Math.abs(value).toFixed(digits)}%
    </span>
  );
}

export type Side = "long" | "short" | "wait";
const sideStyle: Record<Side, { label: string; icon: string; cls: string }> = {
  long: { label: "Long", icon: "▲", cls: "border-positive/40 bg-positive/10 text-positive" },
  short: { label: "Short", icon: "▼", cls: "border-negative/40 bg-negative/10 text-negative" },
  wait: { label: "Wait", icon: "◆", cls: "border-line-strong bg-surface-2 text-ink-muted" },
};
/** Etiqueta de una call: LONG / SHORT / WAIT, con ícono. */
export function SideBadge({ side, className }: { side: Side; className?: string }) {
  const s = sideStyle[side];
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 border px-2 font-mono text-[11px] font-semibold uppercase tracking-[.08em]", r, s.cls, className)}>
      <span aria-hidden>{s.icon}</span>{s.label}
    </span>
  );
}

export function DeskBadge({ tone = "brand", dot, className, children }: { tone?: "brand" | "neutral"; dot?: boolean; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 px-2.5 font-mono text-[11px] font-medium uppercase tracking-[.08em]", r, tone === "brand" ? "bg-brand-soft text-brand-strong" : "bg-surface-2 text-ink-muted", className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

/** Contenedor con barra de título mono. */
export function Panel({ title, meta, children, className }: { title?: string; meta?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden border border-line bg-surface", r, className)}>
      {(title || meta) && (
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-2 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[.08em]">
          <span className="font-medium text-ink-muted">{title}</span>
          {meta && <span className="text-ink-muted">{meta}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

/** Celda de métrica compacta: label, valor grande en mono, nota. */
export function Metric({ label, value, hint, change }: { label: string; value: ReactNode; hint?: ReactNode; change?: number }) {
  return (
    <div className="flex flex-col gap-2 bg-surface p-4">
      <span className="font-mono text-[11px] font-medium uppercase tracking-[.08em] text-ink-muted">{label}</span>
      <span className="font-mono text-3xl leading-none font-semibold tracking-[-0.04em] tabular-nums text-ink">{value}</span>
      {(hint || change !== undefined) && (
        <span className="flex items-center gap-2 text-[13px] text-ink-muted">
          {change !== undefined && <Change value={change} />}
          {hint}
        </span>
      )}
    </div>
  );
}
/** Grilla de Metric separadas por una línea de 1px. */
export function MetricGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4", r, className)}>{children}</div>;
}

export type DeskColumn = { key: string; label: string; align?: "left" | "right" };
/** Tabla compacta. Los números van alineados a la derecha, en mono. */
export function DataTable({ caption, columns, rows }: { caption: string; columns: DeskColumn[]; rows: Record<string, ReactNode>[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line-strong">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn("px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[.08em] text-ink-muted", c.align === "right" && "text-right")}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-line last:border-b-0 hover:bg-surface-2">
              {columns.map((c) => (
                <td key={c.key} className={cn("px-4 py-2.5", c.align === "right" ? "text-right font-mono tabular-nums" : "text-ink")}>{row[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Layout ---------- */
export function DeskContainer({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-8", className)}>{children}</div>;
}

/** Fondo de grilla sutil (líneas de 1px cada 48px que se desvanecen hacia abajo). */
export function GridBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:48px_48px] opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]",
        className,
      )}
    />
  );
}

/** Hero alineado a la izquierda: texto a un lado y un panel de producto al otro. */
export function DeskHero({ badge, title, subtitle, actions, aside }: { badge?: ReactNode; title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; aside?: ReactNode }) {
  return (
    <section id="top" className="relative overflow-hidden border-b border-line">
      <GridBackdrop />
      <div aria-hidden className="pointer-events-none absolute -top-40 -left-24 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,var(--brand-soft),transparent)]" />
      <DeskContainer className="relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          {badge}
          <h1 className="mt-5 font-display text-[40px] leading-[1.02] font-semibold tracking-[-0.04em] text-ink sm:text-[60px]">{title}</h1>
          {subtitle && <p className="mt-6 max-w-xl text-lg leading-7 text-ink-muted">{subtitle}</p>}
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
        </div>
        {aside && <div>{aside}</div>}
      </DeskContainer>
    </section>
  );
}

export function DeskSection({ id, eyebrow, title, subtitle, children, className }: { id?: string; eyebrow?: string; title?: ReactNode; subtitle?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-14 border-b border-line py-16 sm:py-20", className)}>
      <DeskContainer>
        {(eyebrow || title) && (
          <div className="mb-10 max-w-2xl">
            {eyebrow && <span className="font-mono text-xs font-medium uppercase tracking-[.1em] text-brand-strong">{eyebrow}</span>}
            {title && <h2 className="mt-3 font-display text-[28px] leading-[1.08] font-semibold tracking-[-0.03em] text-ink sm:text-[40px]">{title}</h2>}
            {subtitle && <p className="mt-4 text-base leading-7 text-ink-muted sm:text-lg">{subtitle}</p>}
          </div>
        )}
        {children}
      </DeskContainer>
    </section>
  );
}

/** Pasos numerados 01, 02, 03 en paneles contiguos. */
export function DeskSteps({ steps }: { steps: { title: string; body: string; tag?: string }[] }) {
  return (
    <ol className={cn("grid gap-px overflow-hidden border border-line bg-line md:grid-cols-3", r)}>
      {steps.map((s, i) => (
        <li key={s.title} className="bg-surface p-6">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-brand-strong">{String(i + 1).padStart(2, "0")}</span>
            {s.tag && <span className="uppercase tracking-[.08em] text-ink-muted">{s.tag}</span>}
          </div>
          <h3 className="mt-6 font-display text-xl leading-tight font-semibold tracking-[-0.02em] text-ink">{s.title}</h3>
          <p className="mt-2 text-[15px] leading-6 text-ink-muted">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function DeskFooter({ logo, tagline, links = [], legal }: { logo: ReactNode; tagline?: string; links?: DeskLink[]; legal?: ReactNode }) {
  return (
    <footer className="py-12">
      <DeskContainer>
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            {logo}
            {tagline && <p className="mt-3 text-sm leading-6 text-ink-muted">{tagline}</p>}
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 font-mono text-xs uppercase tracking-[.08em]">
            {links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer" className="text-ink-muted transition-colors hover:text-ink">{l.label}</a></li>)}
          </ul>
        </div>
        {legal && <p className="mt-10 border-t border-line pt-6 text-[13px] leading-5 text-ink-muted">{legal}</p>}
      </DeskContainer>
    </footer>
  );
}
