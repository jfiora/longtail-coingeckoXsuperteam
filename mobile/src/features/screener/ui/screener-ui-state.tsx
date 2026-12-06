import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { colors, radii, space, typeScale } from '@/theme/theme'

export function ScreenerUiLoading({ label }: { label: string }) {
  return (
    <View style={styles.block}>
      <ActivityIndicator color={colors.onSurfaceVariant} />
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
  block: { alignItems: 'center' as const, gap: space.md, paddingVertical: space.section + space.sm },
  meta: { ...typeScale.bodyMd, color: colors.onSurfaceVariant, textAlign: 'center' as const },
  error: { ...typeScale.bodyMd, color: colors.warning, textAlign: 'center' as const },
  retry: {
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: colors.hairline,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm + 2,
  },
  retryLabel: { ...typeScale.labelLg, color: colors.onSurface },
}
