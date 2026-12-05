import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { fonts, theme } from '@/theme/theme'

export function ScreenerUiLoading({ label }: { label: string }) {
  return (
    <View style={styles.block}>
      <ActivityIndicator color={theme.slate} />
      <Text style={styles.meta}>{label}</Text>
    </View>
  )
}

export function ScreenerUiError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.block}>
      <Text style={styles.error}>{message}</Text>
      {onRetry ? (
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retry}>
          <Text style={styles.retryLabel}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = {
  block: { alignItems: 'center' as const, gap: 12, paddingVertical: 40 },
  meta: { color: theme.muted, fontFamily: fonts.sans, fontSize: 14, textAlign: 'center' as const },
  error: { color: theme.amber, fontFamily: fonts.sans, fontSize: 14, textAlign: 'center' as const },
  retry: { backgroundColor: theme.subtle, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
  retryLabel: { color: theme.ink, fontFamily: fonts.sansSemi, fontSize: 14 },
}
