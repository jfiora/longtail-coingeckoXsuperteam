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

import { fonts, theme } from '@/theme/theme'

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
        <Text style={[styles.label, { color: pro ? theme.muted : theme.crimson }]}>Simple</Text>
      </Pressable>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: pro }}
        onPress={() => select(true)}
        style={styles.segment}
      >
        <Text style={[styles.label, { color: pro ? theme.crimson : theme.muted }]}>Pro</Text>
      </Pressable>
    </View>
  )
}

const styles = {
  track: {
    backgroundColor: theme.subtle,
    borderRadius: 14,
    flexDirection: 'row' as const,
    padding: 4,
    position: 'relative' as const,
  },
  indicator: {
    backgroundColor: theme.card,
    borderColor: theme.crimson,
    borderRadius: 10,
    borderWidth: 1,
    bottom: 4,
    left: 4,
    position: 'absolute' as const,
    top: 4,
  },
  segment: { alignItems: 'center' as const, flex: 1, paddingVertical: 10, zIndex: 1 },
  label: { fontFamily: fonts.sansSemi, fontSize: 14 },
}
