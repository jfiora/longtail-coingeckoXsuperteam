import { useEffect } from 'react'
import { Text, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { resultLabel, type CallResult } from '@/lib/call'
import { colors, fonts, radii, space, typeScale } from '@/theme/theme'

/** Crimson seal for a resolved thesis. It does not mount for an open one. */
export function VerdictStamp({ result }: { result: CallResult }) {
  const reduced = useReducedMotion()
  const scale = useSharedValue(reduced ? 1 : 2.2)
  const opacity = useSharedValue(0)
  const rotate = useSharedValue(reduced ? -4 : -14)
  const ring = useSharedValue(reduced ? 1 : 0)
  const drop = useSharedValue(0)

  useEffect(() => {
    opacity.value = withTiming(1, { duration: reduced ? 150 : 180 })
    if (!reduced) {
      scale.value = withSpring(1, { damping: 14, stiffness: 260, mass: 1.1 })
      rotate.value = withSpring(-4, { damping: 14, stiffness: 260, mass: 1.1 })
      drop.value = withTiming(3, { duration: 90 }, (finished) => {
        if (finished) drop.value = withTiming(0, { duration: 180 })
      })
      ring.value = withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) })
    }
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    const later = setTimeout(() => {
      if (result === 'win') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      if (result === 'loss') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
    }, 120)
    return () => clearTimeout(later)
  }, [drop, opacity, reduced, result, ring, rotate, scale])

  const stamp = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: drop.value }, { scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }))
  const ink = useAnimatedStyle(() => ({
    opacity: (1 - ring.value) * 0.28,
    transform: [{ scale: 1 + ring.value * 0.35 }],
  }))

  return (
    <View accessibilityRole="image" accessibilityLabel={resultLabel(result)} style={styles.slot}>
      <Animated.View style={[styles.ring, ink]} />
      <Animated.View style={[styles.seal, stamp]}>
        <Text style={styles.word}>{resultLabel(result)}</Text>
      </Animated.View>
    </View>
  )
}

const styles = {
  slot: { alignItems: 'center' as const, justifyContent: 'center' as const, minHeight: 72 },
  ring: {
    borderColor: colors.crimson,
    borderRadius: radii.sm,
    borderWidth: 2,
    height: 44,
    position: 'absolute' as const,
    width: 148,
  },
  seal: {
    backgroundColor: colors.crimsonSoft,
    borderColor: colors.crimson,
    borderRadius: radii.sm,
    borderWidth: 2,
    paddingHorizontal: space.md + 2,
    paddingVertical: space.xs + 2,
  },
  word: { ...typeScale.titleLg, color: colors.crimson, fontFamily: fonts.display, letterSpacing: 1 },
}
