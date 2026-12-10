import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useQueryClient } from '@tanstack/react-query'
import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import { useState } from 'react'
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { formatError } from '@/features/wallet/util/format-error'
import { DEVNET_FAUCET_URL, isDevnetRpc, requestDevnetAirdrop, waitForConfirmation } from '@/lib/call'
import { colors, fonts, radii } from '@/theme/theme'

/**
 * In-app Devnet SOL faucet button (Phase C.3):
 * Requests 1 Devnet SOL via RPC `requestAirdrop` and refreshes balance;
 * if the public RPC rate-limits, copies the wallet address and links to faucet.solana.com.
 */
export function DevnetFaucetButton({
  address,
  compact = false,
}: {
  address: string
  compact?: boolean
}) {
  const { cluster } = useAppCluster()
  const queryClient = useQueryClient()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [rateLimited, setRateLimited] = useState(false)

  if (!address || cluster.id !== 'solana:devnet' || !isDevnetRpc(cluster.url)) return null

  async function handleAirdrop() {
    if (busy) return
    setBusy(true)
    setStatus(null)
    setRateLimited(false)
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    try {
      const sig = await requestDevnetAirdrop({ rpcUrl: cluster.url, address })
      setStatus('Confirming 1 Devnet SOL…')
      await waitForConfirmation({ rpcUrl: cluster.url, signature: sig, tries: 12 })
      await queryClient.invalidateQueries({ queryKey: ['get-balance'] })
      setStatus('1 Devnet SOL received.')
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } catch (err) {
      setRateLimited(true)
      setStatus(formatError(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleWebFaucet() {
    try {
      await Clipboard.setStringAsync(address)
    } catch {
      // Ignore clipboard failure
    }
    setStatus('Address copied. Opening faucet.solana.com…')
    void Linking.openURL(DEVNET_FAUCET_URL)
  }

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={() => void handleAirdrop()}
        style={({ pressed }) => [
          styles.btn,
          compact ? styles.btnCompact : null,
          busy ? styles.disabled : null,
          pressed ? styles.pressed : null,
        ]}
      >
        {busy ? (
          <ActivityIndicator color={colors.primary} size="small" />
        ) : (
          <MaterialIcons color={colors.primary} name="water-drop" size={15} />
        )}
        <Text style={styles.btnText}>{busy ? 'Requesting 1 Devnet SOL…' : 'Request 1 Devnet SOL'}</Text>
      </Pressable>

      {status ? <Text style={styles.statusText}>{status}</Text> : null}

      {rateLimited ? (
        <Pressable onPress={() => void handleWebFaucet()} style={styles.faucetLink}>
          <MaterialIcons color={colors.tertiary} name="open-in-new" size={14} />
          <Text style={styles.faucetLinkText}>Copy address &amp; open faucet.solana.com</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    backgroundColor: colors.crimsonSoft,
    borderColor: colors.crimsonLine,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  btnCompact: { paddingVertical: 8 },
  btnText: { color: colors.primary, fontFamily: fonts.labelBold, fontSize: 12.5 },
  disabled: { opacity: 0.6 },
  faucetLink: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
    justifyContent: 'center',
    paddingVertical: 4,
  },
  faucetLinkText: { color: colors.tertiary, fontFamily: fonts.monoBold, fontSize: 11 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.98 }] },
  statusText: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 10.5, textAlign: 'center' },
  wrap: { gap: 6 },
})
