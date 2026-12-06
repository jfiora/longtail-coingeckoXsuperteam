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
