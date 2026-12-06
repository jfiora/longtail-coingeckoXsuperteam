import { useEffect, useState } from 'react'
import { Pressable, Text, View, type LayoutChangeEvent } from 'react-native'
import * as Haptics from 'expo-haptics'
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { colors, radii, space, typeScale } from '@/theme/theme'

export function ScreenerUiModeSwitch({ pro, onChange }: { pro: boolean; onChange: (next: boolean) => void }) {
  const reduced = useReducedMotion()
  const [segment, setSegment] = useState(0)
  const progress = useSharedValue(pro ? 1 : 0)

  useEffect(() => {
    const next = pro ? 1 : 0
    progress.value = reduced ? withTiming(next, { duration: 150 }) : withSpring(next, { damping: 18, stiffness: 180 })
  }, [pro, progress, reduced])

  const indicator = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * segment }],
  }))

  const select = (next: boolean) => {
    if (next === pro) return
    void Haptics.selectionAsync()
    onChange(next)
  }

  const onLayout = (event: LayoutChangeEvent) => {
    const inner = event.nativeEvent.layout.width - 8
    setSegment(inner > 0 ? inner / 2 : 0)
  }

  return (
    <View accessibilityRole="tablist" onLayout={onLayout} style={styles.track}>
      <Animated.View style={[styles.indicator, { width: segment }, indicator]} />
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: !pro }}
        onPress={() => select(false)}
        style={styles.segment}
      >
        <Text style={[styles.label, { color: pro ? colors.onSurfaceVariant : colors.primary }]}>Simple</Text>
      </Pressable>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: pro }}
        onPress={() => select(true)}
        style={styles.segment}
      >
        <Text style={[styles.label, { color: pro ? colors.primary : colors.onSurfaceVariant }]}>Pro</Text>
      </Pressable>
    </View>
  )
}

const styles = {
  track: {
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: colors.hairline,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row' as const,
    padding: space.xs,
    position: 'relative' as const,
  },
  indicator: {
    backgroundColor: colors.crimsonSoft,
    borderRadius: radii.full,
    bottom: space.xs,
    left: space.xs,
    position: 'absolute' as const,
    top: space.xs,
  },
  segment: { alignItems: 'center' as const, flex: 1, paddingVertical: space.sm + 2, zIndex: 1 },
  label: typeScale.labelLg,
}
