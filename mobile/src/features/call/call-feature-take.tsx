import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { getBase58Decoder } from '@solana/kit'
import { useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { useState, type ComponentProps } from 'react'
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { ChairmanFlame } from '@/features/design/ui/chairman-flame'
import { DaylightCard, SheenSweep, WaxSealBadge } from '@/features/design/ui/macro-brand-lockup'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { executeWalletSignAndSendTransaction } from '@/features/wallet/util/execute-wallet-sign-and-send-transaction'
import { formatError } from '@/features/wallet/util/format-error'
import {
  AUTH_TTL_SEC,
  draftCall,
  fetchCall,
  hasSealablePrice,
  isDevnetRpc,
  memoForTerms,
  nowMs,
  randomNonce,
  shownPrice,
  sideLabel,
  signedPayload,
  submitCall,
  waitForConfirmation,
  whenText,
  SocialError,
  type CallSide,
  type StoredCall,
} from '@/lib/call'
import { SOCIAL_BASE_URL } from '@/lib/config'
import { canonical, explorerTx } from '@/lib/verify'
import { colors, fonts, radii } from '@/theme/theme'
import { ResolvedCall } from './call-feature-share'
import { forgetCallId, readCallId, saveCallId } from './data-access/social-client'

type IconName = ComponentProps<typeof MaterialIcons>['name']

const SIDES: {
  side: CallSide
  title: string
  icon: IconName
  activeBg: string
  activeBorder: string
  activeText: string
}[] = [
  {
    side: 'long',
    title: 'Bullish',
    icon: 'trending-up',
    activeBg: colors.successContainer,
    activeBorder: colors.success,
    activeText: colors.onSuccessContainer,
  },
  {
    side: 'wait',
    title: 'Wait',
    icon: 'drag-handle',
    activeBg: colors.warningContainer,
    activeBorder: colors.warning,
    activeText: colors.onWarningContainer,
  },
  {
    side: 'short',
    title: 'Bearish',
    icon: 'trending-down',
    activeBg: colors.errorContainer,
    activeBorder: colors.primary,
    activeText: colors.primary,
  },
]

type Step = 'idle' | 'memo' | 'confirm' | 'sign' | 'save'

const STEP_TEXT: Record<Exclude<Step, 'idle'>, string> = {
  memo: 'Approve the memo in your wallet…',
  confirm: 'Waiting for Solana devnet…',
  sign: 'Approve the thesis signature…',
  save: 'Sealing thesis on devnet…',
}

function OpenCall({ call }: { call: StoredCall }) {
  return (
    <View style={styles.openBox}>
      <View style={styles.openHeader}>
        <View style={styles.liveRow}>
          <View style={styles.liveDot} />
          <Text style={styles.openTitle}>SEALED ON SOLANA</Text>
        </View>
        <WaxSealBadge label="OPEN 1H" tone="crimson" />
      </View>

      <View style={styles.openGrid}>
        <View style={styles.openCol}>
          <Text style={styles.openLabel}>STANCE</Text>
          <Text style={styles.openValue}>{sideLabel(call.side)}</Text>
        </View>
        <View style={styles.openCol}>
          <Text style={styles.openLabel}>SEALED</Text>
          <Text style={styles.openValue}>{shownPrice(call.price)}</Text>
        </View>
        <View style={styles.openCol}>
          <Text style={styles.openLabel}>MEMO</Text>
          <Text style={styles.openValue}>{ellipsify(call.tx, 4)}</Text>
        </View>
      </View>

      <Pressable onPress={() => void Linking.openURL(explorerTx(call.tx))}>
        <Text selectable style={styles.explorerLink}>
          {explorerTx(call.tx)}
        </Text>
      </Pressable>
      <Text style={styles.openMeta}>
        Expires {whenText(call.expiresAt)} · Paper. No funds are in play. Wallet only pays the devnet memo fee.
      </Text>
    </View>
  )
}

export function CallFeatureTake({
  assetId,
  price,
  note,
  rwa,
  engine,
}: {
  assetId: string
  price: number | null
  note: string
  rwa: boolean
  engine: CallSide
}) {
  const wallet = useMobileWallet()
  const { client, cluster } = useAppCluster()
  const account = wallet.account
  const address = account ? String(account.address) : ''
  const scope = `${address}:${assetId}`
  const [selectedSide, setSelectedSide] = useState<CallSide>(engine)
  const [session, setSession] = useState<{ scope: string; id: string | null } | null>(null)
  const [step, setStep] = useState<Step>('idle')
  const [error, setError] = useState<string | null>(null)
  const savedId = address ? readCallId(address, assetId) : null
  const callId = session?.scope === scope ? session.id : savedId
  const devnet = cluster.id === 'solana:devnet' && isDevnetRpc(cluster.url)
  const sealable = assetId.length > 0 && assetId.length <= 80 && hasSealablePrice(price)

  const stored = useQuery({
    queryKey: ['social-call', SOCIAL_BASE_URL, callId],
    enabled: callId != null && SOCIAL_BASE_URL != null,
    refetchInterval: (query) => (callId && query.state.data?.result == null ? 15_000 : false),
    queryFn: async () => {
      try {
        return await fetchCall(SOCIAL_BASE_URL as string, callId as string)
      } catch (err) {
        if (err instanceof SocialError && err.status === 404 && address) {
          forgetCallId(address, assetId)
          setSession({ scope, id: null })
        }
        throw err
      }
    },
  })

  const visible = stored.data && stored.data.address === address && stored.data.asset === assetId ? stored.data : null

  const backingEngine = selectedSide === engine
  const stanceModeText =
    engine === 'wait'
      ? `Engine stance: Wait · Your stance: ${sideLabel(selectedSide)}`
      : backingEngine
        ? `Back Engine (${sideLabel(engine)})`
        : `Challenge Engine (${sideLabel(engine)} → ${sideLabel(selectedSide)})`

  async function take(side: CallSide) {
    if (!account || !SOCIAL_BASE_URL || !devnet || step !== 'idle') return
    const terms = draftCall({ asset: assetId, side, price, nowMs: nowMs() })
    if (!terms) {
      setError('No CoinGecko price, so this thesis cannot be sealed.')
      return
    }
    setError(null)
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    try {
      setStep('memo')
      const memo = await memoForTerms(terms)
      const tx = await executeWalletSignAndSendTransaction({
        account,
        client,
        text: memo,
        getTransactionSigner: wallet.getTransactionSigner,
      })
      setStep('confirm')
      await waitForConfirmation({ rpcUrl: cluster.url, signature: tx })
      setStep('sign')
      const payload = signedPayload(terms, {
        nonce: randomNonce(),
        exp: Math.floor(nowMs() / 1000) + AUTH_TTL_SEC,
        tx,
        kind: rwa ? 'rwa' : 'crypto',
        engine,
      })
      const signedBytes = await wallet.signMessages(new TextEncoder().encode(canonical(payload)))
      if (!signedBytes) throw new Error('The wallet did not return a signature.')
      setStep('save')
      const created = await submitCall(SOCIAL_BASE_URL, {
        address: String(account.address),
        signature: getBase58Decoder().decode(signedBytes),
        payload,
      })
      const confirmed = await fetchCall(SOCIAL_BASE_URL, created.id)
      saveCallId(address, assetId, confirmed.id)
      setSession({ scope, id: confirmed.id })
    } catch (err) {
      setError(formatError(err))
    } finally {
      setStep('idle')
    }
  }

  return (
    <DaylightCard crimsonBorder style={styles.card}>
      <SheenSweep />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <ChairmanFlame size="md" variant="stamp" />
          <View>
            <Text style={styles.title}>Seal Thesis</Text>
            <Text style={styles.subtitle}>MWA · Devnet · 1h Expiry</Text>
          </View>
        </View>
        <View style={styles.pricePill}>
          <Text style={styles.pricePillText}>{shownPrice(price)}</Text>
        </View>
      </View>

      <Text style={styles.note}>{note}</Text>

      {visible?.result ? <ResolvedCall call={visible} /> : null}
      {visible && !visible.result ? <OpenCall call={visible} /> : null}

      {stored.isPending && callId ? <Text style={styles.metaText}>Loading your thesis…</Text> : null}

      {/* Back vs Challenge Engine Indicator */}
      <View
        style={[
          styles.modeBanner,
          backingEngine && engine !== 'wait' ? styles.modeBannerBack : styles.modeBannerChallenge,
        ]}
      >
        <Text
          style={[
            styles.modeBannerText,
            { color: backingEngine && engine !== 'wait' ? colors.onSuccessContainer : colors.primary },
          ]}
        >
          {stanceModeText}
        </Text>
      </View>

      {/* 3-Card Stance Selector */}
      <View style={styles.directionGrid}>
        {SIDES.map((item) => {
          const active = selectedSide === item.side
          return (
            <Pressable
              key={item.side}
              onPress={() => {
                setSelectedSide(item.side)
                void Haptics.selectionAsync()
              }}
              style={[
                styles.dirCard,
                active
                  ? { backgroundColor: item.activeBg, borderColor: item.activeBorder, borderWidth: 2 }
                  : styles.dirCardIdle,
              ]}
            >
              <MaterialIcons color={active ? item.activeText : colors.onSurface} name={item.icon} size={22} />
              <Text style={[styles.dirLabel, { color: active ? item.activeText : colors.onSurface }]}>
                {item.title}
              </Text>
            </Pressable>
          )
        })}
      </View>

      {!SOCIAL_BASE_URL ? (
        <Text style={styles.metaText}>Set EXPO_PUBLIC_SOCIAL_URL and rebuild to seal a thesis.</Text>
      ) : null}
      {!devnet ? <Text style={styles.metaText}>Theses are devnet only.</Text> : null}

      {!account ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setError(null)
            void wallet.connect().catch((err: unknown) => setError(formatError(err)))
          }}
          style={({ pressed }) => [styles.primaryBtn, pressed ? styles.pressed : null]}
        >
          <MaterialIcons color="#FFFFFF" name="verified" size={18} />
          <Text style={styles.primaryBtnText}>Connect Wallet to Seal</Text>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          disabled={step !== 'idle' || !sealable || !devnet || !SOCIAL_BASE_URL}
          onPress={() => void take(selectedSide)}
          style={({ pressed }) => [
            styles.primaryBtn,
            step !== 'idle' || !sealable || !devnet || !SOCIAL_BASE_URL ? styles.disabled : null,
            pressed ? styles.pressed : null,
          ]}
        >
          <MaterialIcons color="#FFFFFF" name="verified" size={18} />
          <Text style={styles.primaryBtnText}>
            {step !== 'idle' ? STEP_TEXT[step] : `Seal ${sideLabel(selectedSide)} on Solana`}
          </Text>
        </Pressable>
      )}

      {!sealable ? <Text style={styles.metaText}>No CoinGecko price, so this thesis cannot be sealed.</Text> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </DaylightCard>
  )
}

