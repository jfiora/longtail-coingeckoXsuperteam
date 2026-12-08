import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { getBase58Decoder } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import * as Notifications from 'expo-notifications'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { DaylightCard } from '@/features/design/ui/macro-brand-lockup'
import { formatError } from '@/features/wallet/util/format-error'
import { AUTH_TTL_SEC, nowMs, randomNonce } from '@/lib/call'
import { SOCIAL_BASE_URL } from '@/lib/config'
import { isExpoPushToken, pushPayload, submitPush, type PushOp } from '@/lib/push'
import { canonical } from '@/lib/verify'
import { brand, colors, fonts, radii } from '@/theme/theme'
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
    void Haptics.selectionAsync()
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
    <DaylightCard style={styles.card}>
      <View style={styles.row}>
        <View style={styles.textCol}>
          <Text style={styles.title}>{following ? 'Pinned to Brief' : 'Pin to Brief'}</Text>
          <Text style={styles.body}>
            Adds this asset to your Brief swipe deck. Alerts when it leaves WAIT require a connected wallet.
          </Text>
        </View>
        <Pressable
          accessibilityLabel={following ? 'Unpin from Brief' : 'Pin to Brief'}
          accessibilityRole="button"
          disabled={busy}
          onPress={() => void toggle()}
          style={({ pressed }) => [
            styles.button,
            following ? styles.buttonOn : styles.buttonOff,
            busy ? styles.busy : null,
            pressed ? styles.pressed : null,
          ]}
        >
          <MaterialIcons
            color={following ? '#FFFFFF' : brand.ember}
            name={following ? 'star' : 'star-border'}
            size={18}
          />
          <Text style={[styles.buttonLabel, { color: following ? '#FFFFFF' : colors.onSurface }]}>
            {busy ? 'Saving…' : following ? 'Pinned' : 'Pin'}
          </Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </DaylightCard>
  )
}

const styles = StyleSheet.create({
  body: { color: colors.onSurfaceVariant, fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17, marginTop: 2 },
  busy: { opacity: 0.5 },
  button: {
    alignItems: 'center',
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  buttonLabel: { fontFamily: fonts.labelBold, fontSize: 13 },
  buttonOff: { backgroundColor: colors.surfaceContainerLow, borderColor: colors.hairline },
  buttonOffText: { color: colors.onSurface },
  buttonOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  card: { gap: 8 },
  error: { color: colors.warning, fontFamily: fonts.body, fontSize: 12 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.96 }] },
  row: { alignItems: 'center', flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  textCol: { flex: 1 },
  title: { color: colors.onSurface, fontFamily: fonts.displaySemi, fontSize: 16 },
})
