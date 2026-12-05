// Feed, leaderboard, and the evidence card. A hit rate is shown only together with N.
// An unresolved call has no card. Nothing here invents a price.

import { apiUrl } from './config.ts'
import { SocialError, readStoredCall, resultLabel, shownPrice, sideLabel, type StoredCall } from './call.ts'
import { EMPTY } from './format.ts'

export type Score = { n: number; hitRate: number | null }

export type Auditor = Score & { address: string }

export type Board = { engine: Score; auditors: Auditor[] }

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

/** Lines printed on the share card. Null until the call has a result. */
export function evidenceLines(call: StoredCall): string[] | null {
  if (!call.result) return null
  return [
    call.asset,
    sideLabel(call.side),
    resultLabel(call.result),
    `Sealed ${shownPrice(call.price)}`,
    `CoinGecko ${shownPrice(call.resolvePrice)}`,
    'Data by Coingecko API',
    'Not financial advice. Market data for informational verification only.',
  ]
}

/** Percent only when both the rate and a positive N are real. */
export function formatHit(hitRate: number | null | undefined, n: number | null | undefined): string {
  if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0) return EMPTY
  if (typeof hitRate !== 'number' || !Number.isFinite(hitRate) || hitRate < 0 || hitRate > 1) return EMPTY
  return `${Math.round(hitRate * 100)}% · N=${n}`
}

function messageFrom(body: unknown, status: number): string {
  if (body && typeof body === 'object' && 'message' in body && typeof body.message === 'string' && body.message) {
    return body.message
  }
  return `The call service answered ${status}.`
}

async function readJson(base: string, path: string, fetchImpl: FetchLike): Promise<unknown> {
  const response = await fetchImpl(apiUrl(base, path), { headers: { accept: 'application/json' } })
  const body = await response.json().catch(() => null)
  if (!response.ok) throw new SocialError(messageFrom(body, response.status), response.status)
  return body
}

export function readFeed(body: unknown): StoredCall[] {
  if (!body || typeof body !== 'object' || !('calls' in body) || !Array.isArray((body as { calls: unknown }).calls)) {
    throw new Error('The feed could not be read.')
  }
  return (body as { calls: unknown[] }).calls
    .map((row) => readStoredCall(row))
    .filter((call) => call.result != null)
}

function readScore(value: unknown): Score {
  if (!value || typeof value !== 'object') return { n: 0, hitRate: null }
  const record = value as { n?: unknown; hitRate?: unknown }
  const n = typeof record.n === 'number' && Number.isFinite(record.n) && record.n > 0 ? record.n : 0
  const hitRate =
    n > 0 && typeof record.hitRate === 'number' && Number.isFinite(record.hitRate) ? record.hitRate : null
  return { n, hitRate }
}

export function readBoard(body: unknown): Board {
  if (!body || typeof body !== 'object') throw new Error('The leaderboard could not be read.')
  const record = body as { engine?: unknown; auditors?: unknown }
  const auditors = Array.isArray(record.auditors)
    ? record.auditors.flatMap((row) => {
        if (!row || typeof row !== 'object') return []
        const address = (row as { address?: unknown }).address
        if (typeof address !== 'string' || address === '') return []
        const score = readScore(row)
        if (score.n <= 0) return []
        return [{ address, ...score }]
      })
    : []
  return { engine: readScore(record.engine), auditors }
}

export async function fetchFeed(base: string, fetchImpl: FetchLike = fetch): Promise<StoredCall[]> {
  return readFeed(await readJson(base, '/feed', fetchImpl))
}

export async function fetchBoard(base: string, fetchImpl: FetchLike = fetch): Promise<Board> {
  return readBoard(await readJson(base, '/leaderboard', fetchImpl))
}
