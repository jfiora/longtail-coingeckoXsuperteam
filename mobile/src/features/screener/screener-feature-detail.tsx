import { useEffect, useState, type ReactNode } from 'react'
import { Text, View } from 'react-native'
import { useNavigation } from 'expo-router'
import Animated, { FadeIn, FadeInDown, LinearTransition, useReducedMotion } from 'react-native-reanimated'

import { CallFeatureTake } from '@/features/call/call-feature-take'
import { FollowFeature } from '@/features/follow/follow-feature'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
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
import { colors, moveTone, radii, space, surfaces, typeScale } from '@/theme/theme'
import { errorText, useSessionAsset, useScreener, useTape } from './data-access/api-client'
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
  const [pro, setPro] = useState(false)
  const reduced = useReducedMotion()
  const navigation = useNavigation()
  const tape = useTape(tapePath(row))
  const isRwa = row.universe === 'rwa'
  const desk = useSessionAsset(isRwa ? row.id : null)
  const asset: SessionAsset | null = isRwa ? desk.asset : null
  const verdict = buildVerdict(row)
  const move = moveOf(row)
  const reading = tape.data?.reading

  useEffect(() => {
    navigation.setOptions({ title: row.ticker })
  }, [navigation, row.ticker])

  return (
    <ShellUiPage>
      <View style={styles.header}>
        <Text style={styles.ticker}>{row.ticker}</Text>
        <Text style={styles.sub}>
          {row.name} · {row.kind} · {row.assetType}
        </Text>
        <Text style={styles.price}>{usd(row.price)}</Text>
        <Text style={[styles.move, { color: moveTone[move.direction] }]}>
          {move.label} {move.value}
        </Text>
        <Text style={styles.caption}>{priceLabel(row)}</Text>
      </View>

      <ScreenerUiModeSwitch onChange={setPro} pro={pro} />

      <View style={styles.card}>
        <Text style={styles.kicker}>Verdict</Text>
        <View style={styles.badges}>
          <ScreenerUiBadge stance={verdict.stance} />
          <ScreenerUiContext label={verdict.context} />
        </View>
        <Text style={styles.headline}>{verdict.headline}</Text>
      </View>

      <View style={styles.split}>
        <Evidence lines={verdict.supports} title="Supports" tone="emerald" />
        <Evidence lines={verdict.contradicts} title="Contradicts" tone="amber" />
      </View>

      <View style={styles.watch}>
        <Text style={styles.watchLabel}>What to watch now</Text>
        <Text style={styles.watchBody}>{verdict.watchNow}</Text>
      </View>

      {pro ? (
        <Animated.View
          entering={reduced ? FadeIn.duration(150) : FadeInDown.duration(200)}
          layout={reduced ? undefined : LinearTransition.springify().damping(18).stiffness(180)}
          style={styles.pro}
        >
          <Section
            note={
              tape.data ? `Last closed 1D candles. Source: ${tape.data.note}.` : `Source: ${sourceLabel(row.source)}.`
            }
            title="Tape score"
          >
            {!tapePath(row) ? (
              <Text style={styles.body}>No pool or coin to read for this asset.</Text>
            ) : tape.isPending ? (
              <ScreenerUiLoading label="Reading the tape…" />
            ) : !tape.data ? (
              <ScreenerUiError message={errorText(tape.error)} onRetry={() => void tape.refetch()} />
            ) : (
              <>
                <Text style={styles.body}>{reading?.line || EMPTY}</Text>
                <Line label="Tape score" value={scoreText(reading?.score, hasReading(row))} />
                <Line label="Top driver" value={hasReading(row) ? topDriver(reading?.factors) : EMPTY} />
              </>
            )}
          </Section>

          <Section
            note="Factors from the closed-candle tape. Shown only when a tape exists."
            title="Structure (SMC / Wyckoff)"
          >
            {hasReading(row) && reading ? (
              factorLines(reading.factors).map((factor) => (
                <Line key={factor.key} label={factor.label} value={`${factor.value}/${factor.max}`} />
              ))
            ) : (
              <Text style={styles.figure}>{EMPTY}</Text>
            )}
          </Section>

          <Section note="Reference prices from the last closed daily candle. They are not orders." title="Levels">
            <Line label="Entry" value={usd(reading ? reading.entry : row.entry)} />
            <Line label="Level" value={usd(reading ? reading.level : row.level)} />
          </Section>

          <Section title="Conviction">
            <Line label="Score" value={hasReading(row) && row.convictionScore > 0 ? convictionText(row) : EMPTY} />
            {hasReading(row) ? (
              <>
                <Line label="Tape" value={plain(row.conviction.tapeComponent, 0)} />
                <Line label="Context" value={plain(row.conviction.contextComponent, 0)} />
                <Line label="Sentiment" value={plain(row.conviction.sentimentComponent, 0)} />
              </>
            ) : null}
          </Section>

          <Section
            note={
              row.source === 'coingecko-spot'
                ? 'No qualifying Solana pool: the read uses CoinGecko global spot OHLC as a proxy.'
                : 'Pool reserve as reported by CoinGecko on-chain data (GeckoTerminal).'
            }
            title="Pools"
          >
            <Line label="Tape source" value={sourceLabel(row.source)} />
            <Line label="Solana pool" value={shortAddress(row.poolAddress ?? asset?.pool?.address)} />
            <Line label="Pool reserve" value={isRwa ? liquidityText(row) : EMPTY} />
            {isRwa ? (
              <>
                <Line label="Reserve at NYSE close" value={reserveUsd(asset?.pool?.reserveAtClose)} />
                <Line label="Reserve change since close" value={liquidityChangeText(asset?.pool?.liquidityRatio)} />
                {asset?.issuers?.map((issuer) => (
                  <Line
                    key={issuer.name}
                    label={issuer.name}
                    value={`${usd(issuer.price)} · parity ${plain(issuer.parity, 3)}`}
                  />
                ))}
              </>
            ) : (
              <>
                <Line label="24h volume" value={compactUsd(row.volume24h)} />
                <Line label="Market cap" value={compactUsd(row.marketCap)} />
              </>
            )}
          </Section>

          {isRwa ? (
            <Section
              note="The Solana price is the tokenized print, a proxy for the stock, not the official quote. Trades split the latest Solana swaps into the regular NYSE session and the hours after the close."
              title="NYSE close and trades"
            >
              {asset == null && desk.isPending ? (
                <ScreenerUiLoading label="Loading the session desk…" />
              ) : asset == null && desk.isError ? (
                <ScreenerUiError message={errorText(desk.error)} onRetry={desk.refetch} />
              ) : (
                <>
                  <Line label="NYSE close" value={usd(asset?.sessionClose)} />
                  <Line label="Tokenized price on Solana (proxy)" value={usd(asset?.priceNow)} />
                  <Line label="Gap vs NYSE close" value={signed(asset?.gap)} />
                  <Line label="Issuer spread" value={signed(asset?.paritySpan)} />
                  <Line label="Trades" value={tradesText(asset?.trades)} />
                </>
              )}
            </Section>
          ) : (
            <Section title="Trades">
              <Text style={styles.body}>Trade counts are tracked for tokenized RWA pools only.</Text>
            </Section>
          )}

          {row.risk ? <Text style={styles.caption}>Screener note: {row.risk}</Text> : null}
        </Animated.View>
      ) : null}

      <FollowFeature assetId={row.id} />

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
    </ShellUiPage>
  )
}

