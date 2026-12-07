// Receipts theme: light + crimson. The only place that defines colors, type, radii, spacing and shadows.
// Source of truth: design/receipts/tokens.css and design/receipts/android/ReceiptsTheme.kt.
// src/global.css repeats the colors for uniwind and heroui-native; src/lib/theme.test.ts keeps both in sync.
//
// Crimson is brand, verification and active state. It is never a color for losses, declines or errors:
// a move down uses tertiary, a warning uses warning.

export const colors = {
  crimson: '#B81D2B',
  crimsonSoft: '#FFEDEB',
  success: '#15803D',
  onSuccess: '#FFFFFF',
  successContainer: '#DCFCE7',
  onSuccessContainer: '#14532D',
  warning: '#B45309',
  onWarning: '#FFFFFF',
  warningContainer: '#FEF3C7',
  onWarningContainer: '#78350F',
  primary: '#930019',
  onPrimary: '#FFFFFF',
  primaryContainer: '#B81D2B',
  onPrimaryContainer: '#FFCCCA',
  secondary: '#9D4140',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#FFDAD8',
  onSecondaryContainer: '#772426',
  tertiary: '#004D63',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#E0F4FF',
  onTertiaryContainer: '#003546',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  background: '#FFF8F7',
  onBackground: '#271817',
  surface: '#FFF8F7',
  surfaceDim: '#F0D4D2',
  surfaceBright: '#FFFFFF',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#FFF0EF',
  surfaceContainer: '#FFE9E7',
  surfaceContainerHigh: '#FEE2E0',
  surfaceContainerHighest: '#F9DCDA',
  onSurface: '#271817',
  surfaceVariant: '#FFDAD8',
  onSurfaceVariant: '#5B403F',
  outline: '#8F706E',
  outlineVariant: '#E3BEBC',
  inverseSurface: '#3D2C2B',
  inverseOnSurface: '#FFEDEB',
  inversePrimary: '#FFB3B0',
  /** outline-variant at 60%: the card and chip border in the design (`border-light-outline-variant/60`). */
  hairline: 'rgba(227, 190, 188, 0.6)',
  /** crimson at 20%: the border of crimson-soft callouts (`border-crimson/20`). */
  crimsonLine: 'rgba(184, 29, 43, 0.2)',
} as const

/** Font family names, as registered by useReceiptsFonts. One family name per weight. */
export const fonts = {
  display: 'SpaceGrotesk_700Bold',
  displaySemi: 'SpaceGrotesk_600SemiBold',
  body: 'SplineSans_400Regular',
  bodyMedium: 'SplineSans_500Medium',
  label: 'SplineSans_600SemiBold',
  labelBold: 'SplineSans_700Bold',
  mono: 'SpaceMono_400Regular',
  monoBold: 'SpaceMono_700Bold',
} as const

const tabular = ['tabular-nums'] as 'tabular-nums'[]

/**
 * Type scale from tokens.css (`.text-*`). Space Grotesk for display, headline and title;
 * Spline Sans for body and labels; Space Mono for numbers.
 * monoLg and monoDisplay extend the scale for large prices; they reuse headline and display metrics.
 */
export const typeScale = {
  displayLg: { fontFamily: fonts.display, fontSize: 40, lineHeight: 46, letterSpacing: -0.5 },
  displayLgMobile: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.4 },
  headlineLg: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.3 },
  headlineLgMobile: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  headlineMd: { fontFamily: fonts.displaySemi, fontSize: 20, lineHeight: 26, letterSpacing: -0.1 },
  titleLg: { fontFamily: fonts.displaySemi, fontSize: 18, lineHeight: 24, letterSpacing: 0 },
  titleMd: { fontFamily: fonts.displaySemi, fontSize: 15, lineHeight: 20, letterSpacing: 0 },
  bodyMd: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  bodySm: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, letterSpacing: 0 },
  labelLg: { fontFamily: fonts.label, fontSize: 14, lineHeight: 18, letterSpacing: 0.1 },
  labelSm: { fontFamily: fonts.label, fontSize: 11, lineHeight: 14, letterSpacing: 0.3 },
  monoMd: { fontFamily: fonts.monoBold, fontSize: 14, lineHeight: 18, letterSpacing: -0.2, fontVariant: tabular },
  monoSm: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 0, fontVariant: tabular },
  monoLg: { fontFamily: fonts.monoBold, fontSize: 20, lineHeight: 26, letterSpacing: -0.2, fontVariant: tabular },
  monoDisplay: { fontFamily: fonts.monoBold, fontSize: 28, lineHeight: 34, letterSpacing: -0.4, fontVariant: tabular },
} as const

export const radii = {
  sm: 8,
  base: 12,
  md: 16,
  lg: 20,
  xl: 28,
  full: 999,
} as const

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  section: 32,
  page: 16,
} as const

