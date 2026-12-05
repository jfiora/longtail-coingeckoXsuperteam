import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'

import { updatedAgo } from '@/lib/api-cache'
import { fonts, theme } from '@/theme/theme'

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
      <Text style={styles.brand}>Data by Coingecko API</Text>
      <Text style={styles.meta}>Not financial advice. Market data for informational verification only.</Text>
      {fetchedAt ? <Text style={styles.meta}>Fetched {new Date(fetchedAt).toLocaleString('en-US')}.</Text> : null}
      <ScreenerUiUpdated updatedAt={updatedAt} />
    </View>
  )
}

const styles = {
  block: { alignItems: 'center' as const, gap: 4, paddingVertical: 16 },
  brand: { color: theme.slate, fontFamily: fonts.sansSemi, fontSize: 12, textAlign: 'center' as const },
  meta: { color: theme.muted, fontFamily: fonts.sans, fontSize: 12, textAlign: 'center' as const },
}
