import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'

import { SOCIAL_BASE_URL, apiUrl } from '@/lib/config'

export type SeekerStatus = {
  address: string
  verified: boolean
  verifiedAt: string | null
}

type SiwsIssued = {
  chainId: string
  domain: string
  expirationTime: string
  issuedAt: string
  nonce: string
  statement: string
  uri: string
  version: string
}

async function fetchSeekerStatus(base: string, address: string): Promise<SeekerStatus> {
  const res = await fetch(apiUrl(base, `/seeker/status?address=${encodeURIComponent(address)}`), {
    headers: { accept: 'application/json' },
  })
  const body = (await res.json().catch(() => null)) as SeekerStatus | { message?: string } | null
  if (!res.ok || !body || typeof (body as SeekerStatus).verified !== 'boolean') {
    throw new Error((body as { message?: string } | null)?.message || `Seeker status answered ${res.status}.`)
  }
  return body as SeekerStatus
}

/** Reads server-verified Seeker Genesis Token status for a wallet address. */
export function useSeekerStatus(address: string | null | undefined) {
  const clean = address?.trim() ?? ''
  return useQuery({
    queryKey: ['seeker-status', SOCIAL_BASE_URL, clean],
    enabled: Boolean(SOCIAL_BASE_URL) && clean.length >= 32 && clean.length <= 44,
    staleTime: 10 * 60_000,
    retry: false,
    queryFn: () => fetchSeekerStatus(SOCIAL_BASE_URL as string, clean),
  })
}

/**
 * Performs the two-step server-side Seeker Genesis Token verification:
 * 1. Requests a single-use SIWS challenge (`POST /seeker/nonce`)
 * 2. Signs in via MWA `signIn({ ...issued, address })`
 * 3. Submits `{ address, nonce, signature, signedMessage }` to `POST /seeker/verify`
 */
export function useVerifySeeker() {
  const wallet = useMobileWallet()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      if (!SOCIAL_BASE_URL) throw new Error('Social service is not configured.')
      if (!wallet.account) throw new Error('Connect a Solana Mobile wallet first.')
      const address = String(wallet.account.address)

      const nonceRes = await fetch(apiUrl(SOCIAL_BASE_URL, '/seeker/nonce'), {
        method: 'POST',
        headers: { accept: 'application/json' },
      })
      const issued = (await nonceRes.json().catch(() => null)) as (SiwsIssued & { message?: string }) | null
      if (!nonceRes.ok || !issued?.nonce) {
        throw new Error(issued?.message || 'Could not start Seeker verification.')
      }

      const output = await wallet.signIn({ ...issued, address })

      const verifyRes = await fetch(apiUrl(SOCIAL_BASE_URL, '/seeker/verify'), {
        method: 'POST',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: JSON.stringify({
          address,
          nonce: issued.nonce,
          signature: Array.from(output.signature),
          signedMessage: Array.from(output.signedMessage),
        }),
      })
      const result = (await verifyRes.json().catch(() => null)) as {
        verified?: boolean
        verifiedAt?: string | null
        message?: string
      } | null
      if (!verifyRes.ok || result == null || typeof result.verified !== 'boolean') {
        throw new Error(result?.message || `Verification failed (${verifyRes.status}).`)
      }
      await queryClient.invalidateQueries({ queryKey: ['seeker-status', SOCIAL_BASE_URL, address] })
      return result
    },
  })
}
