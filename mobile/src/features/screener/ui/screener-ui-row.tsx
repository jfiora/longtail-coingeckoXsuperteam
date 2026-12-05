import { Link } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import Animated, { FadeIn, FadeInUp, useReducedMotion } from 'react-native-reanimated'

import type { ScreenerRow } from '@/lib/api-types'
import { moveOf, priceText } from '@/lib/screener'
import { buildVerdict } from '@/lib/verdict'
import { fonts, theme } from '@/theme/theme'
import { ScreenerUiBadge, ScreenerUiContext } from './screener-ui-badge'

const moveTone = {
  up: theme.emerald,
  down: theme.cobalt,
  flat: theme.neutral,
  none: theme.muted,
} as const

export function ScreenerUiVerdictCard({
  row,
  featured = false,
  index = 0,
}: {
  row: ScreenerRow
  featured?: boolean
  index?: number
}) {
  const reduced = useReducedMotion()
  const verdict = buildVerdict(row)
  const move = moveOf(row)
  const caption = row.universe === 'rwa' ? 'Tokenized proxy' : row.source === 'coingecko-spot' ? 'Spot proxy' : null
  const entering = featured ? (reduced ? FadeIn.duration(150) : FadeInUp.duration(240).delay(index * 45)) : undefined

  return (
    <Link asChild href={{ pathname: '/screener/[id]', params: { id: row.id } }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${row.ticker}. ${verdict.headline}`}>
        <Animated.View entering={entering} style={styles.card}>
          <View style={styles.top}>
            <View style={styles.identity}>
              <Text style={styles.ticker}>{row.ticker}</Text>
              <Text numberOfLines={1} style={styles.name}>
                {row.name}
              </Text>
            </View>
            <View style={styles.figures}>
              <Text style={styles.price}>{priceText(row)}</Text>
              <Text style={[styles.move, { color: moveTone[move.direction] }]}>
                {row.universe === 'rwa' ? 'Gap ' : '24h '}
                {move.value}
              </Text>
              {caption ? (
                <Text numberOfLines={1} style={styles.proxy}>
                  {caption}
                </Text>
              ) : null}
            </View>
          </View>
          <View style={styles.badges}>
            <ScreenerUiBadge stance={verdict.stance} />
            <ScreenerUiContext label={verdict.context} />
          </View>
          <Text numberOfLines={2} style={styles.action}>
            {verdict.watchNow}
          </Text>
        </Animated.View>
      </Pressable>
    </Link>
  )
}

const styles = {
  card: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
    marginBottom: 10,
    padding: 16,
  },
  top: {
    flexDirection: 'row' as const,
    gap: 12,
    justifyContent: 'space-between' as const,
  },
  identity: { flex: 1, gap: 2 },
  ticker: { color: theme.ink, fontFamily: fonts.sansBold, fontSize: 18 },
  name: { color: theme.slate, fontFamily: fonts.sans, fontSize: 13 },
  figures: { alignItems: 'flex-end' as const, gap: 2, maxWidth: '46%' as const },
  price: {
    color: theme.ink,
    fontFamily: fonts.monoMedium,
    fontSize: 16,
    fontVariant: ['tabular-nums'] as const,
  },
  move: {
    fontFamily: fonts.mono,
    fontSize: 12,
    fontVariant: ['tabular-nums'] as const,
  },
  proxy: { color: theme.muted, fontFamily: fonts.sans, fontSize: 10 },
  badges: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 6 },
  action: { color: theme.slate, fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
}
