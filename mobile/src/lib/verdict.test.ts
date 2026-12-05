import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { ScreenerRow } from './api-types.ts'
import { EMPTY } from './format.ts'
import { briefRows, buildVerdict, stanceCounts, stanceOf } from './verdict.ts'

const banned = /\b(buy|sell|bet|mirror|long|short|win|loss)\b/i

function row(over: Partial<ScreenerRow> = {}): ScreenerRow {
  return {
    id: 'x',
    ticker: 'X',
    name: 'Example',
    assetType: 'RWA',
    universe: 'rwa',
    kind: 'Stock',
    image: null,
    coinId: 'x',
    poolAddress: null,
    source: 'coingecko-onchain',
    price: 100,
    gapOrChangePct: null,
    gapPct: null,
    change24h: null,
    side: null,
    verdict: 'Wait',
    convictionLabel: 'Neutral / Wait',
    tapeScore: 0,
    convictionScore: 0,
    conviction: {
      score: 0,
      side: null,
      label: 'Neutral / Wait',
      tapeComponent: 0,
      contextComponent: 0,
      sentimentComponent: 0,
    },
    factors: { manipulation: 0, structure: 0, zone: 0, poi: 0, volume: 0 },
    entry: null,
    level: null,
    liquidityUsd: null,
    volume24h: null,
    marketCap: null,
    risk: '',
    ...over,
  }
}

test('stance follows side, and the headline names the liquidity or NYSE state', () => {
  assert.equal(stanceOf(row({ side: 'long' })), 'BULLISH')
  assert.equal(stanceOf(row({ side: 'short' })), 'BEARISH')
  assert.equal(stanceOf(row({ side: null })), 'WAIT')

  const bullish = buildVerdict(
    row({ side: 'long', verdict: 'Long', tapeScore: 72, gapPct: -1.5, liquidityUsd: 50_000, price: 182.4 }),
  )
  assert.equal(bullish.headline, 'BULLISH · Off-hours NYSE')
  assert.equal(bullish.watchNow, 'Tokenized price is off the NYSE close — monitor the gap into the next session')
  assert.ok(bullish.supports.some((line) => line.includes('Tape score 72/100')))
  assert.ok(bullish.supports.some((line) => line.includes('Gap vs NYSE close -1.50%')))
  assert.ok(bullish.supports.some((line) => line.includes('Pool reserve')))
})

test('a thin RWA pool with a missing tape never renders 0', () => {
  const verdict = buildVerdict(
    row({
      side: 'short',
      verdict: 'Short',
      source: 'unavailable',
      tapeScore: 0,
      convictionScore: 0,
      liquidityUsd: 0,
      price: null,
      gapPct: null,
    }),
  )
  const blob = JSON.stringify(verdict)
  assert.equal(verdict.headline, 'BEARISH · Thin pool · No tape')
  assert.equal(verdict.watchNow, 'Thin weekend pool — wait for Monday NYSE open')
  assert.match(blob, new RegExp(EMPTY))
  assert.equal(blob.includes('0/100'), false)
  assert.equal(blob.includes('$0'), false)
  assert.equal(blob.includes('Tape score 0'), false)
  assert.ok(verdict.contradicts.some((line) => line.startsWith(`Gap vs NYSE close ${EMPTY}`)))
  assert.ok(verdict.contradicts.some((line) => line.startsWith(`Pool reserve ${EMPTY}`)))
})

test('crypto cites the 24h change and volume, and does not call volume a pool reserve', () => {
  const verdict = buildVerdict(
    row({
      universe: 'solana',
      assetType: 'Solana',
      kind: 'Crypto',
      side: 'long',
      verdict: 'Long',
      source: 'coingecko-onchain',
      tapeScore: 80,
      price: 2.5,
      change24h: 3.25,
      gapPct: null,
      liquidityUsd: 4_000_000,
      volume24h: 4_000_000,
    }),
  )
  assert.equal(verdict.headline, 'BULLISH · On-chain')
  assert.equal(verdict.watchNow, 'Liquidity confirms the move — monitor the breakout zone')
  assert.ok(verdict.supports.some((line) => line.includes('24h change +3.25%')))
  assert.ok(verdict.supports.some((line) => line.includes('24h volume')))
  assert.equal(JSON.stringify(verdict).includes('Pool reserve'), false)
  assert.equal(JSON.stringify(verdict).includes('issuer'), false)
})

test('a spot proxy and a missing 24h change stay empty, and the watch line names the proxy', () => {
  const verdict = buildVerdict(
    row({
      universe: 'majors',
      assetType: 'Major',
      kind: 'Crypto',
      side: null,
      verdict: 'Wait',
      source: 'coingecko-spot',
      tapeScore: 40,
      price: null,
      change24h: null,
      volume24h: null,
      liquidityUsd: null,
    }),
  )
  assert.equal(verdict.headline, 'WAIT · Spot proxy')
  assert.equal(verdict.watchNow, 'No Solana pool — monitor the CoinGecko spot print as a proxy')
  assert.ok(verdict.contradicts.some((line) => line.includes(`24h change ${EMPTY}`)))
  assert.ok(verdict.contradicts.some((line) => line.includes(`24h volume ${EMPTY}`)))
  assert.ok(verdict.contradicts.some((line) => line.includes('proxy')))
})

test('a gap that opposes the stance is a contradict, and a $10,000 reserve is not thin', () => {
  const opposes = buildVerdict(row({ side: 'long', verdict: 'Long', tapeScore: 70, gapPct: 1.2, liquidityUsd: 10_000 }))
  assert.ok(opposes.contradicts.some((line) => line.includes('Gap vs NYSE close +1.20%')))
  assert.equal(opposes.context.includes('Thin pool'), false)
  assert.ok(opposes.supports.some((line) => line.includes('Pool reserve')))

  const thin = buildVerdict(row({ side: 'long', verdict: 'Long', tapeScore: 70, gapPct: -2, liquidityUsd: 9_999 }))
  assert.equal(thin.headline, 'BULLISH · Thin pool · Off-hours NYSE')
  assert.equal(thin.watchNow, 'Thin weekend pool — wait for Monday NYSE open')
})

test('the same row always returns the same verdict, with no trading copy', () => {
  const sample = row({ side: 'short', verdict: 'Short', tapeScore: 64, gapPct: 2.8, liquidityUsd: 80_000, price: 410 })
  assert.deepEqual(buildVerdict(sample), buildVerdict(sample))
  const blob = JSON.stringify(buildVerdict(sample))
  assert.equal(banned.test(blob), false)
})

test('brief cards come from the summary slots, deduped and filtered', () => {
  const rwa = row({ id: 'nvda', universe: 'rwa' })
  const sol = row({ id: 'jup', universe: 'solana', assetType: 'Solana', kind: 'Crypto' })
  const summary = { topSetup: rwa, largestRwaDislocation: rwa, topSolanaMover: sol }
  assert.deepEqual(
    briefRows(summary, 'all').map((item) => item.id),
    ['nvda', 'jup'],
  )
  assert.deepEqual(
    briefRows(summary, 'solana').map((item) => item.id),
    ['jup'],
  )
  assert.deepEqual(briefRows({ topSetup: null, largestRwaDislocation: null, topSolanaMover: null }, 'all'), [])
})

test('stance counts use the readable labels', () => {
  assert.deepEqual(
    stanceCounts([row({ side: 'long' }), row({ side: 'short' }), row({ side: null }), row({ side: null })]),
    { BULLISH: 1, BEARISH: 1, WAIT: 2 },
  )
})
