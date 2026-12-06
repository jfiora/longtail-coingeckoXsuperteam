import { useQuery } from '@tanstack/react-query'
import { Text, View } from 'react-native'

import { ellipsify } from '@/features/wallet/util/ellipsify'
import { SOCIAL_BASE_URL } from '@/lib/config'
import { EMPTY } from '@/lib/format'
import { fetchBoard, formatHit, type Score } from '@/lib/track'
import { colors, space, typeScale } from '@/theme/theme'

function scoreText(score: Score): string {
  const rate = formatHit(score.hitRate, score.n)
  if (rate !== EMPTY) return rate
  return `— · N=${score.n}`
}

/** Leaderboard lives inside the feed. A rate is shown only together with N. */
export function TrackRecordDock() {
  const board = useQuery({
    queryKey: ['social-board', SOCIAL_BASE_URL],
    enabled: SOCIAL_BASE_URL != null,
    queryFn: () => fetchBoard(SOCIAL_BASE_URL as string),
  })
  const engine = board.data?.engine ?? { n: 0, hitRate: null }
  const auditors = board.data?.auditors.slice(0, 2) ?? []

  return (
    <View style={styles.dock}>
      <Text style={styles.kicker}>Track record</Text>
      <Text style={styles.line}>Engine {scoreText(engine)}</Text>
      {auditors.map((row) => (
        <Text key={row.address} selectable style={styles.line}>
          {ellipsify(row.address, 4)} {scoreText(row)}
        </Text>
      ))}
      {!SOCIAL_BASE_URL ? <Text style={styles.note}>Rates appear after a thesis resolves on social.</Text> : null}
      {board.isError ? <Text style={styles.note}>Track record did not load.</Text> : null}
    </View>
  )
}

const styles = {
  dock: {
    backgroundColor: colors.surfaceContainerLowest,
    borderBottomColor: colors.hairline,
    borderBottomWidth: 1,
    gap: 2,
    paddingHorizontal: space.xl - 4,
    paddingVertical: space.md - 2,
  },
  kicker: { ...typeScale.labelSm, color: colors.primary, textTransform: 'uppercase' as const },
  line: { ...typeScale.monoSm, color: colors.onSurface, fontSize: typeScale.bodySm.fontSize },
  note: { ...typeScale.bodySm, color: colors.onSurfaceVariant },
}
