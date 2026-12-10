import { address as toSolanaAddress, createSolanaRpc } from '@solana/kit'
import { getPrimarySkrDomain } from '@solana-mobile/skr-domain'
import { useQueries, useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

// .skr domains live on Solana mainnet even when the app targets devnet for transactions.
// Strictly read-only metadata lookup; never signs or submits transactions on mainnet.
const SKR_MAINNET_RPC = process.env.EXPO_PUBLIC_SKR_MAINNET_RPC?.trim() || 'https://api.mainnet-beta.solana.com'
const REVERSE_STALE_MS = 60 * 60 * 1000

const mainnetRpc = createSolanaRpc(SKR_MAINNET_RPC)

async function resolvePrimarySkr(walletAddress: string): Promise<string | null> {
  try {
    const primary = await getPrimarySkrDomain(mainnetRpc, toSolanaAddress(walletAddress))
    return primary ?? null
  } catch {
    // Public RPC rate limits or network failures gracefully fall back to truncated address.
    return null
  }
}

/** Reverse-resolves a wallet address to its primary `.skr` domain (cached 1h). */
export function useSkrDomain(walletAddress: string | null | undefined) {
  const clean = walletAddress?.trim() ?? ''
  return useQuery({
    queryKey: ['skr-domain', clean],
    enabled: clean.length >= 32 && clean.length <= 44,
    staleTime: REVERSE_STALE_MS,
    retry: false,
    queryFn: () => resolvePrimarySkr(clean),
  })
}

/** Batch reverse-resolves visible leaderboard addresses to their primary `.skr` names. */
export function useSkrDomains(addresses: string[]) {
  const unique = useMemo(
    () => [...new Set(addresses.filter((a) => a.length >= 32 && a.length <= 44))].slice(0, 12),
    [addresses],
  )
  const queries = useQueries({
    queries: unique.map((addr) => ({
      queryKey: ['skr-domain', addr],
      staleTime: REVERSE_STALE_MS,
      retry: false,
      queryFn: () => resolvePrimarySkr(addr),
    })),
  })

  return useMemo(() => {
    const map = new Map<string, string>()
    unique.forEach((addr, idx) => {
      const name = queries[idx]?.data
      if (name) map.set(addr, name)
    })
    return map
  }, [queries, unique])
}
