import { useEffect, useRef, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import * as Sharing from 'expo-sharing'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { captureRef } from 'react-native-view-shot'

import { ellipsify } from '@/features/wallet/util/ellipsify'
import { shownPrice, sideLabel, whenText, type StoredCall } from '@/lib/call'
import { evidenceLines } from '@/lib/track'
import { explorerTx } from '@/lib/verify'
import { colors, fonts, space, surfaces, typeScale } from '@/theme/theme'
import { VerdictStamp } from './call-feature-stamp'

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text selectable style={styles.value}>
        {value}
      </Text>
    </View>
  )
}

export function ResolvedCall({ call }: { call: StoredCall }) {
  const card = useRef<View>(null)
  const scale = useSharedValue(1)
  const [error, setError] = useState<string | null>(null)
  const [sharing, setSharing] = useState(false)
  const [pulse, setPulse] = useState(0)
  const lines = evidenceLines(call)

  useEffect(() => {
    if (pulse === 0) return
    scale.value = withSequence(withTiming(0.97, { duration: 90 }), withSpring(1, { damping: 16, stiffness: 220 }))
  }, [pulse, scale])

  const lift = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))

  async function share() {
    if (!card.current || sharing || !lines) return
    setSharing(true)
    setError(null)
    setPulse((value) => value + 1)
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    try {
      await new Promise((resolve) => setTimeout(resolve, 280))
      const uri = await captureRef(card.current as never, { format: 'png', quality: 1, result: 'tmpfile' })
      if (!(await Sharing.isAvailableAsync())) {
        setError('Sharing is not available on this device.')
        return
      }
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share proof' })
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'The card could not be shared.')
    } finally {
      setSharing(false)
    }
  }

  if (!call.result || !lines) return null

  return (
    <View style={styles.block}>
      <Animated.View style={lift}>
        <View ref={card as never} collapsable={false} style={styles.card}>
          <Text style={styles.kicker}>MacroStrategy</Text>
          {call.result ? <VerdictStamp result={call.result} /> : null}
          <Text style={styles.asset}>{lines[0]}</Text>
          <Line label="Stance" value={lines[1]} />
          <Line label="Result" value={lines[2]} />
          <Line label="Sealed CoinGecko price" value={shownPrice(call.price)} />
          <Line
            label={call.resolveProxy ? 'Tokenized Solana price (proxy)' : 'CoinGecko price at expiry'}
            value={shownPrice(call.resolvePrice)}
          />
          <Line label="Taken" value={whenText(call.at)} />
          <Line label="Devnet memo" value={ellipsify(call.tx, 6)} />
          <Text selectable style={styles.link}>
            {explorerTx(call.tx)}
          </Text>
          <Text style={styles.brand}>{lines[5]}</Text>
          <Text style={styles.disclaimer}>{lines[6]}</Text>
        </View>
      </Animated.View>
      <Text style={styles.note}>
        {sideLabel(call.side)} thesis. Paper. No funds are in play.
        {call.resolveProxy ? ' The expiry print is the tokenized Solana price, not the official quote.' : ''}
      </Text>
      <Pressable
        accessibilityRole="button"
        disabled={sharing}
        onPress={() => void share()}
        style={({ pressed }) => [styles.button, { backgroundColor: pressed ? colors.crimson : colors.primary }]}
      >
        <Text style={styles.buttonLabel}>{sharing ? 'Preparing the card…' : 'Share proof'}</Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  )
}

const styles = {
  block: { gap: space.md - 2 },
  card: { ...surfaces.card, gap: space.sm, padding: space.lg },
  kicker: { ...typeScale.labelSm, color: colors.primary, textTransform: 'uppercase' as const },
  asset: { ...typeScale.titleLg, color: colors.onSurface, fontFamily: fonts.monoBold },
  row: { flexDirection: 'row' as const, gap: space.md, justifyContent: 'space-between' as const },
  label: { ...typeScale.bodySm, color: colors.onSurfaceVariant, flex: 1 },
  value: { ...typeScale.monoMd, color: colors.onSurface, textAlign: 'right' as const },
  link: { ...typeScale.monoSm, color: colors.onSurfaceVariant },
  brand: { ...typeScale.labelSm, color: colors.onSurfaceVariant, marginTop: space.xs },
  disclaimer: { ...typeScale.bodySm, color: colors.onSurfaceVariant },
  note: { ...typeScale.bodySm, color: colors.onSurfaceVariant },
  button: surfaces.primaryButton,
  buttonLabel: { ...typeScale.labelLg, color: colors.onPrimary },
  error: { ...typeScale.bodySm, color: colors.warning },
}
