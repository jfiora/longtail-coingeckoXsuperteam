import { useMemo, useState, useSyncExternalStore } from 'react'
import { FlatList, Pressable, Text, View } from 'react-native'
import { Link } from 'expo-router'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { errorText, useScreener } from '@/features/screener/data-access/api-client'
import { ScreenerUiError, ScreenerUiLoading } from '@/features/screener/ui/screener-ui-state'
import { DEVICE_FOLLOWS, followSnapshot, listFollowed, subscribeFollows } from '@/features/follow/data-access/follow-store'
import { pickDeck } from '@/lib/deck'
import { moveOf, priceText } from '@/lib/screener'
import type { ScreenerRow } from '@/lib/api-types'
import { briefRows, buildVerdict } from '@/lib/verdict'
import { fonts, stanceTone, theme } from '@/theme/theme'
import { TrackRecordDock } from './track-feature-board'

const moveTone = {
  up: theme.emerald,
  down: theme.cobalt,
  flat: theme.neutral,
  none: theme.muted,
} as const

function ReelCard({ row, height, index, total }: { row: ScreenerRow; height: number; index: number; total: number }) {
  const verdict = buildVerdict(row)
  const tone = stanceTone[verdict.stance]
  const move = moveOf(row)
  const proxy = row.universe === 'rwa' || row.source === 'coingecko-spot'

  return (
    <View style={[styles.page, { height }]}>
      <Text style={styles.count}>
        {index + 1} / {total}
      </Text>
      <Text style={styles.ticker}>{row.ticker}</Text>
      <Text numberOfLines={1} style={styles.name}>
        {row.name}
      </Text>
      <View style={[styles.stance, { backgroundColor: tone.bg }]}>
        <Text style={[styles.stanceWord, { color: tone.fg }]}>{verdict.stance}</Text>
      </View>
      <Text style={styles.price}>{priceText(row)}</Text>
      <Text style={[styles.move, { color: moveTone[move.direction] }]}>
        {move.label} {move.value}
      </Text>
      {proxy ? <Text style={styles.proxy}>Tokenized or spot print. Not the official quote.</Text> : null}
      <Text style={styles.watch}>{verdict.watchNow}</Text>
      <Link asChild href={{ pathname: '/screener/[id]', params: { id: row.id } }}>
        <Pressable accessibilityRole="button" style={styles.open}>
          <Text style={styles.openLabel}>Open evidence</Text>
        </Pressable>
      </Link>
      <Text style={styles.hint}>Swipe up for the next asset</Text>
      <Text style={styles.brand}>Data by Coingecko API</Text>
      <Text style={styles.disclaimer}>Not financial advice. Market data for informational verification only.</Text>
    </View>
  )
}

export function TrackFeatureFeed() {
  const wallet = useMobileWallet()
  const insets = useSafeAreaInsets()
  const address = wallet.account ? String(wallet.account.address) : ''
  const followVersion = useSyncExternalStore(subscribeFollows, followSnapshot, followSnapshot)
  const screener = useScreener('all')
  const [pageHeight, setPageHeight] = useState(0)
  const followedIds = useMemo(() => {
    const ids = [...listFollowed(address), ...listFollowed(DEVICE_FOLLOWS)]
    return followVersion >= 0 ? [...new Set(ids)] : ids
  }, [address, followVersion])
  const deck = useMemo(
    () => pickDeck(screener.data?.rows ?? [], followedIds, briefRows(screener.data?.summary, 'all')),
    [screener.data, followedIds],
  )

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <TrackRecordDock />
      <Text style={styles.source}>
        {deck.fromFollows ? 'Your follows' : 'No follows yet. This is today’s brief.'}
      </Text>
      <View style={styles.stage} onLayout={(event) => setPageHeight(event.nativeEvent.layout.height)}>
        {screener.isPending && !screener.data ? <ScreenerUiLoading label="Loading the deck…" /> : null}
        {screener.isError && !screener.data ? (
          <ScreenerUiError message={errorText(screener.error)} onRetry={() => void screener.refetch()} />
        ) : null}
        {screener.data && deck.cards.length === 0 ? (
          <Text style={styles.empty}>No assets to show. Pull the screener once the API answers.</Text>
        ) : null}
        {pageHeight > 0 && deck.cards.length > 0 ? (
          <FlatList
            data={deck.cards}
            decelerationRate="fast"
            getItemLayout={(_data, index) => ({ length: pageHeight, offset: pageHeight * index, index })}
            keyExtractor={(row) => `${row.universe}:${row.id}`}
            pagingEnabled
            renderItem={({ item, index }) => (
              <ReelCard height={pageHeight} index={index} row={item} total={deck.cards.length} />
            )}
            showsVerticalScrollIndicator={false}
            snapToInterval={pageHeight}
          />
        ) : null}
      </View>
    </View>
  )
}

const styles = {
  screen: { backgroundColor: theme.bg, flex: 1 },
  source: { color: theme.slate, fontFamily: fonts.sans, fontSize: 13, paddingHorizontal: 20, paddingVertical: 8 },
  stage: { flex: 1 },
  page: { justifyContent: 'center' as const, paddingHorizontal: 28 },
  count: { color: theme.muted, fontFamily: fonts.mono, fontSize: 12, marginBottom: 12 },
  ticker: { color: theme.ink, fontFamily: fonts.sansBold, fontSize: 48 },
  name: { color: theme.slate, fontFamily: fonts.sans, fontSize: 16, marginTop: 4 },
  stance: { alignSelf: 'flex-start' as const, borderRadius: 8, marginTop: 18, paddingHorizontal: 12, paddingVertical: 6 },
  stanceWord: { fontFamily: fonts.sansBold, fontSize: 16, letterSpacing: 0.4 },
  price: { color: theme.ink, fontFamily: fonts.monoBold, fontSize: 36, marginTop: 22 },
  move: { fontFamily: fonts.mono, fontSize: 16, marginTop: 6 },
  proxy: { color: theme.muted, fontFamily: fonts.sans, fontSize: 13, marginTop: 8 },
  watch: { color: theme.ink, fontFamily: fonts.sans, fontSize: 22, lineHeight: 30, marginTop: 22 },
  open: {
    alignSelf: 'flex-start' as const,
    backgroundColor: theme.crimson,
    borderRadius: 12,
    marginTop: 28,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  openLabel: { color: '#FFFFFF', fontFamily: fonts.sansSemi, fontSize: 15 },
  hint: { color: theme.muted, fontFamily: fonts.sans, fontSize: 13, marginTop: 18 },
  brand: { color: theme.slate, fontFamily: fonts.sansSemi, fontSize: 12, marginTop: 28 },
  disclaimer: { color: theme.muted, fontFamily: fonts.sans, fontSize: 12, marginTop: 4 },
  empty: { color: theme.slate, fontFamily: fonts.sans, fontSize: 16, lineHeight: 24, padding: 28 },
}
