import { useMemo, useState, type ReactNode } from 'react'
import { Linking, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { Link } from 'expo-router'
import { useQueries, useQueryClient } from '@tanstack/react-query'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Haptics from 'expo-haptics'

import { errorText, fetchJson, useScreener } from '@/features/screener/data-access/api-client'
import { ScreenerUiAttribution } from '@/features/screener/ui/screener-ui-attribution'
import { ScreenerUiBadge } from '@/features/screener/ui/screener-ui-badge'
import { ScreenerUiError, ScreenerUiLoading } from '@/features/screener/ui/screener-ui-state'
import type { NewsResponse, ScreenerRow, Universe } from '@/lib/api-types'
import { applyFeedFilters, moodLabel, newsTargets, opportunityRows, sentimentRows, type FeedStance } from '@/lib/digest'
import { plain } from '@/lib/format'
import { moveOf, priceText } from '@/lib/screener'
import { briefRows, buildVerdict, stanceCounts } from '@/lib/verdict'
import { fonts, theme } from '@/theme/theme'

const moveTone = {
  up: theme.emerald,
  down: theme.cobalt,
  flat: theme.neutral,
  none: theme.muted,
} as const

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.kicker}>{title}</Text>
      {note ? <Text style={styles.note}>{note}</Text> : null}
      {children}
    </View>
  )
}

type FeedLens = 'all' | 'news' | 'sentiment' | 'alerts'

const lenses: { label: string; value: FeedLens }[] = [
  { label: 'All', value: 'all' },
  { label: 'News', value: 'news' },
  { label: 'Sentiment', value: 'sentiment' },
  { label: 'Alerts', value: 'alerts' },
]

const markets: { label: string; value: Universe }[] = [
  { label: 'All', value: 'all' },
  { label: 'RWA', value: 'rwa' },
  { label: 'Solana', value: 'solana' },
  { label: 'Majors', value: 'majors' },
]

const reads: { label: string; value: FeedStance }[] = [
  { label: 'All', value: 'all' },
  { label: 'Bullish', value: 'BULLISH' },
  { label: 'Bearish', value: 'BEARISH' },
  { label: 'Wait', value: 'WAIT' },
]

function ChipRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { label: string; value: T }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <View style={styles.filter}>
      <Text style={styles.filterLabel}>{label}</Text>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {options.map((option) => {
          const selected = option.value === value
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              key={option.value}
              onPress={() => onChange(option.value)}
              style={[styles.tab, selected ? styles.tabOn : styles.tabOff]}
            >
              <Text style={[styles.tabLabel, selected ? styles.tabLabelOn : styles.tabLabelOff]}>{option.label}</Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

function AlertCard({ row }: { row: ScreenerRow }) {
  const verdict = buildVerdict(row)
  const move = moveOf(row)
  const analysis = verdict.supports[0] ?? verdict.watchNow
  return (
    <Link asChild href={{ pathname: '/screener/[id]', params: { id: row.id } }}>
      <Pressable accessibilityRole="button" style={styles.card}>
        <View style={styles.row}>
          <View style={styles.identity}>
            <Text style={styles.ticker}>{row.ticker}</Text>
            <Text numberOfLines={1} style={styles.name}>
              {row.name}
            </Text>
          </View>
          <ScreenerUiBadge stance={verdict.stance} />
        </View>
        <Text style={styles.price}>{priceText(row)}</Text>
        <Text style={[styles.move, { color: moveTone[move.direction] }]}>
          {move.label} {move.value}
        </Text>
        <Text style={styles.analysis}>{analysis}</Text>
        <Text style={styles.watch}>{verdict.watchNow}</Text>
      </Pressable>
    </Link>
  )
}

export function FeedFeature() {
  const insets = useSafeAreaInsets()
  const client = useQueryClient()
  const screener = useScreener('all')
  const [pulling, setPulling] = useState(false)
  const [lens, setLens] = useState<FeedLens>('all')
  const [universe, setUniverse] = useState<Universe>('all')
  const [stance, setStance] = useState<FeedStance>('all')
  const rows = useMemo(
    () => applyFeedFilters(screener.data?.rows ?? [], universe, stance),
    [screener.data, universe, stance],
  )
  const alerts = useMemo(() => opportunityRows(rows), [rows])
  const sentiment = useMemo(() => sentimentRows(rows), [rows])
  const counts = stanceCounts(rows)
  const targets = useMemo(
    () => newsTargets([...alerts, ...applyFeedFilters(briefRows(screener.data?.summary, universe), 'all', stance)]),
    [alerts, screener.data?.summary, universe, stance],
  )
  const showNews = lens === 'all' || lens === 'news'
  const showSentiment = lens === 'all' || lens === 'sentiment'
  const showAlerts = lens === 'all' || lens === 'alerts'
  const news = useQueries({
    queries: targets.map((target) => ({
      queryKey: ['api', `/news?coin=${target.coinId}`],
      queryFn: () => fetchJson<NewsResponse>(`/news?coin=${encodeURIComponent(target.coinId)}`),
      staleTime: 5 * 60_000,
    })),
  })

  const onPull = () => {
    setPulling(true)
    void Promise.all([screener.refetch(), client.invalidateQueries({ queryKey: ['api'] })]).finally(() => {
      setPulling(false)
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    })
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.list, { paddingTop: insets.top + 12 }]}
      refreshControl={
        <RefreshControl colors={[theme.crimson]} onRefresh={onPull} refreshing={pulling} tintColor={theme.crimson} />
      }
      style={styles.screen}
    >
      <Text style={styles.title}>Feed</Text>
      <Text style={styles.lead}>Headlines, sentiment, and reads that left WAIT.</Text>
      <View style={styles.filters}>
        <ChipRow label="Show" onChange={setLens} options={lenses} value={lens} />
        <ChipRow label="Market" onChange={setUniverse} options={markets} value={universe} />
        <ChipRow label="Read" onChange={setStance} options={reads} value={stance} />
      </View>

      {screener.isPending && !screener.data ? <ScreenerUiLoading label="Loading headlines and reads…" /> : null}
      {screener.isError && !screener.data ? (
        <ScreenerUiError message={errorText(screener.error)} onRetry={() => void screener.refetch()} />
      ) : null}

      {screener.data ? (
        <>
          {showNews ? (
          <Section note="CoinGecko headlines for the strongest reads. Open a story to leave the app." title="News">
            {targets.length === 0 ? <Text style={styles.empty}>No coin in this filter has a headline id.</Text> : null}
            {targets.map((target, index) => {
              const query = news[index]
              const mood = query?.data?.mood
              const headlines = query?.data?.headlines ?? []
              return (
                <View key={target.coinId} style={styles.card}>
                  <Text style={styles.ticker}>{target.ticker}</Text>
                  {query?.isPending ? <Text style={styles.note}>Loading headlines…</Text> : null}
                  {query?.isError ? <Text style={styles.note}>Headlines did not load.</Text> : null}
                  {mood && mood.total > 0 ? (
                    <Text style={styles.note}>
                      {moodLabel(mood.verdict)} · {mood.up} up · {mood.down} down
                    </Text>
                  ) : null}
                  {query?.isSuccess && headlines.length === 0 ? (
                    <Text style={styles.note}>No headlines.</Text>
                  ) : null}
                  {headlines.map((item) => (
                    <Pressable
                      accessibilityRole="link"
                      key={item.url}
                      onPress={() => {
                        if (item.url.startsWith('https://')) void Linking.openURL(item.url)
                      }}
                    >
                      <Text style={styles.headline}>{item.title}</Text>
                      <Text style={styles.note}>
                        {item.source}
                        {item.postedAt ? ` · ${item.postedAt}` : ''}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )
            })}
          </Section>
          ) : null}

          {showSentiment ? (
          <Section
            note={`${counts.BULLISH} bullish · ${counts.BEARISH} bearish · ${counts.WAIT} wait. The weight is part of the conviction score.`}
            title="Sentiment"
          >
            {sentiment.length === 0 ? <Text style={styles.empty}>No sentiment weight in this filter.</Text> : null}
            {sentiment.map((row) => {
              const verdict = buildVerdict(row)
              return (
                <Link asChild href={{ pathname: '/screener/[id]', params: { id: row.id } }} key={row.id}>
                  <Pressable accessibilityRole="button" style={styles.card}>
                    <View style={styles.row}>
                      <Text style={styles.ticker}>{row.ticker}</Text>
                      <ScreenerUiBadge stance={verdict.stance} />
                    </View>
                    <Text style={styles.analysis}>Sentiment weight {plain(row.conviction.sentimentComponent, 0)}</Text>
                  </Pressable>
                </Link>
              )
            })}
          </Section>
          ) : null}

          {showAlerts ? (
          <Section note="A bullish or bearish read, with the line that supports it." title="Opportunity alerts">
            {alerts.length === 0 ? (
              <Text style={styles.empty}>No bullish or bearish read in this filter.</Text>
            ) : null}
            {alerts.map((row) => (
              <AlertCard key={`${row.universe}:${row.id}`} row={row} />
            ))}
          </Section>
          ) : null}

          <ScreenerUiAttribution fetchedAt={screener.data.fetchedAt} updatedAt={screener.dataUpdatedAt} />
        </>
      ) : null}
    </ScrollView>
  )
}

const styles = {
  screen: { backgroundColor: theme.bg, flex: 1 },
  list: { paddingBottom: 28, paddingHorizontal: 16 },
  title: { color: theme.ink, fontFamily: fonts.sansBold, fontSize: 32 },
  lead: { color: theme.slate, fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, marginTop: 6 },
  filters: { gap: 12, marginTop: 16 },
  filter: { gap: 6 },
  filterLabel: { color: theme.muted, fontFamily: fonts.sansSemi, fontSize: 12 },
  tabs: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 },
  tab: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  tabOn: { backgroundColor: theme.crimson },
  tabOff: { backgroundColor: theme.subtle },
  tabLabel: { fontFamily: fonts.sansSemi, fontSize: 13 },
  tabLabelOn: { color: theme.card },
  tabLabelOff: { color: theme.ink },
  section: { gap: 8, marginTop: 22 },
  kicker: { color: theme.crimson, fontFamily: fonts.sansBold, fontSize: 13, letterSpacing: 0.4 },
  note: { color: theme.muted, fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
  empty: { color: theme.slate, fontFamily: fonts.sans, fontSize: 15, lineHeight: 22 },
  card: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  row: { alignItems: 'center' as const, flexDirection: 'row' as const, justifyContent: 'space-between' as const },
  identity: { flex: 1, gap: 2, marginRight: 8 },
  ticker: { color: theme.ink, fontFamily: fonts.sansBold, fontSize: 18 },
  name: { color: theme.slate, fontFamily: fonts.sans, fontSize: 13 },
  price: { color: theme.ink, fontFamily: fonts.monoBold, fontSize: 22 },
  move: { fontFamily: fonts.mono, fontSize: 13 },
  analysis: { color: theme.ink, fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, marginTop: 4 },
  watch: { color: theme.slate, fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
  headline: { color: theme.ink, fontFamily: fonts.sansSemi, fontSize: 15, lineHeight: 21, marginTop: 8 },
}