/** Crimson-tinted shadows from the design (`rgba(147,0,25,…)`). */
export const shadows = {
  card: {
    elevation: 1,
    shadowColor: colors.primary,
    shadowOffset: { height: 6, width: 0 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
  },
  chip: {
    elevation: 2,
    shadowColor: colors.primary,
    shadowOffset: { height: 4, width: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },
  bar: {
    elevation: 8,
    shadowColor: colors.primary,
    shadowOffset: { height: 12, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
} as const

/** Shared surfaces. Screens compose these instead of repeating borders and paddings. */
export const surfaces = {
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: colors.hairline,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: space.md,
    ...shadows.card,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary, ...shadows.chip },
  chipOff: { backgroundColor: colors.surfaceContainerLowest, borderColor: colors.hairline },
  chip: {
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 2,
  },
  primaryButton: {
    alignItems: 'center' as const,
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingHorizontal: space.lg + 2,
    paddingVertical: space.md,
  },
} as const

/** Direction of a price move. Down is tertiary, never crimson. */
export const moveTone = {
  up: colors.success,
  down: colors.tertiary,
  flat: colors.onSurfaceVariant,
  none: colors.onSurfaceVariant,
} as const

export const stanceTone = {
  BULLISH: { fg: colors.onSuccessContainer, bg: colors.successContainer },
  BEARISH: { fg: colors.onTertiaryContainer, bg: colors.tertiaryContainer },
  WAIT: { fg: colors.onSurfaceVariant, bg: colors.surfaceContainer },
} as const

/**
 * Extended brand & hero monolith palette from DESIGN_SYSTEM.md:
 * Strategy Bitcoin Flame, Obsidian Hero Dark, Crimson Brief Monolith, Phantom, and Share Card themes.
 */
export const brand = {
  btcOrange: '#F7931A',
  ember: '#FF6B00',
  goldCore: '#FFE45E',
  flameCoreLight: '#FFF8C9',
  flameMidGold: '#FFD23F',
  flameRed: '#FF3B1F',
  flameDeep: '#B80024',
  laserRed: '#FF1744',

  obsidian: '#130B0A',
  obsidianSplash: '#120B0D',
  obsidianHotStart: '#1C0508',
  obsidianHotMid: '#120406',
  obsidianHotEnd: '#260904',
  obsidianBriefSheet: '#130206',

  briefStage: '#090103',
  briefHeader: '#0D0104',
  briefCardStart: '#C8062B',
  briefCardMid: '#8F001B',
  briefCardEnd: '#230108',
  briefAccent: '#FF335C',
  briefRose: '#FFD5DF',
  briefRoseLight: '#FFB8C6',
  briefRoseMuted: '#FFB3C1',
  briefText: '#FFF8F8',

  mintGlow: '#5DF2A2',
  roseNeg: '#FF6B81',
  roseNegLight: '#FF8FA3',
  amberWarn: '#FFB84D',
  amberGold: '#FFB347',

  phantomPurple: '#512DA8',
  phantomPurpleDark: '#4527A0',
  phantomLavender: '#AB9FF2',

  dockLight: 'rgba(255, 250, 249, 0.95)',
  dockLightStroke: 'rgba(184, 29, 43, 0.22)',
  dockDark: 'rgba(65, 3, 15, 0.95)',
  dockDarkStroke: 'rgba(255, 157, 170, 0.35)',
  cyberDot: 'rgba(147, 0, 25, 0.08)',
} as const

export type ShareCardThemeId = 'orange' | 'crimson' | 'edgar'

export const shareCardThemes: Record<
  ShareCardThemeId,
  {
    id: ShareCardThemeId
    label: string
    swatch: string
    bgStart: string
    bgMid: string
    bgEnd: string
    border: string
    textPrimary: string
    textMuted: string
    hairline: string
    accent: string
    brandBlockBg: string
    brandBlockText: string
    flare: string
    pnlUp: string
    pnlDown: string
    isLight: boolean
  }
> = {
  orange: {
    id: 'orange',
    label: 'Strategy₿',
    swatch: '#F7931A',
    bgStart: '#12100E',
    bgMid: '#09090B',
    bgEnd: '#1D0F04',
    border: 'rgba(247, 147, 26, 0.42)',
    textPrimary: '#FFFFFF',
    textMuted: 'rgba(255, 255, 255, 0.58)',
    hairline: 'rgba(255, 255, 255, 0.14)',
    accent: '#F7931A',
    brandBlockBg: '#F7931A',
    brandBlockText: '#09090B',
    flare: 'rgba(247, 147, 26, 0.24)',
    pnlUp: '#5DF2A2',
    pnlDown: '#FF6B81',
    isLight: false,
  },
  crimson: {
    id: 'crimson',
    label: 'Crimson Seal',
    swatch: '#DC143C',
    bgStart: '#7A0018',
    bgMid: '#240108',
    bgEnd: '#0A0103',
    border: 'rgba(255, 130, 152, 0.36)',
    textPrimary: '#FFF8F8',
    textMuted: 'rgba(255, 213, 223, 0.68)',
    hairline: 'rgba(255, 255, 255, 0.16)',
    accent: '#FF335C',
    brandBlockBg: '#FF335C',
    brandBlockText: '#FFFFFF',
    flare: 'rgba(255, 51, 92, 0.28)',
    pnlUp: '#5DF2A2',
    pnlDown: '#FF6B81',
    isLight: false,
  },
  edgar: {
    id: 'edgar',
    label: 'Editorial',
    swatch: '#FAF7F4',
    bgStart: '#FFFFFF',
    bgMid: '#FAF7F4',
    bgEnd: '#F3ECE6',
    border: 'rgba(20, 14, 15, 0.18)',
    textPrimary: '#110C0D',
    textMuted: '#5C4E50',
    hairline: 'rgba(17, 12, 13, 0.14)',
    accent: '#D90429',
    brandBlockBg: '#F7931A',
    brandBlockText: '#FFFFFF',
    flare: 'rgba(247, 147, 26, 0.14)',
    pnlUp: '#15803D',
    pnlDown: '#C8062B',
    isLight: true,
  },
}
