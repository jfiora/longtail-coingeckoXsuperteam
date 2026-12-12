import assert from 'node:assert/strict'
import test from 'node:test'

import { EMPTY } from './format.ts'
import {
  HIGH_RISK_WARNING,
  formatBuySellFlow,
  formatPoolAge,
  isSolanaAddress,
  parseMintFromScan,
  safetyGradeMeta,
  tokenCheckToScreenerRow,
} from './token-check.ts'

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263'
const JUP = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN'

test('parseMintFromScan handles raw base58, solana URIs, and DEX URLs', () => {
  assert.equal(parseMintFromScan(BONK), BONK)
  assert.equal(parseMintFromScan(`  ${BONK}  `), BONK)
  assert.equal(parseMintFromScan(`solana:${BONK}`), BONK)
  assert.equal(parseMintFromScan(`solana:${BONK}?amount=1&label=Bonk`), BONK)
  assert.equal(parseMintFromScan(`https://jup.ag/swap/SOL-${BONK}`), BONK)
  assert.equal(parseMintFromScan(`https://jup.ag/swap/So11111111111111111111111111111111111111112-${JUP}`), JUP)
  assert.equal(parseMintFromScan(`https://dexscreener.com/solana/${BONK}`), BONK)
  assert.equal(parseMintFromScan(`https://birdeye.so/token/${BONK}?chain=solana`), BONK)
  assert.equal(parseMintFromScan(`https://pump.fun/coin/${JUP}`), JUP)
  assert.equal(parseMintFromScan(`https://solscan.io/token/${BONK}`), BONK)
  assert.equal(parseMintFromScan('not-a-mint'), null)
  assert.equal(parseMintFromScan(''), null)
})

test('isSolanaAddress rejects invalid characters and lengths', () => {
  assert.equal(isSolanaAddress(BONK), true)
  assert.equal(isSolanaAddress('0OIl11111111111111111111111111111111111111'), false)
  assert.equal(isSolanaAddress('short'), false)
})

test('safetyGradeMeta exposes explicit Grade F warning and never fabricates empty values', () => {
  assert.equal(safetyGradeMeta('A').tone, 'success')
  assert.equal(safetyGradeMeta('A').warning, null)
  assert.equal(safetyGradeMeta('F').tone, 'danger')
  assert.equal(safetyGradeMeta('F').warning, HIGH_RISK_WARNING)
  assert.equal(formatPoolAge(null), EMPTY)
  assert.equal(formatPoolAge(0.5), '<1h')
  assert.equal(formatPoolAge(18), '18h')
  assert.equal(formatPoolAge(120), '5d')
  assert.equal(formatBuySellFlow(null, null), EMPTY)
  assert.equal(formatBuySellFlow(42, 19), '42B / 19S')
})

test('tokenCheckToScreenerRow preserves null metrics and Grade F risk', () => {
  const row = tokenCheckToScreenerRow({
    mint: BONK,
    assetId: BONK,
    coinId: null,
    found: true,
    symbol: 'GHOST',
    name: 'Ghost',
    image: null,
    priceUsd: null,
    priceChange24h: null,
    fdvUsd: null,
    marketCapUsd: null,
    volume24hUsd: null,
    liquidityUsd: null,
    poolAddress: null,
    poolPair: null,
    poolCreatedAt: null,
    poolAgeHours: null,
    buys24h: null,
    sells24h: null,
    buyers24h: null,
    sellers24h: null,
    holderCount: null,
    top10HolderPct: null,
    gtScore: null,
    mintAuthorityActive: null,
    freezeAuthorityActive: null,
    isHoneypot: null,
    grade: 'F',
    safetyScore: 5,
    highRisk: true,
    reasons: ['No active Solana DEX pool found on CoinGecko.'],
    fetchedAt: '2026-12-10T12:00:00Z',
    source: 'coingecko-onchain',
  })
  assert.equal(row.id, BONK)
  assert.equal(row.source, 'unavailable')
  assert.equal(row.price, null)
  assert.equal(row.risk, HIGH_RISK_WARNING)
  assert.equal(row.solanaMint, BONK)
})
