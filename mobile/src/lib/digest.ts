// What the Feed lists. Every row comes from the screener or from GET /news.
// A missing coin id is skipped. Headlines are capped so one open does not request the whole catalog.

import type { ScreenerRow, Universe } from './api-types.ts'
import { filterRows } from './screener.ts'
import { stanceOf, type Stance } from './verdict.ts'

export type FeedStance = 'all' | Stance

/** Universe, then stance. `all` on either axis leaves that axis untouched. */
export function applyFeedFilters(rows: ScreenerRow[], universe: Universe, stance: FeedStance): ScreenerRow[] {
  const scoped = filterRows(rows, universe)
  if (stance === 'all') return scoped
  return scoped.filter((row) => stanceOf(row) === stance)
}

const COIN_ID = /^[a-z0-9-]{1,80}$/

export function opportunityRows(rows: ScreenerRow[]): ScreenerRow[] {
  return rows
    .filter((row) => row.source !== 'unavailable' && stanceOf(row) !== 'WAIT')
    .sort((a, b) => b.convictionScore - a.convictionScore)
}

/** Strongest sentiment weight first. Rows without a tape are left out. */
export function sentimentRows(rows: ScreenerRow[], limit = 6): ScreenerRow[] {
  return rows
    .filter((row) => row.source !== 'unavailable')
    .sort((a, b) => b.conviction.sentimentComponent - a.conviction.sentimentComponent)
    .slice(0, limit)
}

export type NewsTarget = { coinId: string; ticker: string }

/** Unique valid coin ids, in the order given, up to `limit`. */
export function newsTargets(rows: ScreenerRow[], limit = 8): NewsTarget[] {
  const seen = new Set<string>()
  const out: NewsTarget[] = []
  for (const row of rows) {
    const coinId = row.coinId ?? ''
    if (!COIN_ID.test(coinId) || seen.has(coinId)) continue
    seen.add(coinId)
    out.push({ coinId, ticker: row.ticker })
    if (out.length >= limit) break
  }
  return out
}

/** Headline mood from GET /news. Shown only when that response counted headlines. */
export function moodLabel(verdict: string): string {
  if (verdict === 'fomo') return 'Upbeat'
  if (verdict === 'fud') return 'Downbeat'
  return 'Mixed'
}
