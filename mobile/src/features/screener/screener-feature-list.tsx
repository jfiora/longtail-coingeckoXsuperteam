import { useMemo, useState } from 'react'
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native'
import * as Haptics from 'expo-haptics'

import type { Universe } from '@/lib/api-types'
import { filterRows } from '@/lib/screener'
import { briefRows, stanceCounts } from '@/lib/verdict'
import { fonts, theme } from '@/theme/theme'
import { errorText, useScreener } from './data-access/api-client'
import { ScreenerUiAttribution, ScreenerUiUpdated } from './ui/screener-ui-attribution'
import { ScreenerUiError, ScreenerUiLoading } from './ui/screener-ui-state'
import { ScreenerUiVerdictCard } from './ui/screener-ui-row'

const tabs: { label: string; value: Universe }[] = [
  { label: 'All', value: 'all' },
  { label: 'RWA', value: 'rwa' },
  { label: 'Solana', value: 'solana' },
  { label: 'Majors', value: 'majors' },
]

export function ScreenerFeatureList() {
  const [universe, setUniverse] = useState<Universe>('all')
  const screener = useScreener('all')
  const [pulling, setPulling] = useState(false)
  const onPull = () => {
    setPulling(true)
    void screener.refetch().finally(() => {
      setPulling(false)
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    })
  }
  const rows = useMemo(() => filterRows(screener.data?.rows ?? [], universe), [screener.data, universe])
  const brief = useMemo(() => briefRows(screener.data?.summary, universe), [screener.data, universe])
  const counts = stanceCounts(rows)

  const header = (
    <View style={styles.header}>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {tabs.map((tab) => {
          const selected = tab.value === universe
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              key={tab.value}
              onPress={() => setUniverse(tab.value)}
              style={[styles.tab, selected ? styles.tabOn : styles.tabOff]}
            >
              <Text style={[styles.tabLabel, selected ? styles.tabLabelOn : styles.tabLabelOff]}>{tab.label}</Text>
            </Pressable>
          )
        })}
      </View>
      {screener.data ? (
        <Text style={styles.meta}>
          {rows.length} assets · {counts.BULLISH} bullish · {counts.BEARISH} bearish · {counts.WAIT} wait
          {screener.data.partial ? ' · partial: some sources did not answer' : ''}
        </Text>
      ) : null}
      {screener.data ? <ScreenerUiUpdated refreshing={screener.isFetching} updatedAt={screener.dataUpdatedAt} /> : null}
      {screener.data && screener.isError && !screener.isFetching ? (
        <Text style={styles.saved}>Showing saved data: the refresh failed ({errorText(screener.error)}).</Text>
      ) : null}
      {screener.data ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily brief</Text>
          {brief.length === 0 ? (
            <Text style={styles.meta}>No featured verdict in this view.</Text>
          ) : (
            brief.map((row, index) => (
              <ScreenerUiVerdictCard featured index={index} key={`brief:${row.universe}:${row.id}`} row={row} />
            ))
          )}
        </View>
      ) : null}
      {screener.data ? <Text style={styles.sectionTitle}>Radar</Text> : null}
    </View>
  )

  return (
    <FlatList
      contentContainerStyle={styles.list}
      contentInsetAdjustmentBehavior="automatic"
      data={rows}
      keyExtractor={(row) => `${row.universe}:${row.id}`}
      ListEmptyComponent={
        screener.isPending ? (
          <ScreenerUiLoading label="Scoring RWA pools, Solana tokens, and CoinGecko majors…" />
        ) : screener.isError && !screener.data ? (
          <ScreenerUiError message={errorText(screener.error)} onRetry={() => void screener.refetch()} />
        ) : (
          <Text style={styles.empty}>No assets in this view.</Text>
        )
      }
      ListFooterComponent={
        screener.data ? (
          <ScreenerUiAttribution fetchedAt={screener.data.fetchedAt} updatedAt={screener.dataUpdatedAt} />
        ) : undefined
      }
      ListHeaderComponent={header}
      refreshControl={
        <RefreshControl colors={[theme.crimson]} onRefresh={onPull} refreshing={pulling} tintColor={theme.crimson} />
      }
      renderItem={({ item }) => <ScreenerUiVerdictCard row={item} />}
      style={styles.screen}
    />
  )
}

const styles = {
  screen: { backgroundColor: theme.bg, flex: 1 },
  list: { paddingBottom: 24, paddingHorizontal: 16 },
  header: { gap: 12, paddingBottom: 8, paddingTop: 8 },
  tabs: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 },
  tab: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  tabOn: { backgroundColor: theme.crimson },
  tabOff: { backgroundColor: theme.subtle },
  tabLabel: { fontFamily: fonts.sansSemi, fontSize: 13 },
  tabLabelOn: { color: theme.card },
  tabLabelOff: { color: theme.ink },
  meta: { color: theme.muted, fontFamily: fonts.sans, fontSize: 12 },
  saved: { color: theme.amber, fontFamily: fonts.sans, fontSize: 12 },
  section: { gap: 8 },
  sectionTitle: { color: theme.ink, fontFamily: fonts.sansBold, fontSize: 13, letterSpacing: 0.6 },
  empty: {
    color: theme.muted,
    fontFamily: fonts.sans,
    fontSize: 14,
    paddingVertical: 40,
    textAlign: 'center' as const,
  },
}
