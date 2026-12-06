import { useState } from 'react'
import { Linking, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Haptics from 'expo-haptics'

import { ellipsify } from '@/features/wallet/util/ellipsify'
import { resultLabel, shownPrice, sideLabel, whenText, type StoredCall } from '@/lib/call'
import { SOCIAL_BASE_URL } from '@/lib/config'
import { EMPTY } from '@/lib/format'
import { fetchBoard, fetchFeed, formatHit, type Score } from '@/lib/track'
import { explorerTx } from '@/lib/verify'
import { colors, space, surfaces, typeScale } from '@/theme/theme'

function scoreText(score: Score): string {
  const rate = formatHit(score.hitRate, score.n)
  if (rate !== EMPTY) return rate
  return `— · N=${score.n}`
}

function resultTone(result: StoredCall['result']): string {
  if (result === 'win') return colors.success
  if (result === 'loss') return colors.tertiary
  return colors.onSurfaceVariant
}

function ThesisCard({ call }: { call: StoredCall }) {
  const href = explorerTx(call.tx)
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.asset}>{call.asset}</Text>
        <Text style={[styles.result, { color: resultTone(call.result) }]}>{resultLabel(call.result)}</Text>
      </View>
      <Text style={styles.line}>
        {sideLabel(call.side)} · {ellipsify(call.address, 4)}
      </Text>
      <Text style={styles.line}>
        Sealed {shownPrice(call.price)} → {shownPrice(call.resolvePrice)}
      </Text>
      {call.resolveProxy ? (
        <Text style={styles.note}>Expiry print is the tokenized Solana price, not the official quote.</Text>
      ) : null}
      <Text style={styles.note}>{whenText(call.at)}</Text>
      <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(href)}>
        <Text selectable style={styles.link}>
          {href}
        </Text>
      </Pressable>
    </View>
  )
}

export function TrackFeatureRecord() {
  const insets = useSafeAreaInsets()
  const client = useQueryClient()
  const [pulling, setPulling] = useState(false)
  const enabled = SOCIAL_BASE_URL != null
  const board = useQuery({
    queryKey: ['social-board', SOCIAL_BASE_URL],
    enabled,
    queryFn: () => fetchBoard(SOCIAL_BASE_URL as string),
  })
  const feed = useQuery({
    queryKey: ['social-feed', SOCIAL_BASE_URL],
    enabled,
    queryFn: () => fetchFeed(SOCIAL_BASE_URL as string),
  })
  const engine = board.data?.engine ?? { n: 0, hitRate: null }
  const auditors = board.data?.auditors ?? []
  const calls = feed.data ?? []

  const onPull = () => {
    setPulling(true)
    void Promise.all([
      client.invalidateQueries({ queryKey: ['social-board'] }),
      client.invalidateQueries({ queryKey: ['social-feed'] }),
    ]).finally(() => {
      setPulling(false)
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    })
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.list, { paddingTop: insets.top + 12 }]}
      refreshControl={
        <RefreshControl colors={[colors.crimson]} onRefresh={onPull} refreshing={pulling} tintColor={colors.crimson} />
      }
      style={styles.screen}
    >
      <Text style={styles.title}>Record</Text>
      <Text style={styles.lead}>
        Resolved paper theses, and the engine next to the auditors. A rate shows only with N.
      </Text>

      {!enabled ? <Text style={styles.empty}>The social service is not configured.</Text> : null}
      {board.isError || feed.isError ? <Text style={styles.empty}>The record did not load.</Text> : null}

      {enabled ? (
        <View style={styles.card}>
          <Text style={styles.kicker}>Engine</Text>
          <Text style={styles.score}>{scoreText(engine)}</Text>
          {auditors.length === 0 ? <Text style={styles.note}>No auditor with a resolved thesis yet.</Text> : null}
          {auditors.map((row) => (
            <Text key={row.address} selectable style={styles.line}>
              {ellipsify(row.address, 4)} {scoreText(row)}
            </Text>
          ))}
        </View>
      ) : null}

      {enabled && calls.length === 0 && !feed.isPending ? (
        <Text style={styles.empty}>No resolved thesis yet.</Text>
      ) : null}
      {feed.isPending && enabled ? <Text style={styles.note}>Loading resolved theses…</Text> : null}
      {calls.map((call) => (
        <ThesisCard call={call} key={call.id} />
      ))}

      <Text style={styles.brand}>Data by Coingecko API</Text>
      <Text style={styles.disclaimer}>Not financial advice. Market data for informational verification only.</Text>
    </ScrollView>
  )
}

const styles = {
  screen: { backgroundColor: colors.background, flex: 1 },
  list: { gap: space.md - 2, paddingBottom: space.section, paddingHorizontal: space.page },
  title: { ...typeScale.displayLgMobile, color: colors.onSurface },
  lead: { ...typeScale.bodyMd, color: colors.onSurfaceVariant, marginBottom: space.sm },
  card: { ...surfaces.card, gap: space.xs, padding: space.lg },
  top: { flexDirection: 'row' as const, justifyContent: 'space-between' as const },
  asset: { ...typeScale.titleLg, color: colors.onSurface },
  result: typeScale.labelLg,
  kicker: { ...typeScale.labelSm, color: colors.primary, textTransform: 'uppercase' as const },
  score: { ...typeScale.monoLg, color: colors.onSurface },
  line: { ...typeScale.bodyMd, color: colors.onSurface },
  note: { ...typeScale.bodySm, color: colors.onSurfaceVariant },
  link: { ...typeScale.monoSm, color: colors.tertiary },
  empty: { ...typeScale.bodyMd, color: colors.onSurfaceVariant },
  brand: { ...typeScale.labelSm, color: colors.onSurfaceVariant, marginTop: space.md },
  disclaimer: { ...typeScale.bodySm, color: colors.onSurfaceVariant },
}
