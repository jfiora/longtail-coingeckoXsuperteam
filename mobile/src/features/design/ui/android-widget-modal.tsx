import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'

import { ellipsify } from '@/features/wallet/util/ellipsify'
import { sideLabel, type StoredCall } from '@/lib/call'
import { EMPTY, signed } from '@/lib/format'
import { colors, fonts, radii } from '@/theme/theme'
import { ChairmanFlame } from './chairman-flame'
import { MacroBrandLockup, SheenSweep } from './macro-brand-lockup'

/**
 * Android Home-Screen PnL Widget Preview Modal matching AndroidWidgetCard.tsx.
 */
export function AndroidWidgetModal({
  visible,
  calls,
  address,
  onClose,
  onSelectAsset,
}: {
  visible: boolean
  calls: StoredCall[]
  address: string
  onClose: () => void
  onSelectAsset: (assetId: string) => void
}) {
  const openCalls = calls.filter((c) => c.result == null).slice(0, 3)

  return (
    <Modal animationType="fade" onRequestClose={onClose} transparent visible={visible}>
      <Pressable onPress={onClose} style={styles.backdrop}>
        <Pressable onPress={() => {}} style={styles.card}>
          <SheenSweep />

          <View style={styles.header}>
            <View style={styles.brandRow}>
              <ChairmanFlame orbit={false} size="sm" variant="wave" />
              <MacroBrandLockup size="sm" />
            </View>

            <View style={styles.headerRight}>
              <Text style={styles.openCount}>{openCalls.length} OPEN</Text>
              <Pressable accessibilityLabel="Close widget preview" onPress={onClose} style={styles.closeBtn}>
                <MaterialIcons color={colors.onSurfaceVariant} name="close" size={15} />
              </Pressable>
            </View>
          </View>

          <View style={styles.rows}>
            {openCalls.map((call) => (
              <Pressable
                key={call.id}
                onPress={() => {
                  onClose()
                  onSelectAsset(call.asset)
                }}
                style={styles.rowCard}
              >
                <View>
                  <Text style={styles.rowTitle}>
                    {call.asset.toUpperCase()} · {sideLabel(call.side)}
                  </Text>
                  <Text style={styles.rowSub}>Memo {ellipsify(call.tx, 4)}</Text>
                </View>
                <Text style={styles.rowPnl}>
                  {call.resolvePrice && call.price
                    ? signed(((call.resolvePrice - call.price) / call.price) * 100)
                    : EMPTY}
                </Text>
              </Pressable>
            ))}

            {openCalls.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No active theses in widget</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>{address ? ellipsify(address, 4) : 'Guest'}</Text>
            <Text style={styles.footerText}>Data by Coingecko API · Paper</Text>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(39, 24, 23, 0.38)',
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  brandRow: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: 'rgba(184, 29, 43, 0.25)',
    borderCurve: 'continuous',
    borderRadius: radii.lg,
    borderWidth: 1,
    boxShadow: '0 14px 38px rgba(147, 0, 25, 0.14)',
    gap: 12,
    maxWidth: 360,
    overflow: 'hidden',
    padding: 16,
    width: '100%',
  },
  closeBtn: {
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 999,
    height: 26,
    justifyContent: 'center',
    width: 26,
  },
  emptyBox: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.base,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  emptyText: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 11.5, textAlign: 'center' },
  footer: {
    borderTopColor: colors.hairline,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  footerText: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 10.5 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  headerRight: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  openCount: { color: colors.onSurfaceVariant, fontFamily: fonts.mono, fontSize: 11 },
  rowCard: {
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLow,
    borderColor: colors.hairline,
    borderRadius: radii.base,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  rowPnl: { color: colors.onSurface, fontFamily: fonts.monoBold, fontSize: 16, fontVariant: ['tabular-nums'] },
  rowSub: { color: colors.primary, fontFamily: fonts.mono, fontSize: 10.5, marginTop: 2 },
  rowTitle: { color: colors.onSurface, fontFamily: fonts.displaySemi, fontSize: 14 },
  rows: { gap: 8 },
})
