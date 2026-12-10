import { useEffect, useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg'

import { brand } from '@/theme/theme'

export interface ChairmanFlameProps {
  variant?: 'wave' | 'stamp'
  size?: 'sm' | 'md' | 'lg'
  orbit?: boolean
  withStocks?: boolean
  crest?: boolean
}

const SIZE_DIMS = {
  sm: { box: 32, svg: 28 },
  md: { box: 46, svg: 42 },
  lg: { box: 80, svg: 76 },
} as const

/**
 * "Chairman Flame" — MacroStrategy's animated Michael Saylor parody mascot.
 * Fuses a digital-energy flame character with glowing red laser eyes,
 * dark executive suit jacket, crisp white V-collar, and Bitcoin-orange power tie.
 * When `withStocks` is enabled, frames him in front of rising stock candlesticks and a bullish breakout arrow.
 */
export function ChairmanFlame({
  variant = 'wave',
  size = 'md',
  orbit = true,
  withStocks = false,
  crest = false,
}: ChairmanFlameProps) {
  const uid = useId().replace(/:/g, '')
  const reduced = useReducedMotion()
  const isLaserFull = variant === 'stamp'
  const dims = SIZE_DIMS[size]

  const bobY = useSharedValue(0)
  const orbitDeg = useSharedValue(0)
  const flarePulse = useSharedValue(0.88)

  useEffect(() => {
    if (reduced) return
    bobY.value = withRepeat(
      withSequence(
        withTiming(-2.2, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    )
    flarePulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.68, { duration: 600, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    )
    if (orbit) {
      orbitDeg.value = withRepeat(withTiming(360, { duration: 8000, easing: Easing.linear }), -1, false)
    }
  }, [bobY, flarePulse, orbit, orbitDeg, reduced])

  const bobStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bobY.value }],
  }))

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${orbitDeg.value}deg` }],
  }))

  const auraStyle = useAnimatedStyle(() => ({
    opacity: flarePulse.value,
  }))

  const outerGradId = `flameOuter-${uid}`
  const coreGradId = `flameCore-${uid}`
  const glowGradId = `flameGlow-${uid}`
  const suitGradId = `flameSuit-${uid}`
  const laserLeftId = `flameLaserL-${uid}`
  const laserRightId = `flameLaserR-${uid}`
  const chartStrokeId = `flameChart-${uid}`
  const auraId = `flameAura-${uid}`
  const auraSize = dims.box * 1.45
  const auraColor = isLaserFull ? brand.laserRed : brand.btcOrange
  const auraOpacity = crest ? 0.42 : 0.55
  const crestRadius = Math.round(dims.box * 0.3)

  return (
    <View
      accessibilityLabel="MacroStrategy Chairman Flame Mascot"
      accessibilityRole="image"
      style={[
        styles.wrapper,
        { height: dims.box, width: dims.box },
        crest
          ? [
              styles.crestBox,
              {
                borderRadius: crestRadius,
              },
            ]
          : null,
      ]}
    >
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center, auraStyle]}>
        <View pointerEvents="none" style={{ height: auraSize, width: auraSize }}>
          <Svg height="100%" viewBox="0 0 100 100" width="100%">
            <Defs>
              <RadialGradient cx="50%" cy="50%" id={auraId} r="50%">
                <Stop offset="0%" stopColor={auraColor} stopOpacity={auraOpacity} />
                <Stop offset="60%" stopColor={auraColor} stopOpacity={auraOpacity * 0.3} />
                <Stop offset="100%" stopColor={auraColor} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect fill={`url(#${auraId})`} height="100" width="100" x="0" y="0" />
          </Svg>
        </View>
      </Animated.View>

      {orbit ? (
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.orbitRing, { borderRadius: dims.box / 2 }, orbitStyle]}
        />
      ) : null}

      <Animated.View style={[styles.svgWrap, bobStyle]}>
        <Svg height={dims.svg} viewBox="0 0 64 64" width={dims.svg}>
          <Defs>
            <RadialGradient cx="50%" cy="54%" id={glowGradId} r="50%">
              <Stop offset="0%" stopColor="#FFE14D" stopOpacity="0.82" />
              <Stop offset="100%" stopColor="#FF2E2E" stopOpacity="0" />
            </RadialGradient>
            <LinearGradient id={outerGradId} x1="50%" x2="50%" y1="4%" y2="96%">
              <Stop offset="0%" stopColor={brand.goldCore} />
              <Stop offset="32%" stopColor={brand.btcOrange} />
              <Stop offset="72%" stopColor={brand.flameRed} />
              <Stop offset="100%" stopColor={brand.flameDeep} />
            </LinearGradient>
            <LinearGradient id={coreGradId} x1="50%" x2="50%" y1="12%" y2="96%">
              <Stop offset="0%" stopColor={brand.flameCoreLight} />
              <Stop offset="56%" stopColor={brand.flameMidGold} />
              <Stop offset="100%" stopColor={brand.btcOrange} />
            </LinearGradient>
            <LinearGradient id={suitGradId} x1="50%" x2="50%" y1="0%" y2="100%">
              <Stop offset="0%" stopColor="#262029" />
              <Stop offset="100%" stopColor="#0E0B10" />
            </LinearGradient>
            <LinearGradient id={laserLeftId} x1="100%" x2="0%" y1="50%" y2="50%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <Stop offset="22%" stopColor={brand.laserRed} stopOpacity="0.95" />
              <Stop offset="100%" stopColor={brand.laserRed} stopOpacity="0" />
            </LinearGradient>
            <LinearGradient id={laserRightId} x1="0%" x2="100%" y1="50%" y2="50%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <Stop offset="22%" stopColor={brand.laserRed} stopOpacity="0.95" />
              <Stop offset="100%" stopColor={brand.laserRed} stopOpacity="0" />
            </LinearGradient>
            <LinearGradient id={chartStrokeId} x1="0%" x2="100%" y1="100%" y2="0%">
              <Stop offset="0%" stopColor={brand.btcOrange} />
              <Stop offset="50%" stopColor={brand.goldCore} />
              <Stop offset="100%" stopColor={brand.mintGlow} />
            </LinearGradient>
          </Defs>

          {/* Optional Stocks Candlestick + Bullish Breakout Layer */}
          {withStocks ? (
            <G>
              {/* Left pullback & recovery candles */}
              <Line stroke="#FF5266" strokeLinecap="round" strokeWidth="1.2" x1="7.5" x2="7.5" y1="36" y2="51" />
              <Rect fill="#B81D2B" height="9" rx="1.2" width="4.2" x="5.4" y="39" />
              <Line
                stroke={brand.mintGlow}
                strokeLinecap="round"
                strokeWidth="1.2"
                x1="13.5"
                x2="13.5"
                y1="29"
                y2="46"
              />
              <Rect fill="#15803D" height="11" rx="1.2" width="4.2" x="11.4" y="33" />

              {/* Right bullish breakout candles */}
              <Line
                stroke={brand.mintGlow}
                strokeLinecap="round"
                strokeWidth="1.2"
                x1="50.5"
                x2="50.5"
                y1="20"
                y2="40"
              />
              <Rect fill="#15803D" height="12" rx="1.2" width="4.2" x="48.4" y="24" />
              <Line
                stroke={brand.mintGlow}
                strokeLinecap="round"
                strokeWidth="1.3"
                x1="56.5"
                x2="56.5"
                y1="12"
                y2="33"
              />
              <Rect fill={brand.mintGlow} height="13" rx="1.2" width="4.4" x="54.3" y="16" />

              {/* Ascending stock chart breakout line + arrowhead */}
              <Path
                d="M4 47 L13.5 39 L19 41 L49 21 L59 10"
                fill="none"
                stroke={`url(#${chartStrokeId})`}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.1"
              />
              <Path
                d="M53.5 10.2 L59.6 9.4 L58.8 15.5"
                fill="none"
                stroke={brand.mintGlow}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.1"
              />
            </G>
          ) : null}

          {/* Rising Digital-Energy Sparks */}
          <Circle cx="16" cy="13" fill={brand.btcOrange} opacity="0.88" r="2.1" />
          <Circle cx="49" cy="15" fill="#FF3B30" opacity="0.88" r="1.8" />

          {/* Ambient Core Glow */}
          <Circle cx="32" cy="36" fill={`url(#${glowGradId})`} r="21" />

          {/* Outer Sculpted Flame Body */}
          <Path
            d="M35.5 5.5 C36.2 13.5 44.5 17.2 46.8 26.8 C48.4 24.1 49.6 21.4 49.6 21.4 C53.8 27.6 54.6 35.4 52.0 43.2 C49.4 51.0 41.6 57.5 32 57.5 C21.8 57.5 14.3 51.4 11.8 43.0 C9.5 35.3 11.6 27.0 17.4 20.8 C17.5 23.6 18.8 26.2 20.6 27.8 C20.4 18.5 26.8 10.6 35.5 5.5 Z"
            fill={`url(#${outerGradId})`}
          />

          {/* Inner Golden Flame Belly */}
          <Path
            d="M32.8 20.5 C34.4 26.2 41.0 29.8 42.2 37.2 C43.2 44.2 39.2 50.5 32 50.5 C24.8 50.5 20.8 44.2 21.8 37.2 C23.0 30.2 28.8 26.2 32.8 20.5 Z"
            fill={`url(#${coreGradId})`}
          />

          {/* Left Specular Sheen */}
          <Path
            d="M17.2 33.5 C16.4 38.2 17.6 42.4 20.2 45.2"
            fill="none"
            stroke="#FFF5CC"
            strokeLinecap="round"
            strokeOpacity="0.46"
            strokeWidth="2.2"
          />

          {/* Executive Tailored Suit */}
          <G>
            <Path
              d="M14.8 47.6 C18.4 45.2 24.4 44.4 32 44.4 C39.6 44.4 45.6 45.2 49.2 47.6 C47.2 54.4 40.4 58.6 32 58.6 C23.6 58.6 16.8 54.4 14.8 47.6 Z"
              fill={`url(#${suitGradId})`}
              stroke="#3A3140"
              strokeWidth="0.9"
            />
            <Path d="M25.6 44.6 L32 54.4 L38.4 44.6 Z" fill="#FFFFFF" />
            <Path d="M25.6 44.6 L21.6 48.2 L25.2 50.0 L23.4 51.8 L31.2 55.6 L25.6 44.6 Z" fill="#1D1821" />
            <Path d="M38.4 44.6 L42.4 48.2 L38.8 50.0 L40.6 51.8 L32.8 55.6 L38.4 44.6 Z" fill="#1D1821" />
            <Polygon fill={brand.btcOrange} points="30.4,45.6 33.6,45.6 32.8,48.0 31.2,48.0" />
            <Polygon fill={brand.btcOrange} points="31.2,48.0 32.8,48.0 34.0,55.2 32.0,57.4 30.0,55.2" />
            <Circle cx="40.8" cy="49.4" fill={brand.btcOrange} r="1.25" />
          </G>

          {/* Charismatic Executive Smirk */}
          <Path
            d={isLaserFull ? 'M28.6 41.2 Q32.2 42.9 35.8 40.3' : 'M28.4 40.8 Q32 43.3 35.6 40.4'}
            fill="none"
            stroke="#1A0A0D"
            strokeLinecap="round"
            strokeWidth="1.9"
          />

          {/* Glowing Red Laser Eyes */}
          <Rect fill="#16080B" height="6.8" rx="2.9" width="5.8" x="22.8" y="30.4" />
          <Circle cx="25.7" cy="33.8" fill={brand.laserRed} r="2.2" />
          <Circle cx="25.7" cy="33.8" fill="#FFF2F4" r="1.05" />

          <Rect fill="#16080B" height="6.8" rx="2.9" width="5.8" x="35.4" y="30.4" />
          <Circle cx="38.3" cy="33.8" fill={brand.laserRed} r="2.2" />
          <Circle cx="38.3" cy="33.8" fill="#FFF2F4" r="1.05" />

          {/* 4-Point Laser Star Flares */}
          <Path
            d="M25.7 28.4 L26.5 33.0 L31.2 33.8 L26.5 34.6 L25.7 39.2 L24.9 34.6 L20.2 33.8 L24.9 33.0 Z"
            fill={brand.laserRed}
            fillOpacity="0.88"
          />
          <Circle cx="25.7" cy="33.8" fill="#FFFFFF" r="1.25" />
          <Path
            d="M38.3 28.4 L39.1 33.0 L43.8 33.8 L39.1 34.6 L38.3 39.2 L37.5 34.6 L32.8 33.8 L37.5 33.0 Z"
            fill={brand.laserRed}
            fillOpacity="0.88"
          />
          <Circle cx="38.3" cy="33.8" fill="#FFFFFF" r="1.25" />

          {/* Full-Conviction Horizontal Laser Beams + Fierce Brows */}
          {isLaserFull ? (
            <G>
              <Polygon fill={`url(#${laserLeftId})`} points="25.7,32.5 -4,30.2 -4,37.4 25.7,35.1" />
              <Line
                stroke="#FFFFFF"
                strokeLinecap="round"
                strokeOpacity="0.85"
                strokeWidth="1.15"
                x1="25.7"
                x2="2"
                y1="33.8"
                y2="33.8"
              />
              <Polygon fill={`url(#${laserRightId})`} points="38.3,32.5 68,30.2 68,37.4 38.3,35.1" />
              <Line
                stroke="#FFFFFF"
                strokeLinecap="round"
                strokeOpacity="0.85"
                strokeWidth="1.15"
                x1="38.3"
                x2="62"
                y1="33.8"
                y2="33.8"
              />
              <Line stroke="#16080B" strokeLinecap="round" strokeWidth="2.1" x1="22.0" x2="28.8" y1="28.4" y2="30.4" />
              <Line stroke="#16080B" strokeLinecap="round" strokeWidth="2.1" x1="42.0" x2="35.2" y1="28.4" y2="30.4" />
            </G>
          ) : null}
        </Svg>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  crestBox: {
    backgroundColor: brand.obsidianSplash,
    borderColor: 'rgba(247, 147, 26, 0.55)',
    borderCurve: 'continuous',
    borderWidth: 1.5,
    boxShadow: '0 6px 16px rgba(18, 11, 13, 0.24)',
    overflow: 'hidden',
  },
  orbitRing: {
    borderColor: 'rgba(247, 147, 26, 0.5)',
    borderStyle: 'dashed',
    borderWidth: 1,
  },
  svgWrap: { zIndex: 2 },
  wrapper: {
    alignItems: 'center',
    flexShrink: 0,
    justifyContent: 'center',
  },
})
