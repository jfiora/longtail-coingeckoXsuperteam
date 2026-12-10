import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'

import { updatedAgo } from '@/lib/api-cache'
import { colors, space, typeScale } from '@/theme/theme'

function useNow(everyMs: number): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), everyMs)
    return () => clearInterval(id)
  }, [everyMs])
  return now
}

export function ScreenerUiUpdated({ updatedAt, refreshing }: { updatedAt?: number; refreshing?: boolean }) {
  const now = useNow(30_000)
  const label = updatedAgo(updatedAt, now)
  if (!label) return null
  return (
    <Text style={styles.meta}>
      {label}
      {refreshing ? ' · refreshing…' : ''}
    </Text>
  )
}

/** Required on every screen that shows market data. */
export function ScreenerUiAttribution({ fetchedAt, updatedAt }: { fetchedAt?: string | null; updatedAt?: number }) {
  return (
    <View style={styles.block}>
      <Text style={styles.brand}>Data by CoinGecko API</Text>
      <Text style={styles.meta}>Not financial advice. Market data for informational verification only.</Text>
      {fetchedAt ? <Text style={styles.meta}>Fetched {new Date(fetchedAt).toLocaleString('en-US')}.</Text> : null}
      <ScreenerUiUpdated updatedAt={updatedAt} />
    </View>
  )
}

const styles = {
  block: { alignItems: 'center' as const, gap: space.xs, paddingVertical: space.lg },
  brand: { ...typeScale.labelSm, color: colors.onSurfaceVariant, textAlign: 'center' as const },
  meta: { ...typeScale.bodySm, color: colors.onSurfaceVariant, textAlign: 'center' as const },
}
