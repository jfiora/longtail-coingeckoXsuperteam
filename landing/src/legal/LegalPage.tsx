import type { ReactNode } from "react";
import { SiteFooter, SiteNav } from "../Chrome";
import { product } from "../product";
import { Container } from "../ui/ui";

export type Clause = { id: string; title: string; body: ReactNode };

const link = "text-brand-strong underline underline-offset-4";

export function A({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("https:");
  return <a className={link} href={href} {...(external && { target: "_blank", rel: "noreferrer" })}>{children}</a>;
}

/** The only contact the project has. */
export function Contact() {
  return <A href={product.x[0].href}>{product.x[0].handle}</A>;
}

export function List({ items }: { items: ReactNode[] }) {
  return <ul className="list-disc space-y-2 pl-5 marker:text-brand-strong">{items.map((item, i) => <li key={i}>{item}</li>)}</ul>;
}

/** Privacy and terms share this layout. Update `updated` whenever the text changes. */
export function LegalPage({ title, updated, summary, clauses }: { title: string; updated: { iso: string; label: string }; summary: ReactNode; clauses: Clause[] }) {
  return (
    <>
      <SiteNav home="/" />
      <main>
        <header data-tone="dark" className="ember-card py-14 sm:py-20">
          <Container>
            <h1 className="font-display text-[40px] leading-[1.04] font-bold tracking-[-0.035em] text-balance sm:text-6xl">{title}</h1>
            <p className="mt-4 text-sm text-ink-muted">Last updated <time dateTime={updated.iso}>{updated.label}</time></p>
            <p className="mt-6 max-w-2xl text-lg leading-7 text-pretty text-ink-muted">{summary}</p>
          </Container>
        </header>
        <div data-tone="light" className="bg-bg py-14 sm:py-20">
          <Container>
            <div className="max-w-[68ch] space-y-12 wrap-break-word">
              {clauses.map((c, i) => (
                <section key={c.id} id={c.id} aria-labelledby={c.id + "-title"} className="scroll-mt-24">
                  <h2 id={c.id + "-title"} className="font-display text-2xl leading-tight font-bold tracking-[-0.02em] text-ink">{i + 1}. {c.title}</h2>
                  <div className="mt-4 space-y-4 text-base leading-7 text-ink-muted">{c.body}</div>
                </section>
              ))}
            </div>
          </Container>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
