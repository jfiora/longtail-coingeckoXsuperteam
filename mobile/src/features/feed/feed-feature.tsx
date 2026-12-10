import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Haptics from 'expo-haptics'
import { useMobileWallet } from '@wallet-ui/react-native-kit'

import { listSavedCalls } from '@/features/call/data-access/social-client'
import { ChairmanFlame } from '@/features/design/ui/chairman-flame'
import { CyberDotsBackdrop, DaylightCard, SheenSweep, WaxSealBadge } from '@/features/design/ui/macro-brand-lockup'
import { ReceiptDetailModal } from '@/features/design/ui/receipt-detail-modal'
import { ShareReceiptModal } from '@/features/design/ui/share-receipt-modal'
import { errorText, fetchJson, useScreener } from '@/features/screener/data-access/api-client'
import { ScreenerUiAttribution } from '@/features/screener/ui/screener-ui-attribution'
import { ScreenerUiBadge } from '@/features/screener/ui/screener-ui-badge'
import { ScreenerUiError, ScreenerUiLoading } from '@/features/screener/ui/screener-ui-state'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import {
  computeCallDelta,
  fetchAddressCalls,
  fetchCall,
  formatBandPct,
  resultLabel,
  shownPrice,
  sideLabel,
  whenText,
  type StoredCall,
} from '@/lib/call'
import { SOCIAL_BASE_URL } from '@/lib/config'
import { applyFeedFilters, moodLabel, newsTargets, opportunityRows } from '@/lib/digest'
import { EMPTY, signed } from '@/lib/format'
import { moveOf, priceText } from '@/lib/screener'
import { fetchFeed } from '@/lib/track'
import { briefRows, buildVerdict } from '@/lib/verdict'
import { colors, fonts, radii } from '@/theme/theme'

/**
 * Calls (Sealed Ledger & Live Feed) Screen adapted from CallsView.tsx:
 * Sticky header with Chairman Flame (stamp), Open vs Resolved pill switcher,
 * user's open onchain calls, active opportunity setups, featured resolved Form 8-K receipt,
 * CoinGecko headlines, and ReceiptDetailModal / ShareReceiptModal studio triggers.
 */
