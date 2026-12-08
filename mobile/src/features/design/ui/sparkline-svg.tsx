import { useId, useMemo } from 'react'
import { View } from 'react-native'
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg'

import { brand, colors, fonts } from '@/theme/theme'

function buildPointsGeometry(points: number[], w: number, h: number, padX: number, padY: number) {
  const safe = points.length >= 2 ? points : [1, 1.01, 1.0, 1.02]
  const min = Math.min(...safe)
  const max = Math.max(...safe)
  const range = max - min || 1

  const coords = safe.map((v, i) => {
    const x = padX + (i / Math.max(1, safe.length - 1)) * (w - padX * 2)
    const y = padY + (h - padY * 2) - ((v - min) / range) * (h - padY * 2)
    return { x, y }
  })

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
  const last = coords[coords.length - 1]
  const first = coords[0]
  const areaPath = `${linePath} L${last.x.toFixed(1)} ${h} L${first.x.toFixed(1)} ${h} Z`

  return { areaPath, coords, first, last, linePath }
}

/**
 * Compact 7d / trend sparkline used in Live Markets rows (`56x24`).
 */
export function SparklineSvg({
  points,
  positive,
  width = 56,
  height = 24,
}: {
  points: number[]
  positive: boolean
  width?: number
  height?: number
}) {
  const stroke = positive ? colors.success : '#C8062B'
  const { linePath } = useMemo(() => buildPointsGeometry(points, 64, 24, 2, 3), [points])

  return (
    <Svg height={height} viewBox="0 0 64 24" width={width}>
      <Path d={linePath} fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.1" />
    </Svg>
  )
}

/**
 * Full-bleed kinetic sparkline wave with gradient area fill & glowing dot (Brief monolith & Share cards).
 */
export function WaveSparklineSvg({
  points,
  height = 82,
  strokeColor = '#FFFFFF',
  fillColor = '#FFFFFF',
  glowColor = '#FF4D6D',
  baselineY,
}: {
  points: number[]
  height?: number
  strokeColor?: string
  fillColor?: string
  glowColor?: string
  baselineY?: boolean
}) {
  const uid = useId().replace(/:/g, '')
  const gradId = `waveArea-${uid}`
  const { areaPath, first, last, linePath } = useMemo(() => buildPointsGeometry(points, 320, 82, 4, 12), [points])

  return (
    <Svg height={height} preserveAspectRatio="none" viewBox="0 0 320 82" width="100%">
      <Defs>
        <LinearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0%" stopColor={fillColor} stopOpacity="0.28" />
          <Stop offset="100%" stopColor={fillColor} stopOpacity="0" />
        </LinearGradient>
      </Defs>
      {baselineY ? (
        <Line
          stroke="rgba(255,255,255,0.22)"
          strokeDasharray="4 4"
          strokeWidth="1"
          x1="4"
          x2="316"
          y1={first.y}
          y2={first.y}
        />
      ) : null}
      <Path d={areaPath} fill={`url(#${gradId})`} />
      <Path
        d={linePath}
        fill="none"
        stroke={strokeColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <Circle cx={last.x} cy={last.y} fill={glowColor} opacity="0.45" r="8" />
      <Circle cx={last.x} cy={last.y} fill={strokeColor} r="3.8" />
    </Svg>
  )
}

/**
 * SMC / Wyckoff technical chart with FVG box, sweep/level line, and pulsing radar dot.
 * Used in Check & Call (light theme) and Immersive Brief (dark theme).
 */
export function SmcChartSvg({
  points,
  dark = false,
  height = 140,
  fvgLabel = 'FVG',
  sweepLabel,
  targetLabel,
}: {
  points: number[]
  dark?: boolean
  height?: number
  fvgLabel?: string
  sweepLabel?: string
  targetLabel?: string
}) {
  const uid = useId().replace(/:/g, '')
  const gradId = `smcArea-${uid}`
  const w = 340
  const h = 140
  const { areaPath, last, linePath } = useMemo(() => buildPointsGeometry(points, w, h, 8, 20), [points])

  const stroke = dark ? '#FFFFFF' : colors.primary
  const dot = dark ? '#FFFFFF' : colors.crimson
  const dotRing = dark ? '#FF2E55' : colors.crimson
  const fvgFill = dark ? '#DC143C' : colors.secondaryContainer
  const fvgStroke = dark ? '#FF7A94' : colors.crimson
  const fvgText = dark ? brand.briefRose : colors.primary
  const sweepStroke = dark ? brand.amberWarn : colors.primary

  return (
    <View style={{ width: '100%' }}>
      <Svg height={height} viewBox={`0 0 ${w} ${h}`} width="100%">
        <Defs>
          <LinearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0%" stopColor={dark ? '#FF2E55' : colors.primary} stopOpacity={dark ? 0.42 : 0.14} />
            <Stop offset="100%" stopColor={dark ? '#FF2E55' : colors.primary} stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {targetLabel ? (
          <G>
            <Line
              stroke={brand.mintGlow}
              strokeDasharray="4 6"
              strokeOpacity="0.6"
              strokeWidth="1.2"
              x1="6"
              x2="334"
              y1="22"
              y2="22"
            />
            <SvgText fill={brand.mintGlow} fontFamily={fonts.monoBold} fontSize="8.5" x="8" y="16">
              {targetLabel}
            </SvgText>
          </G>
        ) : null}

        {/* FVG Zone Box */}
        <Rect
          fill={fvgFill}
          fillOpacity={dark ? 0.22 : 0.65}
          height="24"
          rx="4"
          stroke={fvgStroke}
          strokeDasharray="3 3"
          strokeOpacity="0.4"
          width="116"
          x="112"
          y="54"
        />
        <SvgText fill={fvgText} fontFamily={fonts.monoBold} fontSize="8.5" x="118" y="69">
          {fvgLabel}
        </SvgText>

        {/* Sweep / Level Line */}
        <Line
          stroke={sweepStroke}
          strokeDasharray="5 4"
          strokeOpacity={dark ? 0.85 : 0.45}
          strokeWidth="1.4"
          x1="8"
          x2="332"
          y1="112"
          y2="112"
        />
        {sweepLabel ? (
          <SvgText fill={sweepStroke} fontFamily={fonts.monoBold} fontSize="8.5" x="10" y="107">
            {sweepLabel}
          </SvgText>
        ) : null}

        <Path d={areaPath} fill={`url(#${gradId})`} />
        <Path d={linePath} fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />

        <Circle cx={last.x} cy={last.y} fill={dotRing} fillOpacity="0.32" r="9" />
        <Circle cx={last.x} cy={last.y} fill={dot} r="4.2" />
      </Svg>
    </View>
  )
}

/**
 * Circular Win-Rate Gauge SVG ring (`80x80` viewBox) for the `Me` Overview card.
 */
export function WinRateRingSvg({ pct, size = 80 }: { pct: number | null; size?: number }) {
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const clamped = pct == null ? 0 : Math.min(100, Math.max(0, pct))
  const dashOffset = circumference * (1 - clamped / 100)

  return (
    <Svg height={size} style={{ transform: [{ rotate: '-90deg' }] }} viewBox="0 0 80 80" width={size}>
      <Circle cx="40" cy="40" fill="none" r={radius} stroke="#FBE3E2" strokeWidth="7" />
      {pct != null ? (
        <Circle
          cx="40"
          cy="40"
          fill="none"
          r={radius}
          stroke={colors.success}
          strokeDasharray={`${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          strokeWidth="7"
        />
      ) : null}
    </Svg>
  )
}
