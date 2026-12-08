import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useRouter } from 'expo-router'
import { useState, type ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, { FadeIn, FadeInDown, useReducedMotion } from 'react-native-reanimated'

import { CallFeatureTake } from '@/features/call/call-feature-take'
import { CyberDotsBackdrop, DaylightCard } from '@/features/design/ui/macro-brand-lockup'
import { SmcChartSvg } from '@/features/design/ui/sparkline-svg'
import { FollowFeature } from '@/features/follow/follow-feature'
import type { ScreenerRow, SessionAsset } from '@/lib/api-types'
import { EMPTY, compactUsd, plain, reserveUsd, shortAddress, signed, usd } from '@/lib/format'
import {
  convictionText,
  factorLines,
  hasReading,
  liquidityChangeText,
  liquidityText,
  moveOf,
  priceLabel,
  sourceLabel,
  tapePath,
  topDriver,
  tradesText,
} from '@/lib/screener'
import { buildVerdict } from '@/lib/verdict'
import { colors, fonts, radii } from '@/theme/theme'
import { errorText, useScreener, useSessionAsset, useTape } from './data-access/api-client'
import { ScreenerUiAttribution } from './ui/screener-ui-attribution'
import { ScreenerUiBadge, ScreenerUiContext } from './ui/screener-ui-badge'
import { ScreenerUiModeSwitch } from './ui/screener-ui-mode-switch'
import { ScreenerUiError, ScreenerUiLoading } from './ui/screener-ui-state'

function scoreText(score: number | null | undefined, available: boolean): string {
  if (!available || score == null || !Number.isFinite(score) || score <= 0) return EMPTY
  return `${score}/100`
}

export function ScreenerFeatureDetail({ id }: { id: string }) {
  const screener = useScreener('all')
  const row = screener.data?.rows.find((item) => item.id === id) ?? null

  if (screener.isPending) return <ScreenerUiLoading label="Loading the screener…" />
  if (!screener.data) {
    return <ScreenerUiError message={errorText(screener.error)} onRetry={() => void screener.refetch()} />
  }
  if (!row) return <ScreenerUiError message="This asset is not in the screener right now." />

  return <Detail fetchedAt={screener.data.fetchedAt} row={row} updatedAt={screener.dataUpdatedAt} />
}

function Detail({ row, fetchedAt, updatedAt }: { row: ScreenerRow; fetchedAt: string; updatedAt: number }) {
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const reduced = useReducedMotion()
  const [pro, setPro] = useState(false)
  const [showDetailTiles, setShowDetailTiles] = useState(false)

  const tape = useTape(tapePath(row))
  const isRwa = row.universe === 'rwa'
  const desk = useSessionAsset(isRwa ? row.id : null)
  const asset: SessionAsset | null = isRwa ? desk.asset : null
  const verdict = buildVerdict(row)
  const move = moveOf(row)
  const reading = tape.data?.reading

  const candleCloses = (tape.data?.candles ?? []).map((c) => c.c).filter((c) => Number.isFinite(c) && c > 0)

  return (
    <View style={styles.screen}>
      <CyberDotsBackdrop />

      {/* Contextual Sticky Header */}
      <View style={[styles.stickyHeader, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerLeft}>
          <Pressable accessibilityLabel="Back to Tape" onPress={() => router.back()} style={styles.backBtn}>
            <MaterialIcons color={colors.onSurface} name="arrow-back" size={18} />
          </Pressable>
          <View style={styles.headerMeta}>
            <View style={styles.tickerLine}>
              <Text style={styles.ticker}>${row.ticker}</Text>
              <ScreenerUiBadge stance={verdict.stance} />
            </View>
            <Text style={styles.priceSub}>
              {usd(row.price)} ·{' '}
              <Text
                style={{
                  color:
                    move.direction === 'up'
                      ? colors.success
                      : move.direction === 'down'
                        ? colors.primary
                        : colors.onSurfaceVariant,
                }}
              >
                {move.value}
              </Text>{' '}
              · {priceLabel(row)}
            </Text>
          </View>
        </View>

        <View style={styles.universePill}>
          <Text style={styles.universeText}>{row.assetType}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollBody, { paddingBottom: insets.bottom + 36 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Layer 1: 4-Tile Visual Safety & Telemetry Check */}
        <View style={styles.tileGrid}>
          <Pressable onPress={() => setShowDetailTiles((v) => !v)} style={styles.tile}>
            <MaterialIcons
              color={hasReading(row) ? colors.success : colors.warning}
              name={hasReading(row) ? 'verified-user' : 'warning'}
              size={18}
            />
            <Text style={styles.tileVal}>
              {row.source === 'coingecko-onchain' ? 'Pool ✓' : row.source === 'coingecko-spot' ? 'Spot' : 'No Tape'}
            </Text>
          </Pressable>

          <Pressable onPress={() => setShowDetailTiles((v) => !v)} style={styles.tile}>
            <MaterialIcons color={colors.tertiary} name="water-drop" size={18} />
            <Text numberOfLines={1} style={styles.tileVal}>
              {isRwa ? liquidityText(row) : compactUsd(row.volume24h)}
            </Text>
          </Pressable>

          <Pressable onPress={() => setShowDetailTiles((v) => !v)} style={styles.tile}>
            <MaterialIcons color={colors.primary} name="pie-chart" size={18} />
            <Text style={styles.tileVal}>{scoreText(reading?.score ?? row.tapeScore, hasReading(row))}</Text>
          </Pressable>

          <Pressable onPress={() => setShowDetailTiles((v) => !v)} style={styles.tile}>
            <MaterialIcons color={colors.onSurface} name="trending-up" size={18} />
            <Text numberOfLines={1} style={styles.tileVal}>
              {row.convictionLabel || row.verdict}
            </Text>
          </Pressable>
        </View>

        {showDetailTiles ? (
          <DaylightCard style={styles.detailDrawer}>
            <View style={styles.drawerRow}>
              <Text style={styles.drawerText}>Source: {sourceLabel(row.source)}</Text>
              <Text style={styles.drawerText}>Pool: {shortAddress(row.poolAddress ?? asset?.pool?.address)}</Text>
            </View>
            {isRwa && asset ? (
              <View style={styles.drawerRow}>
                <Text style={styles.drawerText}>NYSE Close: {usd(asset.sessionClose)}</Text>
                <Text style={styles.drawerText}>Trades: {tradesText(asset.trades)}</Text>
              </View>
            ) : null}
          </DaylightCard>
        ) : null}

        {row.risk ? (
          <View style={styles.riskBanner}>
            <MaterialIcons color={colors.onErrorContainer} name="report" size={18} />
            <Text style={styles.riskText}>{row.risk}</Text>
          </View>
        ) : null}

        {/* Layer 2: Engine Verdict + SMC Chart */}
        <DaylightCard style={styles.engineCard}>
          <View style={styles.engineHeader}>
            <View style={styles.engineTitleCol}>
              <View style={styles.engineTitleRow}>
                <Text style={styles.engineTitle}>Engine · {tape.data?.tf ?? '1d'}</Text>
                <ScreenerUiContext label={verdict.context} />
              </View>
              <Text style={styles.engineSummary}>{verdict.headline}</Text>
            </View>
          </View>

          <ScreenerUiModeSwitch onChange={setPro} pro={pro} />

          {/* SMC Chart from real closed candles */}
          <View style={styles.chartBox}>
            {candleCloses.length >= 2 ? (
              <SmcChartSvg
                fvgLabel="FVG ZONE"
                height={132}
                points={candleCloses}
                sweepLabel={reading?.level != null ? `LEVEL ${usd(reading.level)}` : undefined}
              />
            ) : tape.isPending ? (
              <ScreenerUiLoading label="Reading closed-candle tape…" />
            ) : (
              <Text style={styles.noChartText}>No candle series available for this asset.</Text>
            )}

            <View style={styles.chartFooter}>
              <Text style={styles.chartMeta}>Tape {scoreText(reading?.score ?? row.tapeScore, hasReading(row))}</Text>
              <Text style={styles.chartDriver}>
                {hasReading(row) ? topDriver(reading?.factors ?? row.factors) : EMPTY}
              </Text>
            </View>
          </View>

          {/* Supports / Contradicts */}
          <View style={styles.evidenceSplit}>
            <Evidence lines={verdict.supports} title="Supports" tone="emerald" />
            <Evidence lines={verdict.contradicts} title="Contradicts" tone="amber" />
          </View>

          <View style={styles.watchBox}>
            <Text style={styles.watchLabel}>WHAT TO WATCH NOW</Text>
            <Text style={styles.watchBody}>{verdict.watchNow}</Text>
          </View>

          {/* Pro Mode Technical Breakdown */}
          {pro ? (
            <Animated.View entering={reduced ? FadeIn.duration(150) : FadeInDown.duration(200)} style={styles.proStack}>
              <Section
                note="Factors from the closed-candle tape. Shown only when a tape exists."
                title="Structure (SMC / Wyckoff)"
              >
                {hasReading(row) ? (
                  factorLines(reading?.factors ?? row.factors).map((factor) => (
                    <Line key={factor.key} label={factor.label} value={`${factor.value}/${factor.max}`} />
                  ))
                ) : (
                  <Text style={styles.figure}>{EMPTY}</Text>
                )}
              </Section>

              <Section
                note="Reference prices from the last closed daily candle. Not orders."
                title="Levels & Conviction"
              >
                <Line label="Entry" value={usd(reading ? reading.entry : row.entry)} />
                <Line label="Level" value={usd(reading ? reading.level : row.level)} />
                <Line
                  label="Conviction"
                  value={hasReading(row) && row.convictionScore > 0 ? convictionText(row) : EMPTY}
                />
              </Section>

              {isRwa ? (
                <Section
                  note="The Solana price is the tokenized print, a proxy for the stock, not the official quote."
                  title="NYSE Close & Pools"
                >
                  <Line label="NYSE close" value={usd(asset?.sessionClose)} />
                  <Line label="Tokenized price on Solana (proxy)" value={usd(asset?.priceNow)} />
                  <Line label="Gap vs NYSE close" value={signed(asset?.gap)} />
                  <Line label="Reserve at NYSE close" value={reserveUsd(asset?.pool?.reserveAtClose)} />
                  <Line label="Reserve change since close" value={liquidityChangeText(asset?.pool?.liquidityRatio)} />
                  <Line label="Issuer spread" value={signed(asset?.paritySpan)} />
                  <Line label="Trades" value={tradesText(asset?.trades)} />
                  {asset?.issuers?.map((issuer) => (
                    <Line
                      key={issuer.name}
                      label={issuer.name}
                      value={`${usd(issuer.price)} · parity ${plain(issuer.parity, 3)}`}
                    />
                  ))}
                </Section>
              ) : null}
            </Animated.View>
          ) : null}
        </DaylightCard>

        <FollowFeature assetId={row.id} />

        {/* Layer 3: Seal Call */}
        <CallFeatureTake
          assetId={row.id}
          engine={row.side === 'long' || row.side === 'short' ? row.side : 'wait'}
          note={
            row.universe === 'rwa'
              ? 'Paper call for 1 hour. The sealed price is the tokenized CoinGecko print, a proxy for the stock, not the official quote. No funds move.'
              : row.source === 'coingecko-spot'
                ? 'Paper call for 1 hour. The sealed price is the CoinGecko spot print, a proxy. No funds move.'
                : 'Paper call for 1 hour. The sealed price is the CoinGecko price on this screen. No funds move.'
          }
          price={row.price}
          rwa={row.universe === 'rwa'}
        />

        <ScreenerUiAttribution fetchedAt={fetchedAt} updatedAt={updatedAt} />
      </ScrollView>
    </View>
  )
}

function Evidence({ title, lines, tone }: { title: string; lines: string[]; tone: 'emerald' | 'amber' }) {
  const accent = tone === 'emerald' ? colors.success : colors.warning
  const shown = lines.length > 0 ? lines : [EMPTY]
  return (
    <View style={[styles.evidenceCard, { borderLeftColor: accent }]}>
      <Text style={[styles.evidenceTitle, { color: accent }]}>{title}</Text>
      {shown.map((line, idx) => (
        <Text key={`${title}-${idx}`} style={styles.evidenceLine}>
          {line}
        </Text>
      ))}
    </View>
  )
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <View style={styles.proSection}>
      <Text style={styles.proTitle}>{title}</Text>
      {children}
      {note ? <Text style={styles.proNote}>{note}</Text> : null}
    </View>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.lineRow}>
      <Text style={styles.lineLabel}>{label}</Text>
      <Text selectable style={styles.figure}>
        {value}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  backBtn: {
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: colors.hairline,
    borderRadius: 999,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  chartBox: {
    backgroundColor: colors.surfaceContainerLow,
    borderColor: colors.hairline,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: 8,
    padding: 12,
  },
  chartDriver: { color: colors.primary, fontFamily: fonts.monoBold, fontSize: 11 },
  chartFooter: {
    borderTopColor: colors.hairline,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  chartMeta: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 11 },
  detailDrawer: { gap: 4, padding: 12 },
  drawerRow: { flexDirection: 'row', justifyContent: 'space-between' },
  drawerText: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 11 },
  engineCard: { gap: 12 },
  engineHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  engineSummary: { color: colors.primary, fontFamily: fonts.body, fontSize: 12.5, marginTop: 4 },
  engineTitle: { color: colors.onSurface, fontFamily: fonts.displaySemi, fontSize: 16 },
  engineTitleCol: { flex: 1, gap: 4 },
  engineTitleRow: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  evidenceCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderColor: colors.hairline,
    borderLeftWidth: 3,
    borderRadius: radii.base,
    borderWidth: 1,
    gap: 4,
    padding: 12,
  },
  evidenceLine: { color: colors.onSurfaceVariant, fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  evidenceSplit: { gap: 8 },
  evidenceTitle: { fontFamily: fonts.monoBold, fontSize: 10.5, letterSpacing: 0.6, textTransform: 'uppercase' },
  figure: {
    color: colors.onSurface,
    fontFamily: fonts.monoBold,
    fontSize: 12.5,
    fontVariant: ['tabular-nums'],
    textAlign: 'right',
  },
  headerLeft: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 10 },
  headerMeta: { flex: 1 },
  universePill: {
    backgroundColor: colors.surfaceContainerLow,
    borderColor: colors.hairline,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  universeText: { color: colors.onSurfaceVariant, fontFamily: fonts.monoBold, fontSize: 11 },
  lineLabel: { color: colors.onSurfaceVariant, flex: 1, fontFamily: fonts.body, fontSize: 13 },
  lineRow: { flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  noChartText: {
    color: colors.onSurfaceVariant,
    fontFamily: fonts.body,
    fontSize: 12.5,
    paddingVertical: 16,
    textAlign: 'center',
  },
  priceSub: {
    color: colors.onSurfaceVariant,
    fontFamily: fonts.mono,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  proNote: { color: colors.onSurfaceVariant, fontFamily: fonts.body, fontSize: 11.5, marginTop: 2 },
  proSection: {
    backgroundColor: colors.surfaceContainerLow,
    borderColor: colors.hairline,
    borderRadius: radii.base,
    borderWidth: 1,
    gap: 6,
    padding: 12,
  },
  proStack: { gap: 10 },
  proTitle: { color: colors.onSurface, fontFamily: fonts.displaySemi, fontSize: 14 },
  riskBanner: {
    alignItems: 'center',
    backgroundColor: colors.errorContainer,
    borderColor: 'rgba(186, 26, 26, 0.3)',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  riskText: { color: colors.onErrorContainer, flex: 1, fontFamily: fonts.label, fontSize: 12 },
  screen: { backgroundColor: colors.background, flex: 1 },
  scrollBody: { gap: 14, paddingHorizontal: 16, paddingTop: 14 },
  stickyHeader: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomColor: colors.hairline,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  ticker: { color: colors.onSurface, fontFamily: fonts.display, fontSize: 19 },
  tickerLine: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  tile: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: colors.hairline,
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 10,
  },
  tileGrid: { flexDirection: 'row', gap: 6 },
  tileVal: { color: colors.onSurface, fontFamily: fonts.monoBold, fontSize: 11, fontVariant: ['tabular-nums'] },
  watchBody: { color: colors.onSurface, fontFamily: fonts.body, fontSize: 13.5, lineHeight: 19 },
  watchBox: {
    backgroundColor: colors.crimsonSoft,
    borderColor: colors.crimsonLine,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: 4,
    padding: 12,
  },
  watchLabel: { color: colors.primary, fontFamily: fonts.monoBold, fontSize: 10, letterSpacing: 0.8 },
})
