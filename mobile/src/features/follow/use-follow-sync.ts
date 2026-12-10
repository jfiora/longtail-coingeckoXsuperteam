import { getBase58Decoder } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import * as Notifications from 'expo-notifications'
import { useCallback, useState } from 'react'

import { formatError } from '@/features/wallet/util/format-error'
import { AUTH_TTL_SEC, nowMs, randomNonce } from '@/lib/call'
import { SOCIAL_BASE_URL } from '@/lib/config'
import { isExpoPushToken, pushPayload, submitPush, type PushOp } from '@/lib/push'
import { canonical } from '@/lib/verify'
import { DEVICE_FOLLOWS, saveFollowed } from './data-access/follow-store'

// Track push token registrations per wallet for the current app session so we don't re-prompt on every star tap.
const registeredTokens = new Set<string>()

/**
 * Shared follow + push sync hook (Phase C.5):
 * - Immediately updates MMKV local follows for instant UI response
 * - Syncs follow/unfollow with `social` whenever a wallet is connected
 * - Registers Expo push token when notification permission + EAS projectId are available
 */
export function useFollowSync() {
  const wallet = useMobileWallet()
  const account = wallet.account
  const address = account ? String(account.address) : DEVICE_FOLLOWS
  const [busyAsset, setBusyAsset] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pushStatus, setPushStatus] = useState<'idle' | 'synced' | 'local-only'>('idle')

  const signPushOp = useCallback(
    async (op: PushOp, asset: string, token: string) => {
      if (!account || !SOCIAL_BASE_URL) return
      const payload = pushPayload({
        op,
        nonce: randomNonce(),
        exp: Math.floor(nowMs() / 1000) + AUTH_TTL_SEC,
        asset,
        token,
      })
      const signedBytes = await wallet.signMessages(new TextEncoder().encode(canonical(payload)))
      if (!signedBytes) throw new Error('The wallet did not return a signature.')
      await submitPush(SOCIAL_BASE_URL, {
        address: String(account.address),
        signature: getBase58Decoder().decode(signedBytes),
        payload,
      })
    },
    [account, wallet],
  )

  const toggleFollow = useCallback(
    async (assetId: string, next: boolean, opts?: { registerPush?: boolean }) => {
      if (!assetId) return
      saveFollowed(address, assetId, next)
      void Haptics.selectionAsync()

      if (!account || !SOCIAL_BASE_URL) {
        setPushStatus('local-only')
        return
      }

      setBusyAsset(assetId)
      setError(null)
      try {
        // Optional remote push token registration when opting in and EAS projectId is configured.
        const walletAddr = String(account.address)
        const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim()
        if (opts?.registerPush && next && !registeredTokens.has(walletAddr)) {
          const perm = await Notifications.requestPermissionsAsync()
          if (perm.status === 'granted' && projectId) {
            try {
              const expo = await Notifications.getExpoPushTokenAsync({ projectId })
              if (isExpoPushToken(expo.data)) {
                await signPushOp('register', '', expo.data)
                registeredTokens.add(walletAddr)
              }
            } catch {
              // Device may not have FCM/EAS configured; still sync the follow below.
            }
          }
        }
        await signPushOp(next ? 'follow' : 'unfollow', assetId, '')
        setPushStatus('synced')
      } catch (err) {
        setError(formatError(err))
      } finally {
        setBusyAsset(null)
      }
    },
    [account, address, signPushOp],
  )

  return {
    address,
    busyAsset,
    error,
    pushStatus,
    toggleFollow,
  }
}
