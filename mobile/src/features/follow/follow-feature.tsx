import { getBase58Decoder } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Notifications from 'expo-notifications'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { formatError } from '@/features/wallet/util/format-error'
import { AUTH_TTL_SEC, nowMs, randomNonce } from '@/lib/call'
import { SOCIAL_BASE_URL } from '@/lib/config'
import { isExpoPushToken, pushPayload, submitPush, type PushOp } from '@/lib/push'
import { canonical } from '@/lib/verify'
import { fonts, theme } from '@/theme/theme'
import { DEVICE_FOLLOWS, readFollowed, saveFollowed } from './data-access/follow-store'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

export function FollowFeature({ assetId }: { assetId: string }) {
  const wallet = useMobileWallet()
  const account = wallet.account
  const address = account ? String(account.address) : DEVICE_FOLLOWS
  const scope = `${address}:${assetId}`
  const stored = readFollowed(address, assetId)
  const [override, setOverride] = useState<{ scope: string; on: boolean } | null>(null)
  const following = override?.scope === scope ? override.on : stored
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function sign(op: PushOp, asset: string, token: string) {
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
  }

  async function toggle() {
    if (busy || !assetId) return
    const next = !following
    saveFollowed(address, assetId, next)
    setOverride({ scope, on: next })
    if (!account || !SOCIAL_BASE_URL) return
    setBusy(true)
    setError(null)
    try {
      const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim()
      if (!projectId) return
      const permission = await Notifications.requestPermissionsAsync()
      if (permission.status !== 'granted') return
      const expo = await Notifications.getExpoPushTokenAsync({ projectId })
      if (!isExpoPushToken(expo.data)) return
      await sign('register', '', expo.data)
      await sign(next ? 'follow' : 'unfollow', assetId, '')
    } catch (err) {
      setError(formatError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{following ? 'Following' : 'Follow'}</Text>
      <Text style={styles.body}>
        Puts this asset on Follows. An alert when it leaves WAIT also needs a connected wallet.
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={following ? 'Unfollow' : 'Follow'}
        disabled={busy}
        onPress={() => void toggle()}
        style={[styles.button, { backgroundColor: following ? theme.subtle : theme.crimson, opacity: busy ? 0.5 : 1 }]}
      >
        <Text style={[styles.buttonLabel, { color: following ? theme.ink : '#FFFFFF' }]}>
          {busy ? 'Saving…' : following ? 'Unfollow' : 'Follow'}
        </Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  )
}

const styles = {
  card: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
    padding: 16,
  },
  title: { color: theme.ink, fontFamily: fonts.sansBold, fontSize: 16 },
  body: { color: theme.slate, fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
  button: { alignItems: 'center' as const, borderRadius: 12, paddingVertical: 12 },
  buttonLabel: { fontFamily: fonts.sansSemi, fontSize: 15 },
  error: { color: theme.amber, fontFamily: fonts.sans, fontSize: 13 },
}
