import assert from 'node:assert/strict'
import { test } from 'node:test'

import { SocialError } from './call.ts'
import { isExpoPushToken, pushPayload, submitPush } from './push.ts'
import { canonical } from './verify.ts'

test('the push payload matches the Rust vector', () => {
  const payload = pushPayload({
    op: 'register',
    nonce: '0123456789abcdef0123456789abcdef',
    exp: 1764950700,
    asset: '',
    token: 'ExponentPushToken[abcdefgh]',
  })
  assert.equal(
    canonical(payload),
    '{"asset":"","exp":1764950700,"nonce":"0123456789abcdef0123456789abcdef","op":"register","token":"ExponentPushToken[abcdefgh]","v":1}',
  )
})

test('only an Expo push token is accepted', () => {
  assert.equal(isExpoPushToken('ExponentPushToken[abcdefgh]'), true)
  assert.equal(isExpoPushToken('ExpoPushToken[abc_def-1]'), true)
  assert.equal(isExpoPushToken('ExponentPushToken[short]'), false)
  assert.equal(isExpoPushToken('not-a-token'), false)
  assert.equal(isExpoPushToken(''), false)
})

test('a rejected push keeps the server message', async () => {
  const fetchImpl = (async () =>
    new Response(JSON.stringify({ message: 'That nonce was already used.' }), { status: 409 })) as typeof fetch
  await assert.rejects(
    () => submitPush('http://social.test', { ok: true }, fetchImpl),
    (error: unknown) => {
      assert.ok(error instanceof SocialError)
      assert.equal(error.status, 409)
      assert.equal(error.message, 'That nonce was already used.')
      return true
    },
  )
})
