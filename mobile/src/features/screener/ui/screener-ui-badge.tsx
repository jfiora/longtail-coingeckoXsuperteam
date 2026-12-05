import { Text, View } from 'react-native'

import type { Stance } from '@/lib/verdict'
import { fonts, stanceTone, theme } from '@/theme/theme'

export function ScreenerUiBadge({ stance }: { stance: Stance }) {
  const tone = stanceTone[stance]
  return (
    <View accessibilityLabel={`Verdict ${stance}`} style={[styles.chip, { backgroundColor: tone.bg }]}>
      <Text style={[styles.label, { color: tone.fg }]}>{stance}</Text>
    </View>
  )
}

export function ScreenerUiContext({ label }: { label: string }) {
  const alert = /Thin|Off-hours|Spot|No tape/.test(label)
  const confirmed = label === 'Pool confirmed'
  const fg = alert ? theme.amber : confirmed ? theme.emerald : theme.neutral
  const bg = alert ? theme.amberTint : confirmed ? theme.emeraldTint : theme.neutralTint
  return (
    <View style={[styles.chip, { backgroundColor: bg, flexShrink: 1 }]}>
      <Text style={[styles.context, { color: fg }]}>{label}</Text>
    </View>
  )
}

const styles = {
  chip: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  label: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  context: {
    fontFamily: fonts.sansSemi,
    fontSize: 11,
  },
} as const
