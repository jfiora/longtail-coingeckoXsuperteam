import { useEffect, useState } from "react";
import { DataTable, DeskBadge, Metric, MetricGrid, Panel } from "./desk/desk";
import { product } from "./product";

/* The subset of the Weekend Oracle API we read. Everything is optional: missing fields are not shown. */
type Summary = {
  weekends?: number; meanAbsErrorImpliedPct?: number; meanAbsErrorBaselinePct?: number;
  impliedBeatsBaseline?: number; directionCounted?: number; directionHits?: number; directionHitRate?: number;
};
type Oracle = {
  cluster?: string; simulated?: boolean; updatedAt?: string;
  next?: { week?: string; commitAt?: string; resolveAfter?: string };
  scoreboard?: { weeks?: { total?: number; resolved?: number }; summary?: Summary; assets?: { id: string; ticker?: string; summary?: Summary }[] };
  weeks?: { week: string; status?: string; commit?: { signature?: string }; resolve?: { signature?: string } }[];
};

type State = { status: "loading" } | { status: "unavailable" } | { status: "ready"; data: Oracle };

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const pct = (v?: number) => (num(v) ? v.toFixed(2) + "%" : "—");
const rate = (v?: number) => (num(v) ? Math.round(v * 100) + "%" : "—");
const ratio = (a?: number, b?: number) => (num(a) && num(b) ? a + "/" + b : "—");
const short = (s: string) => s.slice(0, 4) + "…" + s.slice(-4);
const explorer = (sig: string, cluster = "devnet") => "https://explorer.solana.com/tx/" + sig + "?cluster=" + cluster;
const et = (iso?: string) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }) + " ET";
};

const utc = (iso?: string) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 16).replace("T", " ") + " UTC" : null;
};

function Unavailable() {
  return (
    <Panel title="Weekend Oracle scoreboard" meta={<DeskBadge tone="neutral">offline</DeskBadge>}>
      <div className="p-6 text-[15px] leading-6 text-ink-muted">
        <p className="font-medium text-ink">Scoreboard unavailable right now.</p>
        <p className="mt-1">
          We could not reach the live oracle API from your browser. Nothing is cached or made up here, so try again in a moment or open the{" "}
          <a className="text-brand-strong underline underline-offset-4" href={product.apiUrl} target="_blank" rel="noreferrer">raw JSON</a>.
        </p>
      </div>
    </Panel>
  );
}

export function Scoreboard() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(product.apiUrl, { signal: ctrl.signal, headers: { accept: "application/json" } })
      .then((r) => (r.ok ? (r.json() as Promise<Oracle>) : Promise.reject(new Error("HTTP " + r.status))))
      .then((data) => setState(data?.scoreboard?.summary ? { status: "ready", data } : { status: "unavailable" }))
      .catch((e: unknown) => {
        if (!(e instanceof DOMException && e.name === "AbortError")) setState({ status: "unavailable" });
      });
    return () => ctrl.abort();
  }, []);

  if (state.status === "loading") {
    return (
      <Panel title="Weekend Oracle scoreboard" meta="loading">
        <div role="status" className="p-6 font-mono text-sm text-ink-muted">Fetching the live scoreboard…</div>
      </Panel>
    );
  }
  if (state.status === "unavailable") return <Unavailable />;

  const { data } = state;
  const s = data.scoreboard?.summary ?? {};
  const assets = data.scoreboard?.assets ?? [];
  const weeks = (data.weeks ?? []).slice(0, 4);
  const cluster = data.cluster ?? "devnet";
  const nextCommit = et(data.next?.commitAt);
  const updated = utc(data.updatedAt);
  const oracleBetter = num(s.meanAbsErrorImpliedPct) && num(s.meanAbsErrorBaselinePct) ? s.meanAbsErrorImpliedPct < s.meanAbsErrorBaselinePct : undefined;

  return (
    <div className="space-y-4">
      <MetricGrid>
        <Metric label="Weekend predictions" value={num(s.weekends) ? s.weekends : "—"} hint={num(data.scoreboard?.weeks?.resolved) ? data.scoreboard.weeks.resolved + " resolved week(s)" : undefined} />
        <Metric label="Oracle error" value={pct(s.meanAbsErrorImpliedPct)} hint="mean abs, lower is better" />
        <Metric label="No-move error" value={pct(s.meanAbsErrorBaselinePct)} hint={oracleBetter === undefined ? "baseline" : oracleBetter ? "oracle beats baseline" : "baseline beats oracle"} />
        <Metric label="Direction hit rate" value={rate(s.directionHitRate)} hint={ratio(s.directionHits, s.directionCounted) + " calls"} />
      </MetricGrid>

      <Panel
        title="Per asset"
        meta={<span>{cluster}{data.simulated ? " · simulated" : ""}{updated ? " · updated " + updated : ""}</span>}
      >
        <DataTable
          caption="Weekend Oracle results per asset"
          columns={[
            { key: "asset", label: "Asset" },
            { key: "weekends", label: "Weekends", align: "right" },
            { key: "oracle", label: "Oracle err.", align: "right" },
            { key: "base", label: "No-move err.", align: "right" },
            { key: "beats", label: "Beats no-move", align: "right" },
            { key: "dir", label: "Direction", align: "right" },
          ]}
          rows={assets.map((a) => ({
            asset: <span className="font-mono font-semibold">{a.ticker ?? a.id}</span>,
            weekends: a.summary?.weekends ?? "—",
            oracle: pct(a.summary?.meanAbsErrorImpliedPct),
            base: pct(a.summary?.meanAbsErrorBaselinePct),
            beats: ratio(a.summary?.impliedBeatsBaseline, a.summary?.weekends),
            dir: ratio(a.summary?.directionHits, a.summary?.directionCounted),
          }))}
        />
      </Panel>

      {weeks.length > 0 && (
        <Panel title="On-chain receipts" meta={nextCommit ? "next commit " + nextCommit : undefined}>
          <ul className="divide-y divide-line font-mono text-xs">
            {weeks.map((w) => (
              <li key={w.week} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
                <span className="font-semibold text-ink">week {w.week}</span>
                <DeskBadge tone={w.status === "resolved" ? "brand" : "neutral"}>{w.status ?? "pending"}</DeskBadge>
                {w.commit?.signature && <a className="text-brand-strong underline underline-offset-4" href={explorer(w.commit.signature, cluster)} target="_blank" rel="noreferrer">commit {short(w.commit.signature)}</a>}
                {w.resolve?.signature && <a className="text-brand-strong underline underline-offset-4" href={explorer(w.resolve.signature, cluster)} target="_blank" rel="noreferrer">resolve {short(w.resolve.signature)}</a>}
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
