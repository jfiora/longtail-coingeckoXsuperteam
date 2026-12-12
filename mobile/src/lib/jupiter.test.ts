import assert from 'node:assert/strict'
import test from 'node:test'

import { SOL_MINT, USDC_MINT, jupiterSwapUrl, tradableMint } from './jupiter.ts'

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263'

test('jupiterSwapUrl sells SOL for an SPL token, with the mint as buy', () => {
  assert.equal(jupiterSwapUrl(BONK), `https://jup.ag/swap?sell=${SOL_MINT}&buy=${BONK}`)
  assert.equal(jupiterSwapUrl(`  ${BONK} `), `https://jup.ag/swap?sell=${SOL_MINT}&buy=${BONK}`)
})

test('jupiterSwapUrl sells USDC when the asset is SOL itself', () => {
  assert.equal(jupiterSwapUrl(SOL_MINT), `https://jup.ag/swap?sell=${USDC_MINT}&buy=${SOL_MINT}`)
})

test('jupiterSwapUrl sells SOL when the asset is USDC', () => {
  assert.equal(jupiterSwapUrl(USDC_MINT), `https://jup.ag/swap?sell=${SOL_MINT}&buy=${USDC_MINT}`)
})

test('no link without a Solana mint (e.g. native BTC) or with a malformed one', () => {
  for (const mint of [null, undefined, '', '   ', 'bitcoin', '0OIl0OIl0OIl0OIl0OIl0OIl0OIl0OIl', `${BONK}&buy=x`]) {
    assert.equal(jupiterSwapUrl(mint), null, String(mint))
    assert.equal(tradableMint(mint), null, String(mint))
  }
})
