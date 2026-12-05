// Signed body for POST /push-token. Same canonical JSON as api-rs. No native modules.

import { apiUrl } from './config.ts'
import { SocialError } from './call.ts'
import type { Json } from './verify.ts'

export type PushOp = 'register' | 'follow' | 'unfollow'

export function pushPayload(input: {
  op: PushOp
  nonce: string
  exp: number
  asset: string
  token: string
}): Json {
  return {
    asset: input.asset,
    exp: input.exp,
    nonce: input.nonce,
    op: input.op,
    token: input.token,
    v: 1,
  }
}

/** Expo's token shape. Anything else is refused before it is signed. */
export function isExpoPushToken(token: string): boolean {
  const rest = token.startsWith('ExponentPushToken[')
    ? token.slice('ExponentPushToken['.length)
    : token.startsWith('ExpoPushToken[')
      ? token.slice('ExpoPushToken['.length)
      : null
  if (rest == null || !rest.endsWith(']')) return false
  const inner = rest.slice(0, -1)
  return inner.length >= 8 && inner.length <= 120 && /^[A-Za-z0-9_-]+$/.test(inner)
}

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

function messageFrom(body: unknown, status: number): string {
  if (body && typeof body === 'object' && 'message' in body && typeof body.message === 'string' && body.message) {
    return body.message
  }
  return `The call service answered ${status}.`
}

export async function submitPush(base: string, request: unknown, fetchImpl: FetchLike = fetch): Promise<void> {
  const response = await fetchImpl(apiUrl(base, '/push-token'), {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify(request),
  })
  if (response.ok) return
  const body = await response.json().catch(() => null)
  throw new SocialError(messageFrom(body, response.status), response.status)
}
