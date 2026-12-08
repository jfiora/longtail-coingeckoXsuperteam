import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useEffect, useMemo, useState } from 'react'
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

import type { ScreenerRow } from '@/lib/api-types'
import { EMPTY } from '@/lib/format'
import { liquidityText, moveOf, priceText } from '@/lib/screener'
import { colors, fonts, radii } from '@/theme/theme'
import { ChairmanFlame } from './chairman-flame'
import { CyberDotsBackdrop, DaylightCard, SheenSweep } from './macro-brand-lockup'

/**
 * Scan Mint / Directory Lookup Modal matching ScanMintModal.tsx:
 * Animated crimson scan-line viewfinder with corner reticles, Chairman Flame,
 * recent asset chips, paste/search input, and detected token preview card.
 */
export function ScanMintModal({
  visible,
  rows,
  onClose,
  onSelectAsset,
}: {
  visible: boolean
  rows: ScreenerRow[]
  onClose: () => void
  onSelectAsset: (id: string) => void
}) {
  const reduced = useReducedMotion()
  const [flashOn, setFlashOn] = useState(false)
  const [showPaste, setShowPaste] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const scanY = useSharedValue(0)
  useEffect(() => {
    if (!visible || reduced) return
    scanY.value = withRepeat(
      withSequence(
        withTiming(176, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    )
  }, [reduced, scanY, visible])

  const scanStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanY.value }],
  }))

  const recentRows = useMemo(
    () => [...rows].sort((a, b) => (a.universe === 'rwa' ? 0 : 1) - (b.universe === 'rwa' ? 0 : 1)).slice(0, 6),
    [rows],
  )

  const detectedRow = useMemo(() => {
    if (rows.length === 0) return null
    const q = query.trim().toLowerCase()
    if (q) {
      const hit = rows.find(
        (r) =>
          r.ticker.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          (r.poolAddress ?? '').toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q),
      )
      if (hit) return hit
    }
    if (selectedId) {
      const found = rows.find((r) => r.id === selectedId)
      if (found) return found
    }
    return rows[0]
  }, [query, rows, selectedId])

  function handleCycleNext() {
    if (rows.length === 0) return
    const curIdx = detectedRow ? rows.findIndex((r) => r.id === detectedRow.id) : -1
    const next = rows[(curIdx + 1) % rows.length]
    setSelectedId(next.id)
    setQuery('')
  }

  const move = detectedRow ? moveOf(detectedRow) : null

  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.backdrop}>
        <View style={styles.container}>
          <CyberDotsBackdrop />

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Pressable accessibilityLabel="Back to Tape" onPress={onClose} style={styles.roundBtn}>
                <MaterialIcons color={colors.onSurface} name="arrow-back" size={18} />
              </Pressable>
              <View>
                <Text style={styles.title}>Scan Mint</Text>
                <Text style={styles.subtitle}>SOLANA SPL · 3s CHECK</Text>
              </View>
            </View>

            <Pressable
              accessibilityLabel="Toggle viewfinder flash"
              onPress={() => setFlashOn((v) => !v)}
              style={[styles.roundBtn, flashOn ? styles.flashOn : null]}
            >
              <MaterialIcons
                color={flashOn ? colors.onPrimary : colors.onSurface}
                name={flashOn ? 'flashlight-off' : 'flashlight-on'}
                size={19}
              />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {/* Frosted Viewfinder */}
            <Pressable
              accessibilityLabel="Tap viewfinder to cycle tracked tokens"
              onPress={handleCycleNext}
              style={[
                styles.viewfinder,
                { backgroundColor: flashOn ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.68)' },
              ]}
            >
              <Animated.View pointerEvents="none" style={[styles.scanLaser, scanStyle]} />
              <View pointerEvents="none" style={[styles.reticle, styles.reticleTL]} />
              <View pointerEvents="none" style={[styles.reticle, styles.reticleTR]} />
              <View pointerEvents="none" style={[styles.reticle, styles.reticleBL]} />
              <View pointerEvents="none" style={[styles.reticle, styles.reticleBR]} />

              <ChairmanFlame size="lg" variant="wave" />
              <Text style={styles.viewfinderHint}>ALIGN TOKEN MINT · TAP TO CYCLE</Text>
            </Pressable>

            {/* Paste / Search Mint */}
            <View style={styles.section}>
              <View style={styles.sectionRow}>
                <Text style={styles.kicker}>RECENT ASSETS</Text>
                <Pressable onPress={() => setShowPaste((v) => !v)} style={styles.pasteToggle}>
                  <MaterialIcons color={colors.primary} name="content-paste" size={15} />
                  <Text style={styles.pasteText}>{showPaste ? 'Hide search' : 'Search mint / ticker'}</Text>
                </Pressable>
              </View>

              {showPaste ? (
                <View style={styles.inputRow}>
                  <TextInput
                    autoCapitalize="characters"
                    onChangeText={setQuery}
                    placeholder="Ticker, name, or Solana pool..."
                    placeholderTextColor={colors.outline}
                    style={styles.input}
                    value={query}
                  />
                  {query ? (
                    <Pressable onPress={() => setQuery('')} style={styles.clearBtn}>
                      <MaterialIcons color={colors.onSurfaceVariant} name="close" size={16} />
                    </Pressable>
                  ) : null}
                </View>
              ) : null}

              <ScrollView contentContainerStyle={styles.chipsRow} horizontal showsHorizontalScrollIndicator={false}>
                {recentRows.map((item) => {
                  const active = detectedRow?.id === item.id
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        setSelectedId(item.id)
                        setQuery('')
                      }}
                      style={[styles.chip, active ? styles.chipActive : null]}
                    >
                      <Text style={[styles.chipText, active ? styles.chipTextActive : null]}>${item.ticker}</Text>
                    </Pressable>
                  )
                })}
              </ScrollView>
            </View>

            {/* Detected Token Card */}
            {detectedRow ? (
              <DaylightCard crimsonBorder style={styles.previewCard}>
                <SheenSweep />
                <View style={styles.previewTop}>
                  <View style={styles.previewLeft}>
                    <Text style={styles.detectedTag}>TRACKED ON COINGECKO</Text>
                    <Text style={styles.detectedTitle}>
                      ${detectedRow.ticker} · {detectedRow.verdict.toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.previewRight}>
                    <Text style={styles.detectedPrice}>{priceText(detectedRow)}</Text>
                    {move ? (
                      <Text
                        style={[
                          styles.detectedMove,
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
                        {move.value}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.previewFooter}>
                  <Text style={styles.poolMeta}>
                    {detectedRow.assetType} · Reserve {liquidityText(detectedRow)}
                  </Text>
                  <Pressable
                    onPress={() => {
                      onClose()
                      onSelectAsset(detectedRow.id)
                    }}
                    style={({ pressed }) => [styles.ctaBtn, pressed ? styles.pressed : null]}
                  >
                    <Text style={styles.ctaText}>Open Evidence</Text>
                  </Pressable>
                </View>
              </DaylightCard>
            ) : (
              <DaylightCard>
                <Text style={styles.emptyText}>No assets loaded yet ({EMPTY}). Pull Radar to refresh.</Text>
              </DaylightCard>
            )}
            <Text style={styles.attribution}>
              Data by Coingecko API · Market data for informational verification only.
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  attribution: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 10, textAlign: 'center' },
  backdrop: {
    backgroundColor: 'rgba(39, 24, 23, 0.45)',
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  body: { gap: 16, padding: 16 },
  chip: {
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: colors.hairline,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipActive: {
    backgroundColor: colors.crimsonSoft,
    borderColor: 'rgba(184, 29, 43, 0.4)',
  },
  chipText: { color: colors.onSurface, fontFamily: fonts.mono, fontSize: 11.5 },
  chipTextActive: { color: colors.primary, fontFamily: fonts.monoBold },
  chipsRow: { gap: 8, paddingVertical: 2 },
  clearBtn: { padding: 6 },
  container: {
    backgroundColor: colors.background,
    borderColor: colors.hairline,
    borderCurve: 'continuous',
    borderRadius: radii.xl,
    borderWidth: 1,
    boxShadow: '0 24px 60px rgba(147, 0, 25, 0.22)',
    maxHeight: '88%',
    overflow: 'hidden',
  },
  ctaBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  ctaText: { color: colors.onPrimary, fontFamily: fonts.labelBold, fontSize: 12 },
  detectedMove: { fontFamily: fonts.monoBold, fontSize: 11, fontVariant: ['tabular-nums'] },
  detectedPrice: { color: colors.onSurface, fontFamily: fonts.monoBold, fontSize: 15, fontVariant: ['tabular-nums'] },
  detectedTag: { color: colors.success, fontFamily: fonts.monoBold, fontSize: 10, letterSpacing: 0.8 },
  detectedTitle: { color: colors.onSurface, fontFamily: fonts.display, fontSize: 18, marginTop: 2 },
  emptyText: { color: colors.onSurfaceVariant, fontFamily: fonts.body, fontSize: 13, textAlign: 'center' },
  flashOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  header: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderBottomColor: colors.hairline,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  input: {
    color: colors.onSurface,
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  inputRow: {
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: colors.hairline,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    paddingRight: 8,
  },
  kicker: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 11 },
  pasteText: { color: colors.primary, fontFamily: fonts.label, fontSize: 12 },
  pasteToggle: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  poolMeta: { color: colors.onSurfaceVariant, flex: 1, fontFamily: fonts.mono, fontSize: 11 },
  pressed: { opacity: 0.88, transform: [{ scale: 0.96 }] },
  previewCard: { gap: 12, overflow: 'hidden' },
  previewFooter: {
    alignItems: 'center',
    borderTopColor: colors.hairline,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
  },
  previewLeft: { flex: 1 },
  previewRight: { alignItems: 'flex-end' },
  previewTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  reticle: {
    borderColor: colors.crimson,
    height: 26,
    position: 'absolute',
    width: 26,
  },
  reticleBL: { borderBottomLeftRadius: 6, borderBottomWidth: 2.5, borderLeftWidth: 2.5, bottom: 16, left: 16 },
  reticleBR: { borderBottomRightRadius: 6, borderBottomWidth: 2.5, borderRightWidth: 2.5, bottom: 16, right: 16 },
  reticleTL: { borderLeftWidth: 2.5, borderTopLeftRadius: 6, borderTopWidth: 2.5, left: 16, top: 16 },
  reticleTR: { borderRightWidth: 2.5, borderTopRightRadius: 6, borderTopWidth: 2.5, right: 16, top: 16 },
  roundBtn: {
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: colors.hairline,
    borderRadius: 999,
    borderWidth: 1,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  scanLaser: {
    backgroundColor: colors.crimson,
    boxShadow: '0 0 12px rgba(184, 29, 43, 0.75)',
    height: 2,
    left: 24,
    position: 'absolute',
    right: 24,
    top: 24,
  },
  section: { gap: 8 },
  sectionRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  subtitle: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 10.5 },
  title: { color: colors.onSurface, fontFamily: fonts.displaySemi, fontSize: 17 },
  viewfinder: {
    alignItems: 'center',
    borderColor: colors.hairline,
    borderCurve: 'continuous',
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: 10,
    justifyContent: 'center',
    minHeight: 224,
    overflow: 'hidden',
    padding: 20,
  },
  viewfinderHint: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 10.5, letterSpacing: 0.8 },
})
