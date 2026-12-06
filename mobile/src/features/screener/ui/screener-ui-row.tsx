import { Link } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import Animated, { FadeIn, FadeInUp, useReducedMotion } from 'react-native-reanimated'

import type { ScreenerRow } from '@/lib/api-types'
import { moveOf, priceText } from '@/lib/screener'
import { buildVerdict } from '@/lib/verdict'
import { colors, moveTone, space, surfaces, typeScale } from '@/theme/theme'
import { ScreenerUiBadge, ScreenerUiContext } from './screener-ui-badge'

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
  card: { ...surfaces.card, gap: space.md - 2, marginBottom: space.md - 2, padding: space.lg },
  top: {
    flexDirection: 'row' as const,
    gap: space.md,
    justifyContent: 'space-between' as const,
  },
  identity: { flex: 1, gap: 2 },
  ticker: { ...typeScale.titleLg, color: colors.onSurface },
  name: { ...typeScale.bodySm, color: colors.onSurfaceVariant },
  figures: { alignItems: 'flex-end' as const, gap: 2, maxWidth: '46%' as const },
  price: { ...typeScale.monoMd, color: colors.onSurface },
  move: typeScale.monoSm,
  proxy: { ...typeScale.labelSm, color: colors.onSurfaceVariant },
  badges: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: space.xs + 2 },
  action: { ...typeScale.bodyMd, color: colors.onSurfaceVariant },
}
