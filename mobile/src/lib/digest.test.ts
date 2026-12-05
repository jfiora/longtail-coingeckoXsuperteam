import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { ScreenerRow } from './api-types.ts'
import { applyFeedFilters, moodLabel, newsTargets, opportunityRows, sentimentRows } from './digest.ts'

function row(over: Partial<ScreenerRow> = {}): ScreenerRow {
  return {
    id: 'x',
    ticker: 'X',
    name: 'Example',
    assetType: 'Major',
    universe: 'majors',
    kind: 'Crypto',
    image: null,
    coinId: 'bitcoin',
    poolAddress: null,
    source: 'coingecko-onchain',
    price: 100,
    gapOrChangePct: null,
    gapPct: null,
    change24h: 1,
    side: 'long',
    verdict: 'Long',
    convictionLabel: 'Bullish',
    tapeScore: 60,
    convictionScore: 60,
    conviction: {
      score: 60,
      side: 'long',
      label: 'Bullish',
      tapeComponent: 40,
      contextComponent: 10,
      sentimentComponent: 10,
    },
    factors: { manipulation: 0, structure: 0, zone: 0, poi: 0, volume: 0 },
    entry: null,
    level: null,
    liquidityUsd: null,
    volume24h: 1,
    marketCap: null,
    risk: '',
    ...over,
  }
}

test('opportunity rows are the live bullish and bearish reads, strongest first', () => {
  const rows = [
    row({ id: 'wait', side: null, verdict: 'Wait', convictionScore: 90 }),
    row({ id: 'thin', source: 'unavailable', convictionScore: 99 }),
    row({ id: 'soft', ticker: 'SOFT', convictionScore: 40 }),
    row({ id: 'strong', ticker: 'STRONG', side: 'short', verdict: 'Short', convictionScore: 80 }),
  ]
  assert.deepEqual(
    opportunityRows(rows).map((item) => item.id),
    ['strong', 'soft'],
  )
})

test('sentiment rows skip a missing tape and keep the highest weight', () => {
  const rows = [
    row({ id: 'none', source: 'unavailable', conviction: { ...row().conviction, sentimentComponent: 99 } }),
    row({ id: 'low', conviction: { ...row().conviction, sentimentComponent: 4 } }),
    row({ id: 'high', conviction: { ...row().conviction, sentimentComponent: 22 } }),
  ]
  assert.deepEqual(
    sentimentRows(rows, 1).map((item) => item.id),
    ['high'],
  )
})

test('news targets keep the first valid coin id and stop at the cap', () => {
  const targets = newsTargets(
    [
      row({ id: 'a', ticker: 'BTC', coinId: 'bitcoin' }),
      row({ id: 'dup', ticker: 'BTC2', coinId: 'bitcoin' }),
      row({ id: 'bad', ticker: 'BAD', coinId: 'Not A Coin' }),
      row({ id: 'empty', ticker: 'EMPTY', coinId: null }),
      row({ id: 'eth', ticker: 'ETH', coinId: 'ethereum' }),
    ],
    1,
  )
  assert.deepEqual(targets, [{ coinId: 'bitcoin', ticker: 'BTC' }])
})

test('feed filters keep the universe and the stance together', () => {
  const rows = [
    row({ id: 'rwa-bull', universe: 'rwa', assetType: 'RWA', kind: 'Stock', side: 'long' }),
    row({ id: 'rwa-wait', universe: 'rwa', assetType: 'RWA', kind: 'Stock', side: null, verdict: 'Wait' }),
    row({ id: 'sol-bull', universe: 'solana', assetType: 'Solana', side: 'long' }),
  ]
  assert.deepEqual(
    applyFeedFilters(rows, 'rwa', 'BULLISH').map((item) => item.id),
    ['rwa-bull'],
  )
  assert.deepEqual(
    applyFeedFilters(rows, 'all', 'all').map((item) => item.id),
    ['rwa-bull', 'rwa-wait', 'sol-bull'],
  )
})

test('headline mood words stay away from a price', () => {
  assert.equal(moodLabel('fomo'), 'Upbeat')
  assert.equal(moodLabel('fud'), 'Downbeat')
  assert.equal(moodLabel('neutral'), 'Mixed')
  assert.equal(moodLabel('other'), 'Mixed')
})