function Evidence({ title, lines, tone }: { title: string; lines: string[]; tone: 'emerald' | 'amber' }) {
  const color = tone === 'emerald' ? colors.success : colors.warning
  const shown = lines.length > 0 ? lines : [EMPTY]
  return (
    <View style={[styles.evidence, { borderLeftColor: color }]}>
      <Text style={[styles.evidenceTitle, { color }]}>{title}</Text>
      {shown.map((line, index) => (
        <Text key={`${title}-${index}`} style={styles.evidenceLine}>
          {line}
        </Text>
      ))}
    </View>
  )
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
      {note ? <Text style={styles.caption}>{note}</Text> : null}
    </View>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.line}>
      <Text style={styles.lineLabel}>{label}</Text>
      <Text selectable style={styles.figure}>
        {value}
      </Text>
    </View>
  )
}

const styles = {
  header: { gap: space.xs },
  ticker: { ...typeScale.displayLgMobile, color: colors.onSurface },
  sub: { ...typeScale.bodyMd, color: colors.onSurfaceVariant },
  price: { ...typeScale.monoLg, color: colors.onSurface, marginTop: space.sm },
  move: typeScale.monoSm,
  caption: { ...typeScale.bodySm, color: colors.onSurfaceVariant },
  badges: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: space.xs + 2 },
  card: { ...surfaces.card, gap: space.sm, padding: space.lg },
  kicker: { ...typeScale.labelSm, color: colors.onSurfaceVariant, textTransform: 'uppercase' as const },
  headline: { ...typeScale.headlineMd, color: colors.onSurface },
  split: { gap: space.md - 2 },
  evidence: { ...surfaces.card, borderLeftWidth: 3, gap: space.xs + 2, padding: space.lg },
  evidenceTitle: { ...typeScale.labelSm, textTransform: 'uppercase' as const },
  evidenceLine: { ...typeScale.bodyMd, color: colors.onSurfaceVariant },
  watch: {
    backgroundColor: colors.crimsonSoft,
    borderColor: colors.crimsonLine,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: space.xs + 2,
    padding: space.lg,
  },
  watchLabel: { ...typeScale.labelSm, color: colors.primary, textTransform: 'uppercase' as const },
  watchBody: { ...typeScale.bodyMd, color: colors.onSurface },
  pro: { gap: space.md },
  sectionTitle: { ...typeScale.titleMd, color: colors.onSurface },
  body: { ...typeScale.bodyMd, color: colors.onSurface },
  line: { flexDirection: 'row' as const, gap: space.md, justifyContent: 'space-between' as const },
  lineLabel: { ...typeScale.bodyMd, color: colors.onSurfaceVariant, flex: 1 },
  figure: { ...typeScale.monoMd, color: colors.onSurface, textAlign: 'right' as const },
}
