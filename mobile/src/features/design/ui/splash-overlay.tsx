import { useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { brand, colors } from '@/theme/theme'
import { ChairmanFlame } from './chairman-flame'
import { CyberDotsBackdrop, RadialGlow } from './macro-brand-lockup'

function RadarRing({ delayMs }: { delayMs: number }) {
  const reduced = useReducedMotion()
  const scale = useSharedValue(0.65)
  const opacity = useSharedValue(0.65)

  useEffect(() => {
    if (reduced) return
    scale.value = withDelay(
      delayMs,
      withRepeat(withTiming(1.95, { duration: 2000, easing: Easing.out(Easing.ease) }), -1, false),
    )
    opacity.value = withDelay(
      delayMs,
      withRepeat(withTiming(0, { duration: 2000, easing: Easing.out(Easing.ease) }), -1, false),
    )
  }, [delayMs, opacity, reduced, scale])

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }))

  return <Animated.View pointerEvents="none" style={[styles.radarRing, style]} />
}

/**
 * Launch Splash Screen: Chairman Flame only.
 */
export function SplashOverlay({ onFinish }: { onFinish: () => void }) {
  const reduced = useReducedMotion()

  const spin = useSharedValue(0)
  const crestScale = useSharedValue(reduced ? 1 : 0.45)

  useEffect(() => {
    if (!reduced) {
      spin.value = withRepeat(withTiming(360, { duration: 10000, easing: Easing.linear }), -1, false)
      crestScale.value = withDelay(60, withSpring(1, { damping: 16, stiffness: 260 }))
    }
  }, [crestScale, reduced, spin])

  useEffect(() => {
    const timer = setTimeout(onFinish, 1500)
    return () => clearTimeout(timer)
  }, [onFinish])

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }))

  const crestStyle = useAnimatedStyle(() => ({
    transform: [{ scale: crestScale.value }],
  }))

  return (
    <Animated.View exiting={FadeOut.duration(260)} style={styles.root}>
      <CyberDotsBackdrop />
      <RadialGlow color={colors.crimsonSoft} opacity={0.8} size={320} style={styles.glow} />

      <Pressable accessibilityLabel="Dismiss splash screen" onPress={onFinish} style={styles.pressArea}>
        <View style={styles.stage}>
          <RadarRing delayMs={0} />
          <RadarRing delayMs={550} />
          <RadarRing delayMs={1100} />

          <Animated.View pointerEvents="none" style={[styles.dashedSeal, spinStyle]} />

          <Animated.View style={[styles.crest, crestStyle]}>
            <ChairmanFlame orbit={false} size="lg" variant="stamp" withStocks />
          </Animated.View>
        </View>
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  crest: {
    backgroundColor: brand.obsidianSplash,
    borderColor: 'rgba(247, 147, 26, 0.45)',
    borderRadius: 999,
    borderWidth: 2,
    boxShadow: '0 18px 45px rgba(255, 23, 68, 0.28)',
    padding: 12,
  },
  dashedSeal: {
    borderColor: 'rgba(184, 29, 43, 0.5)',
    borderRadius: 999,
    borderStyle: 'dashed',
    borderWidth: 2,
    bottom: 6,
    left: 6,
    position: 'absolute',
    right: 6,
    top: 6,
  },
  glow: { alignSelf: 'center', position: 'absolute', top: '34%' },
  pressArea: { alignItems: 'center', flex: 1, justifyContent: 'center', width: '100%' },
  radarRing: {
    borderColor: 'rgba(247, 147, 26, 0.4)',
    borderRadius: 999,
    borderWidth: 2,
    bottom: 16,
    left: 16,
    position: 'absolute',
    right: 16,
    top: 16,
  },
  root: {
    backgroundColor: colors.background,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 100,
  },
  stage: {
    alignItems: 'center',
    height: 164,
    justifyContent: 'center',
    width: 164,
  },
})
