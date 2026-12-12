// External "Trade on Jupiter" link. The app stays paper and devnet: this only opens jup.ag, where any trade is
// real, on mainnet, and outside the app.

export const SOL_MINT = 'So11111111111111111111111111111111111111112'
export const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'

const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/

/** The asset's Solana mint, or null when it has none (e.g. native BTC) or the value is not a base58 address. */
export function tradableMint(mint: string | null | undefined): string | null {
  const trimmed = mint?.trim() ?? ''
  return BASE58_RE.test(trimmed) ? trimmed : null
}

/**
 * Canonical Jupiter swap link: `https://jup.ag/swap?sell=<input mint>&buy=<output mint>`.
 * Sells SOL for the asset; for SOL itself it sells USDC instead. Null when the asset has no Solana mint.
 */
export function jupiterSwapUrl(mint: string | null | undefined): string | null {
  const buy = tradableMint(mint)
  if (!buy) return null
  const sell = buy === SOL_MINT ? USDC_MINT : SOL_MINT
  return `https://jup.ag/swap?sell=${sell}&buy=${buy}`
}
