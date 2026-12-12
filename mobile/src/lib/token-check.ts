// Pure helpers for C.2: Solana QR / URL mint parsing, SafetyGrade formatting, and long-tail row mapping.

import type { SafetyGrade, ScreenerRow, TokenCheckResponse } from './api-types.ts'
import { EMPTY } from './format.ts'

const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
const BASE58_CAPTURE_RE = /[1-9A-HJ-NP-Za-km-z]{32,44}/g
const WRAPPED_SOL = 'So11111111111111111111111111111111111111112'

export const HIGH_RISK_WARNING = 'High-risk pool — your sealed record will show it.'

export function isSolanaAddress(raw: string | null | undefined): boolean {
  if (!raw) return false
  return BASE58_RE.test(raw.trim())
}

/**
 * Extracts a Solana SPL mint address from:
 * - raw base58 address
 * - `solana:<mint>` URI
 * - Jupiter, DexScreener, Birdeye, Pump.fun, Solscan, or Solana Explorer URLs
 */
export function parseMintFromScan(raw: string | null | undefined): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (BASE58_RE.test(trimmed)) return trimmed

  // solana:<address>?...
  if (trimmed.toLowerCase().startsWith('solana:')) {
    const body = trimmed.slice('solana:'.length).split(/[?#]/)[0]?.trim() ?? ''
    if (BASE58_RE.test(body)) return body
  }

  // Try URL parsing for Jupiter / DexScreener / Birdeye / Pump.fun / Solscan / Explorer
  try {
    const url = new URL(trimmed)
    // Check known query params first (e.g., ?outputMint=... or ?mint=...)
    for (const key of ['outputMint', 'mint', 'token', 'address', 'inputMint']) {
      const val = url.searchParams.get(key)?.trim()
      if (val && BASE58_RE.test(val)) return val
    }

    // Jupiter swap pair: /swap/SOL-<mint> or /swap/<mintA>-<mintB>
    const segments = url.pathname.split('/').filter(Boolean)
    for (let i = segments.length - 1; i >= 0; i -= 1) {
      const seg = segments[i]
      if (BASE58_RE.test(seg)) return seg
      if (seg.includes('-')) {
        const parts = seg.split('-').filter((p) => BASE58_RE.test(p))
        const nonSol = parts.find((p) => p !== WRAPPED_SOL)
        if (nonSol) return nonSol
        if (parts.length > 0) return parts[parts.length - 1]
      }
    }
  } catch {
    // Not a full URL; fall through to token scan
  }

  // Fallback: extract any base58 address embedded in freeform QR text
  const matches = trimmed.match(BASE58_CAPTURE_RE)
  if (!matches || matches.length === 0) return null
  return matches.find((m) => m !== WRAPPED_SOL) ?? matches[0]
}

export type GradePresentation = {
  grade: SafetyGrade
  label: string
  tone: 'success' | 'warning' | 'danger'
  warning: string | null
}

export function safetyGradeMeta(grade: SafetyGrade): GradePresentation {
  switch (grade) {
    case 'A':
      return { grade: 'A', label: 'Strong Liquidity', tone: 'success', warning: null }
    case 'B':
      return { grade: 'B', label: 'Healthy Pool', tone: 'success', warning: null }
    case 'C':
      return { grade: 'C', label: 'Caution', tone: 'warning', warning: null }
    case 'D':
      return { grade: 'D', label: 'Elevated Risk', tone: 'warning', warning: null }
    case 'F':
    default:
      return { grade: 'F', label: 'High Risk', tone: 'danger', warning: HIGH_RISK_WARNING }
  }
}

export function formatPoolAge(hours: number | null | undefined): string {
  if (typeof hours !== 'number' || !Number.isFinite(hours) || hours < 0) return EMPTY
  if (hours < 1) return '<1h'
  if (hours < 48) return `${Math.round(hours)}h`
  return `${Math.round(hours / 24)}d`
}

export function formatBuySellFlow(buys: number | null | undefined, sells: number | null | undefined): string {
  const hasB = typeof buys === 'number' && Number.isFinite(buys) && buys >= 0
  const hasS = typeof sells === 'number' && Number.isFinite(sells) && sells >= 0
  if (!hasB && !hasS) return EMPTY
  return `${hasB ? Math.round(buys) : EMPTY}B / ${hasS ? Math.round(sells) : EMPTY}S`
}

/** Converts an onchain TokenCheck into a ScreenerRow so any SPL mint opens cleanly in Evidence & Seal. */
export function tokenCheckToScreenerRow(check: TokenCheckResponse): ScreenerRow {
  const ticker = (check.symbol || check.mint.slice(0, 6)).toUpperCase()
  const name = check.name || `Solana SPL (${check.mint.slice(0, 4)}…${check.mint.slice(-4)})`
  return {
    id: check.assetId || check.mint,
    ticker,
    name,
    assetType: 'Solana',
    universe: 'solana',
    kind: 'Crypto',
    image: check.image,
    coinId: check.coinId,
    poolAddress: check.poolAddress,
    solanaMint: check.mint,
    source: check.poolAddress ? 'coingecko-onchain' : 'unavailable',
    price: check.priceUsd,
    gapOrChangePct: check.priceChange24h,
    gapPct: null,
    change24h: check.priceChange24h,
    side: null,
    lean: 'neutral',
    verdict: 'Wait',
    convictionLabel: `Grade ${check.grade}`,
    tapeScore: 0,
    convictionScore: 0,
    conviction: {
      score: 0,
      side: null,
      label: `Safety ${check.grade}`,
      tapeComponent: 0,
      contextComponent: 0,
      sentimentComponent: 0,
    },
    factors: { manipulation: 0, structure: 0, zone: 0, poi: 0, volume: 0 },
    entry: null,
    level: null,
    atr: null,
    liquidityUsd: check.liquidityUsd,
    volume24h: check.volume24hUsd,
    marketCap: check.marketCapUsd ?? check.fdvUsd,
    risk: check.highRisk ? HIGH_RISK_WARNING : (check.reasons[0] ?? ''),
  }
}
