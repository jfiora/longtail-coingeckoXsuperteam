import assert from 'node:assert/strict'
import { test } from 'node:test'

import { pickDeck } from './deck.ts'

const rows = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]

test('followed assets keep follow order and skip ids that are not on the screener', () => {
  const deck = pickDeck(rows, ['c', 'missing', 'a', 'c'], [{ id: 'b' }])
  assert.deepEqual(
    deck.cards.map((row) => row.id),
    ['c', 'a'],
  )
  assert.equal(deck.fromFollows, true)
})

test('with nothing followed, the brief fills the deck', () => {
  const deck = pickDeck(rows, [], [{ id: 'b' }])
  assert.deepEqual(deck.cards, [{ id: 'b' }])
  assert.equal(deck.fromFollows, false)
})

test('an empty brief and no follows is an empty deck', () => {
  assert.deepEqual(pickDeck(rows, [], []), { cards: [], fromFollows: false })
})
