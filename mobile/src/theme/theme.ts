// Light Mode + Institutional Crimson. Crimson is brand, verification, and active state.
// It is never a color for losses, declines, or errors.

export const theme = {
  bg: '#F7F6F3',
  card: '#FFFFFF',
  subtle: '#EFEDE8',
  border: '#E5E2DA',
  ink: '#141413',
  slate: '#57554E',
  muted: '#8A877E',
  crimson: '#C41E3A',
  crimsonPressed: '#8E1228',
  crimsonTint: '#FDF2F4',
  emerald: '#0F766E',
  emeraldTint: '#ECFDF5',
  cobalt: '#1D4ED8',
  cobaltTint: '#EFF6FF',
  amber: '#B45309',
  amberTint: '#FFFBEB',
  neutral: '#475569',
  neutralTint: '#F1F5F9',
} as const

export const fonts = {
  sans: 'Inter_500Medium',
  sansSemi: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
} as const

export const stanceTone = {
  BULLISH: { fg: theme.emerald, bg: theme.emeraldTint },
  BEARISH: { fg: theme.cobalt, bg: theme.cobaltTint },
  WAIT: { fg: theme.neutral, bg: theme.neutralTint },
} as const
