import assert from 'node:assert/strict'
import { test } from 'node:test'

import { isPrivateHost, releaseBaseUrl } from './release-urls.mjs'

test('a release build keeps a public https origin and drops loopback', () => {
  assert.equal(releaseBaseUrl('https://web.example.org/api/', true), 'https://web.example.org/api')
  assert.equal(releaseBaseUrl('http://10.0.2.2:8787', true), null)
  assert.equal(releaseBaseUrl('http://127.0.0.1:8790', true), null)
  assert.equal(releaseBaseUrl('https://localhost/social', true), null)
  assert.equal(releaseBaseUrl('https://192.168.1.8:8790', true), null)
  assert.equal(releaseBaseUrl('http://10.0.2.2:8787', false), 'http://10.0.2.2:8787')
  assert.equal(isPrivateHost('10.0.2.2'), true)
  assert.equal(isPrivateHost('web.example.org'), false)
})
