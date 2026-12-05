// Deterministic verdict for one `GET /screener` row. No network, no React.
// Every cited number comes from that row. A missing number renders as "—", never as 0.
// Issuer divergence is not on this payload, so it is not cited.

import type { ScreenerResponse, ScreenerRow } from './api-types.ts'
import { EMPTY, compactUsd, reserveUsd, signed, usd } from './format.ts'

/** Same floor as `MIN_POOL_RESERVE_USD` in api-rs. Used only for RWA `liquidityUsd`. */
export const MIN_POOL_RESERVE_USD = 10_000

export type Stance = 'BULLISH' | 'BEARISH' | 'WAIT'

export type Verdict = {
  stance: Stance
  /** Stance plus the liquidity / NYSE-gap state. */
  headline: string
  context: string
  supports: string[]
  contradicts: string[]
  watchNow: string
}

const finite = (n: number | null | undefined): n is number => typeof n === 'number' && Number.isFinite(n)

export function stanceOf(row: Pick<ScreenerRow, 'side'>): Stance {
  if (row.side === 'long') return 'BULLISH'
  if (row.side === 'short') return 'BEARISH'
  return 'WAIT'
}

function hasTape(row: Pick<ScreenerRow, 'source'>): boolean {
  return row.source !== 'unavailable'
}

/** Crypto rows reuse `liquidityUsd` for 24h volume, so the pool floor applies to RWA only. */
function rwaReserve(row: Pick<ScreenerRow, 'universe' | 'liquidityUsd'>): number | null {
  if (row.universe !== 'rwa') return null
  return finite(row.liquidityUsd) && row.liquidityUsd > 0 ? row.liquidityUsd : null
}

export function buildVerdict(row: ScreenerRow): Verdict {
  const stance = stanceOf(row)
  const rwa = row.universe === 'rwa'
  const tape = hasTape(row)
  const spot = row.source === 'coingecko-spot'
  const reserve = rwaReserve(row)
  const thin = rwa && (reserve == null || reserve < MIN_POOL_RESERVE_USD)
  const gap = rwa && finite(row.gapPct) ? row.gapPct : null
  const change = !rwa && finite(row.change24h) ? row.change24h : null

  const flags: string[] = []
  if (thin) flags.push('Thin pool')
  if (gap != null) flags.push('Off-hours NYSE')
  if (spot) flags.push('Spot proxy')
  if (!tape) flags.push('No tape')
  if (flags.length === 0) flags.push(rwa && reserve != null ? 'Pool confirmed' : 'On-chain')
  const context = flags.join(' · ')

  const supports: string[] = []
  const contradicts: string[] = []

  if (!tape || !finite(row.tapeScore) || row.tapeScore <= 0) {
    contradicts.push(`Tape score ${EMPTY} — no closed-candle read`)
  } else if (stance === 'WAIT') {
    contradicts.push(`Tape score ${row.tapeScore}/100 has no side, so the read stays WAIT`)
  } else {
    supports.push(`Tape score ${row.tapeScore}/100 from closed CoinGecko candles`)
  }

  if (rwa) {
    const price = usd(row.price)
    if (gap == null) {
      contradicts.push(`Gap vs NYSE close ${EMPTY} · tokenized price ${price} (proxy)`)
    } else {
      const line = `Gap vs NYSE close ${signed(gap)} · tokenized price ${price} (proxy, not the official quote)`
      const aligns = (stance === 'BULLISH' && gap <= -0.5) || (stance === 'BEARISH' && gap >= 0.5)
      if (stance !== 'WAIT' && aligns) supports.push(line)
      else contradicts.push(line)
    }
    if (reserve != null && reserve >= MIN_POOL_RESERVE_USD) {
      supports.push(`Pool reserve ${reserveUsd(reserve)} is at or above $10,000`)
    } else {
      contradicts.push(`Pool reserve ${reserveUsd(row.liquidityUsd)} is under $10,000`)
    }
  } else {
    const price = usd(row.price)
    if (change == null) {
      contradicts.push(`24h change ${EMPTY} · price ${price}`)
    } else {
      const line = `24h change ${signed(change)} · price ${price}`
      const aligns = (stance === 'BULLISH' && change > 0) || (stance === 'BEARISH' && change < 0)
      if (stance !== 'WAIT' && aligns) supports.push(line)
      else contradicts.push(line)
    }
    if (finite(row.volume24h) && row.volume24h > 0) {
      supports.push(`24h volume ${compactUsd(row.volume24h)}`)
    } else {
      contradicts.push(`24h volume ${EMPTY}`)
    }
    if (spot) contradicts.push('CoinGecko global spot OHLC is a proxy, not a Solana pool print')
  }

  const watchNow = thin
    ? 'Thin weekend pool — wait for Monday NYSE open'
    : !tape
      ? 'Tape is missing — wait for a closed-candle read'
      : spot
        ? 'No Solana pool — monitor the CoinGecko spot print as a proxy'
        : stance === 'WAIT'
          ? 'Signals are mixed — watch the next closed session'
          : gap != null
            ? 'Tokenized price is off the NYSE close — monitor the gap into the next session'
            : 'Liquidity confirms the move — monitor the breakout zone'

  return { stance, headline: `${stance} · ${context}`, context, supports, contradicts, watchNow }
}

export function stanceCounts(rows: ScreenerRow[]): Record<Stance, number> {
  const out: Record<Stance, number> = { BULLISH: 0, BEARISH: 0, WAIT: 0 }
  for (const row of rows) out[stanceOf(row)] += 1
  return out
}

/** Daily Brief cards: the three summary slots, deduped, then filtered to the active universe. */
export function briefRows(
  summary: ScreenerResponse['summary'] | null | undefined,
  universe: ScreenerRow['universe'] | 'all',
): ScreenerRow[] {
  if (!summary) return []
  const seen = new Set<string>()
  const out: ScreenerRow[] = []
  for (const row of [summary.topSetup, summary.largestRwaDislocation, summary.topSolanaMover]) {
    if (!row) continue
    if (universe !== 'all' && row.universe !== universe) continue
    const key = `${row.universe}:${row.id}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(row)
  }
  return out
}