export function FeedFeature() {
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const client = useQueryClient()
  const wallet = useMobileWallet()
  const account = wallet.account
  const address = account ? String(account.address) : ''

  const [activeTab, setActiveTab] = useState<'open' | 'resolved'>('open')
  const [pulling, setPulling] = useState(false)
  const [inspectCall, setInspectCall] = useState<StoredCall | null>(null)
  const [shareCall, setShareCall] = useState<StoredCall | null>(null)

  const screener = useScreener('all')
  const socialEnabled = SOCIAL_BASE_URL != null

  const feedQuery = useQuery({
    queryKey: ['social-feed', SOCIAL_BASE_URL],
    enabled: socialEnabled,
    queryFn: () => fetchFeed(SOCIAL_BASE_URL as string),
  })

  const addressCallsQuery = useQuery({
    queryKey: ['social-address-calls', SOCIAL_BASE_URL, address],
    enabled: socialEnabled && Boolean(address),
    queryFn: () => fetchAddressCalls(SOCIAL_BASE_URL as string, address, 'all'),
  })

  const savedEntries = useMemo(() => (address ? listSavedCalls(address) : []), [address])
  const myCallsQueries = useQueries({
    queries: savedEntries
      .filter((entry) => !(addressCallsQuery.data ?? []).some((c) => c.id === entry.id))
      .map((entry) => ({
        queryKey: ['social-call', SOCIAL_BASE_URL, entry.id],
        enabled: socialEnabled,
        queryFn: () => fetchCall(SOCIAL_BASE_URL as string, entry.id),
      })),
  })

  const myCalls = useMemo(() => {
    const byId = new Map<string, StoredCall>()
    for (const c of addressCallsQuery.data ?? []) byId.set(c.id, c)
    for (const q of myCallsQueries) {
      if (q.data) byId.set(q.data.id, q.data)
    }
    return [...byId.values()].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
  }, [addressCallsQuery.data, myCallsQueries])
  const myOpenCalls = useMemo(() => myCalls.filter((c) => c.result == null), [myCalls])
  const resolvedCalls = useMemo(() => feedQuery.data ?? [], [feedQuery.data])
  const featuredResolved = resolvedCalls[0] ?? null

  const rows = useMemo(() => applyFeedFilters(screener.data?.rows ?? [], 'all', 'all'), [screener.data])
  const alerts = useMemo(
    () => [...opportunityRows(rows)].sort((a, b) => (a.universe === 'rwa' ? 0 : 1) - (b.universe === 'rwa' ? 0 : 1)),
    [rows],
  )
  const newsTargetsList = useMemo(
    () => newsTargets([...alerts, ...briefRows(screener.data?.summary, 'all')]),
    [alerts, screener.data?.summary],
  )
  const newsQueries = useQueries({
    queries: newsTargetsList.map((target) => ({
      queryKey: ['api', `/news?coin=${target.coinId}`],
      queryFn: () =>
        fetchJson<{
          headlines: { title: string; url: string; source: string; postedAt: string }[]
          mood: { verdict: 'fomo' | 'fud' | 'neutral'; total: number; up: number; down: number }
        }>(`/news?coin=${encodeURIComponent(target.coinId)}`),
      staleTime: 5 * 60_000,
    })),
  })

  const priceByAsset = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of rows) {
      if (r.price != null) map.set(r.id, r.price)
    }
    return map
  }, [rows])

  const onPull = () => {
    setPulling(true)
    void Promise.all([
      screener.refetch(),
      client.invalidateQueries({ queryKey: ['social-feed'] }),
      client.invalidateQueries({ queryKey: ['social-address-calls'] }),
      client.invalidateQueries({ queryKey: ['social-call'] }),
    ]).finally(() => {
      setPulling(false)
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    })
  }

  return (
    <View style={styles.screen}>
      <CyberDotsBackdrop />

      {/* Sticky Header */}
      <View style={[styles.stickyHeader, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <ChairmanFlame size="md" variant="stamp" />
            <View>
              <Text style={styles.headerTitle}>Theses</Text>
              <Text style={styles.headerSub}>{resolvedCalls.length} resolved · Paper Audit</Text>
            </View>
          </View>
          <View style={styles.handlePill}>
            <Text style={styles.handleText}>{address ? ellipsify(address, 4) : 'Paper Desk'}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollBody, { paddingBottom: insets.bottom + 116 }]}
        refreshControl={
          <RefreshControl
            colors={[colors.crimson]}
            onRefresh={onPull}
            refreshing={pulling}
            tintColor={colors.crimson}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Segmented Open vs Resolved Switcher */}
        <View accessibilityRole="tablist" style={styles.tabTrack}>
          {(
            [
              { id: 'open', label: `Open & Setups (${myOpenCalls.length})` },
              { id: 'resolved', label: `Resolved (${resolvedCalls.length})` },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id
            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={[styles.tabPill, active ? styles.tabPillActive : null]}
              >
                <Text style={[styles.tabLabel, active ? styles.tabLabelActive : styles.tabLabelIdle]}>{tab.label}</Text>
              </Pressable>
            )
          })}
        </View>

        {activeTab === 'open' ? (
          <View style={styles.stack}>
            {/* User's Open Calls */}
            {myOpenCalls.map((call) => {
              const mark = priceByAsset.get(call.asset) ?? null
              const pnl = computeCallDelta(call, mark)
              const bandMeta = call.side === 'range' && call.bandPct ? ` ${formatBandPct(call.bandPct)}` : ''
              return (
                <DaylightCard crimsonBorder key={call.id} style={styles.openCard}>
                  <View style={styles.openTop}>
                    <View style={styles.liveRow}>
                      <View style={styles.liveDot} />
                      <Text style={styles.openTitle}>
                        ${call.asset.toUpperCase()} · {sideLabel(call.side)}
                        {bandMeta}
                      </Text>
                    </View>
                    <Text style={styles.openExpiry}>
                      {call.horizon.toUpperCase()} · {whenText(call.expiresAt)}
                    </Text>
                  </View>

                  <View style={styles.pnlRow}>
                    <View>
                      <Text style={styles.pnlKicker}>LIVE MARK PNL</Text>
                      <Text
                        style={[
                          styles.pnlBig,
                          {
                            color: pnl == null ? colors.onSurfaceVariant : pnl >= 0 ? colors.success : colors.primary,
                          },
                        ]}
                      >
                        {pnl != null ? signed(pnl) : EMPTY}
                      </Text>
                    </View>
                    <View style={styles.markCol}>
                      <Text style={styles.markLine}>Sealed {shownPrice(call.price)}</Text>
                      <Text style={styles.markLine}>Mark {shownPrice(mark)}</Text>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <Pressable onPress={() => setInspectCall(call)}>
                      <Text style={styles.memoLink}>Memo {ellipsify(call.tx, 4)} ↗</Text>
                    </Pressable>
                    <Pressable onPress={() => setShareCall(call)} style={styles.shareIconBtn}>
                      <MaterialIcons color={colors.primary} name="ios-share" size={16} />
                    </Pressable>
                  </View>
                </DaylightCard>
              )
            })}

            {myOpenCalls.length === 0 ? (
              <DaylightCard style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No open theses sealed yet</Text>
                <Text style={styles.emptySub}>
                  Tap any asset on Tape or below to seal a 15m–24h paper thesis on Solana Devnet.
                </Text>
              </DaylightCard>
            ) : null}

            {/* Featured Resolved Receipt */}
            {featuredResolved ? (
              <DaylightCard crimsonBorder style={styles.featuredCard}>
                <SheenSweep />
                <View style={styles.featuredTop}>
                  <View style={styles.featuredLeft}>
                    <Text style={styles.featuredHandle}>{ellipsify(featuredResolved.address, 4)} · Verified</Text>
                    <Text style={styles.featuredAsset}>
                      ${featuredResolved.asset.toUpperCase()} · {sideLabel(featuredResolved.side)}
                    </Text>
                  </View>
                  <WaxSealBadge
                    label={resultLabel(featuredResolved.result).toUpperCase()}
                    tone={
                      featuredResolved.result === 'loss'
                        ? 'miss'
                        : featuredResolved.result === 'flat'
                          ? 'flat'
                          : 'success'
                    }
                  />
                </View>

                <View style={styles.receiptGrid}>
                  <View style={styles.gridCol}>
                    <Text style={styles.gridLabel}>SEALED</Text>
                    <Text style={styles.gridVal}>{shownPrice(featuredResolved.price)}</Text>
                  </View>
                  <View style={styles.gridCol}>
                    <Text style={styles.gridLabel}>EXPIRY</Text>
                    <Text style={styles.gridVal}>{shownPrice(featuredResolved.resolvePrice)}</Text>
                  </View>
                  <View style={[styles.gridCol, styles.alignEnd]}>
                    <Text style={styles.gridLabel}>RESULT</Text>
                    <Text
                      style={[
                        styles.gridVal,
                        { color: featuredResolved.result === 'win' ? colors.success : colors.primary },
                      ]}
                    >
                      {resultLabel(featuredResolved.result).toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.featuredActions}>
                  <Pressable onPress={() => setShareCall(featuredResolved)} style={styles.primaryCta}>
                    <MaterialIcons color="#FFFFFF" name="ios-share" size={17} />
                    <Text style={styles.primaryCtaText}>Share Proof</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => router.push({ pathname: '/screener/[id]', params: { id: featuredResolved.asset } })}
                    style={styles.secondaryCta}
                  >
                    <Text style={styles.secondaryCtaText}>Open Evidence</Text>
                  </Pressable>
                </View>
              </DaylightCard>
            ) : null}

            {/* Opportunity Alerts from Live Screener */}
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Opportunity Alerts</Text>
              <Text style={styles.sectionHint}>TAP FOR EVIDENCE</Text>
            </View>

            {screener.isPending && !screener.data ? (
              <ScreenerUiLoading label="Loading live setups…" />
            ) : screener.isError && !screener.data ? (
              <ScreenerUiError message={errorText(screener.error)} onRetry={() => void screener.refetch()} />
            ) : (
              alerts.map((row) => {
                const verdict = buildVerdict(row)
                const move = moveOf(row)
                return (
                  <Pressable
                    key={`${row.universe}:${row.id}`}
                    onPress={() => router.push({ pathname: '/screener/[id]', params: { id: row.id } })}
                  >
                    <DaylightCard style={styles.alertCard}>
                      <View style={styles.alertTop}>
                        <View style={styles.alertLeft}>
                          <Text style={styles.alertTicker}>${row.ticker}</Text>
                          <Text numberOfLines={1} style={styles.alertName}>
                            {row.name}
                          </Text>
                        </View>
                        <ScreenerUiBadge stance={verdict.stance} />
                      </View>
                      <View style={styles.alertMid}>
                        <Text style={styles.alertPrice}>{priceText(row)}</Text>
                        <Text
                          style={[
                            styles.alertMove,
                            {
                              color:
                                move.direction === 'up'
                                  ? colors.success
                                  : move.direction === 'down'
                                    ? colors.primary
                                    : colors.onSurfaceVariant,
                            },
                          ]}
                        >
                          {move.label} {move.value}
                        </Text>
                      </View>
                      <Text style={styles.alertWatch}>{verdict.watchNow}</Text>
                    </DaylightCard>
                  </Pressable>
                )
              })
            )}

            {/* CoinGecko Headlines */}
            {newsTargetsList.length > 0 ? (
              <View style={styles.stack}>
                <View style={styles.sectionHead}>
                  <Text style={styles.sectionTitle}>CoinGecko Headlines</Text>
                  <Text style={styles.sectionHint}>LIVE WIRE</Text>
                </View>
                {newsTargetsList.map((target, idx) => {
                  const q = newsQueries[idx]
                  const headlines = q?.data?.headlines ?? []
                  const mood = q?.data?.mood
                  if (!q?.isPending && headlines.length === 0) return null
                  return (
                    <DaylightCard key={target.coinId} style={styles.newsCard}>
                      <View style={styles.newsTop}>
                        <Text style={styles.alertTicker}>${target.ticker}</Text>
                        {mood && mood.total > 0 ? (
                          <Text style={styles.newsMood}>
                            {moodLabel(mood.verdict)} · {mood.up}↑ {mood.down}↓
                          </Text>
                        ) : null}
                      </View>
                      {q?.isPending ? <Text style={styles.emptySub}>Loading headlines…</Text> : null}
                      {headlines.slice(0, 2).map((h) => (
                        <Pressable
                          key={h.url}
                          onPress={() => {
                            if (h.url.startsWith('https://')) void Linking.openURL(h.url)
                          }}
                          style={styles.headlineItem}
                        >
                          <Text style={styles.headlineTitle}>{h.title}</Text>
                          <Text style={styles.headlineMeta}>
                            {h.source}
                            {h.postedAt ? ` · ${h.postedAt}` : ''}
                          </Text>
                        </Pressable>
                      ))}
                    </DaylightCard>
                  )
                })}
              </View>
            ) : null}
          </View>
        ) : (
          /* Resolved History Tab */
          <View style={styles.stack}>
            {!socialEnabled ? (
              <DaylightCard style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Social service not configured</Text>
                <Text style={styles.emptySub}>Set EXPO_PUBLIC_SOCIAL_URL to view sealed Devnet calls.</Text>
              </DaylightCard>
            ) : feedQuery.isPending ? (
              <ScreenerUiLoading label="Loading sealed calls…" />
            ) : resolvedCalls.length === 0 ? (
              <DaylightCard style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No resolved calls yet</Text>
                <Text style={styles.emptySub}>Resolved paper theses appear here automatically.</Text>
              </DaylightCard>
            ) : (
              resolvedCalls.map((call) => {
                const isWin = call.result === 'win'
                const pnl = computeCallDelta(call, null)
                return (
                  <DaylightCard key={call.id} style={styles.historyRow}>
                    <Pressable onPress={() => setInspectCall(call)} style={styles.historyLeft}>
                      <Text style={styles.historyTitle}>
                        ${call.asset.toUpperCase()} · {sideLabel(call.side)}
                      </Text>
                      <Text style={styles.historyMeta}>
                        {whenText(call.at)} · Memo {ellipsify(call.tx, 4)}
                      </Text>
                    </Pressable>
                    <View style={styles.historyRight}>
                      <View style={styles.alignEnd}>
                        <Text style={[styles.historyOutcome, { color: isWin ? colors.success : colors.primary }]}>
                          {resultLabel(call.result).toUpperCase()}
                        </Text>
                        <Text
                          style={[
                            styles.historyPnl,
                            { color: pnl != null && pnl >= 0 ? colors.success : colors.primary },
                          ]}
                        >
                          {pnl != null ? signed(pnl) : EMPTY}
                        </Text>
                      </View>
                      <Pressable onPress={() => setShareCall(call)} style={styles.shareCircle}>
                        <MaterialIcons color={colors.primary} name="ios-share" size={16} />
                      </Pressable>
                    </View>
                  </DaylightCard>
                )
              })
            )}
          </View>
        )}

        {screener.data ? (
          <ScreenerUiAttribution fetchedAt={screener.data.fetchedAt} updatedAt={screener.dataUpdatedAt} />
        ) : null}
      </ScrollView>

      <ReceiptDetailModal
        call={inspectCall}
        markPrice={inspectCall ? (priceByAsset.get(inspectCall.asset) ?? null) : null}
        onClose={() => setInspectCall(null)}
        onOpenEvidence={(assetId) => router.push({ pathname: '/screener/[id]', params: { id: assetId } })}
        onShareCard={(c) => setShareCall(c)}
        visible={inspectCall != null}
      />

      <ShareReceiptModal
        call={shareCall}
        markPrice={shareCall ? (priceByAsset.get(shareCall.asset) ?? null) : null}
        onClose={() => setShareCall(null)}
        onOpenEvidence={(assetId) => router.push({ pathname: '/screener/[id]', params: { id: assetId } })}
        visible={shareCall != null}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  alertCard: { gap: 6 },
  alertLeft: { flex: 1, flexDirection: 'row', gap: 8, alignItems: 'baseline' },
  alertMid: { alignItems: 'baseline', flexDirection: 'row', gap: 10 },
  alertMove: { fontFamily: fonts.mono, fontSize: 11.5, fontVariant: ['tabular-nums'] },
  alertName: { color: colors.onSurfaceVariant, flex: 1, fontFamily: fonts.body, fontSize: 12 },
  alertPrice: { color: colors.onSurface, fontFamily: fonts.monoBold, fontSize: 18, fontVariant: ['tabular-nums'] },
  alertTicker: { color: colors.onSurface, fontFamily: fonts.display, fontSize: 17 },
  alertTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  alertWatch: { color: colors.onSurfaceVariant, fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18 },
  alignEnd: { alignItems: 'flex-end' },
  cardFooter: {
    alignItems: 'center',
    borderTopColor: colors.hairline,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  emptyCard: { alignItems: 'center', gap: 4, paddingVertical: 22 },
  emptySub: { color: colors.onSurfaceVariant, fontFamily: fonts.body, fontSize: 12.5, textAlign: 'center' },
  emptyTitle: { color: colors.onSurface, fontFamily: fonts.displaySemi, fontSize: 15.5 },
  featuredActions: {
    borderTopColor: colors.hairline,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 10,
    paddingTop: 12,
  },
  featuredAsset: { color: colors.onSurface, fontFamily: fonts.display, fontSize: 20, marginTop: 2 },
  featuredCard: { gap: 12, overflow: 'hidden' },
  featuredHandle: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 11 },
  featuredLeft: { flex: 1 },
  featuredTop: { alignItems: 'center', flexDirection: 'row', gap: 10, justifyContent: 'space-between' },
  gridCol: { flex: 1, gap: 2 },
  gridLabel: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 9.5 },
  gridVal: { color: colors.onSurface, fontFamily: fonts.monoBold, fontSize: 13.5, fontVariant: ['tabular-nums'] },
  handlePill: {
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: colors.hairline,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  handleText: { color: colors.onSurface, fontFamily: fonts.mono, fontSize: 11 },
  headerLeft: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  headerRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  headerSub: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 11 },
  headerTitle: { color: colors.onSurface, fontFamily: fonts.display, fontSize: 19 },
  headlineItem: { borderTopColor: colors.hairline, borderTopWidth: 1, gap: 3, paddingTop: 8 },
  headlineMeta: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 10.5 },
  headlineTitle: { color: colors.onSurface, fontFamily: fonts.displaySemi, fontSize: 14, lineHeight: 19 },
  historyLeft: { flex: 1, gap: 2 },
  historyMeta: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 10.5 },
  historyOutcome: { fontFamily: fonts.labelBold, fontSize: 10.5 },
  historyPnl: { fontFamily: fonts.monoBold, fontSize: 14, fontVariant: ['tabular-nums'] },
  historyRight: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  historyRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', padding: 13 },
  historyTitle: { color: colors.onSurface, fontFamily: fonts.displaySemi, fontSize: 15 },
  liveDot: { backgroundColor: colors.success, borderRadius: 999, height: 8, width: 8 },
  liveRow: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  markCol: { alignItems: 'flex-end', gap: 2 },
  markLine: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 11, fontVariant: ['tabular-nums'] },
  memoLink: { color: colors.primary, fontFamily: fonts.monoBold, fontSize: 11 },
  newsCard: { gap: 10 },
  newsMood: { color: colors.primary, fontFamily: fonts.monoBold, fontSize: 11 },
  newsTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  openCard: { gap: 10 },
  openExpiry: { color: colors.primary, fontFamily: fonts.mono, fontSize: 10.5 },
  openTitle: { color: colors.onSurface, fontFamily: fonts.display, fontSize: 17 },
  openTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  pnlBig: { fontFamily: fonts.monoBold, fontSize: 28, fontVariant: ['tabular-nums'], lineHeight: 32 },
  pnlKicker: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 10 },
  pnlRow: { alignItems: 'baseline', flexDirection: 'row', justifyContent: 'space-between' },
  primaryCta: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    boxShadow: '0 6px 16px rgba(147, 0, 25, 0.22)',
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 10,
  },
  primaryCtaText: { color: '#FFFFFF', fontFamily: fonts.labelBold, fontSize: 13.5 },
  receiptGrid: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.base,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  screen: { backgroundColor: colors.background, flex: 1 },
  scrollBody: { gap: 14, paddingHorizontal: 16, paddingTop: 14 },
  secondaryCta: {
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: colors.hairline,
    borderRadius: radii.full,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  secondaryCtaText: { color: colors.onSurface, fontFamily: fonts.labelBold, fontSize: 13.5 },
  sectionHead: { alignItems: 'baseline', flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  sectionHint: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 10.5 },
  sectionTitle: { color: colors.onSurface, fontFamily: fonts.displaySemi, fontSize: 16 },
  shareCircle: {
    alignItems: 'center',
    backgroundColor: colors.crimsonSoft,
    borderRadius: 999,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  shareIconBtn: {
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLow,
    borderColor: colors.hairline,
    borderRadius: 999,
    borderWidth: 1,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  stack: { gap: 12 },
  stickyHeader: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomColor: colors.hairline,
    borderBottomWidth: 1,
    paddingBottom: 11,
    paddingHorizontal: 16,
  },
  tabLabel: { fontFamily: fonts.labelBold, fontSize: 13 },
  tabLabelActive: { color: colors.primary },
  tabLabelIdle: { color: colors.onSurfaceVariant },
  tabPill: { alignItems: 'center', borderRadius: radii.full, flex: 1, paddingVertical: 8 },
  tabPillActive: {
    backgroundColor: colors.surfaceContainerLowest,
    boxShadow: '0 2px 6px rgba(147, 0, 25, 0.08)',
  },
  tabTrack: {
    backgroundColor: colors.surfaceContainer,
    borderColor: colors.hairline,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 4,
    padding: 4,
  },
})