const styles = StyleSheet.create({
  card: { gap: 12, overflow: 'hidden' },
  dirCard: {
    alignItems: 'center',
    borderCurve: 'continuous',
    borderRadius: radii.md,
    flex: 1,
    gap: 4,
    paddingVertical: 12,
  },
  dirCardIdle: {
    backgroundColor: colors.surfaceContainerLow,
    borderColor: colors.hairline,
    borderWidth: 1,
  },
  dirLabel: { fontFamily: fonts.displaySemi, fontSize: 13.5 },
  directionGrid: { flexDirection: 'row', gap: 8 },
  disabled: { opacity: 0.45 },
  errorText: { color: colors.warning, fontFamily: fonts.body, fontSize: 12.5 },
  explorerLink: { color: colors.tertiary, fontFamily: fonts.mono, fontSize: 10.5 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  headerLeft: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  liveDot: { backgroundColor: colors.success, borderRadius: 999, height: 8, width: 8 },
  liveRow: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  metaText: { color: colors.onSurfaceVariant, fontFamily: fonts.body, fontSize: 12.5 },
  modeBanner: {
    borderRadius: radii.base,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  modeBannerBack: {
    backgroundColor: colors.successContainer,
    borderColor: 'rgba(21, 128, 61, 0.25)',
  },
  modeBannerChallenge: {
    backgroundColor: colors.crimsonSoft,
    borderColor: colors.crimsonLine,
  },
  modeBannerText: { fontFamily: fonts.monoBold, fontSize: 11, textAlign: 'center' },
  note: { color: colors.onSurfaceVariant, fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
  openBox: {
    backgroundColor: colors.surfaceContainerLow,
    borderColor: colors.crimsonLine,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: 8,
    padding: 12,
  },
  openCol: { flex: 1, gap: 2 },
  openGrid: { flexDirection: 'row', gap: 8 },
  openHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  openLabel: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 9.5 },
  openMeta: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 10.5 },
  openTitle: { color: colors.crimson, fontFamily: fonts.display, fontSize: 13.5 },
  openValue: { color: colors.onSurface, fontFamily: fonts.monoBold, fontSize: 12, fontVariant: ['tabular-nums'] },
  pressed: { opacity: 0.9, transform: [{ scale: 0.97 }] },
  pricePill: {
    backgroundColor: colors.crimsonSoft,
    borderColor: colors.crimsonLine,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pricePillText: { color: colors.primary, fontFamily: fonts.monoBold, fontSize: 12, fontVariant: ['tabular-nums'] },
  primaryBtn: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    boxShadow: '0 8px 20px rgba(147, 0, 25, 0.24)',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 13,
  },
  primaryBtnText: { color: '#FFFFFF', fontFamily: fonts.labelBold, fontSize: 14 },
  subtitle: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 11 },
  title: { color: colors.onSurface, fontFamily: fonts.display, fontSize: 18 },
})
