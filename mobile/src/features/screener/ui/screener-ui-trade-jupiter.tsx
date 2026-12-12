import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { Linking, Pressable, StyleSheet, Text } from 'react-native'

import { DaylightCard } from '@/features/design/ui/macro-brand-lockup'
import { USDC_MINT, jupiterSwapUrl } from '@/lib/jupiter'
import { colors, fonts, radii } from '@/theme/theme'

/**
 * External "Trade on Jupiter" link. The app itself stays paper and devnet; this only opens jup.ag in the
 * browser or the Jupiter app. Disabled, with a short reason, when the asset has no Solana mint.
 */
export function ScreenerUiTradeJupiter({ mint, ticker }: { mint: string | null | undefined; ticker: string }) {
  const url = jupiterSwapUrl(mint)
  const sellLabel = url?.includes(`sell=${USDC_MINT}`) ? 'USDC' : 'SOL'

  return (
    <DaylightCard style={styles.card}>
      <Pressable
        accessibilityHint={url ? 'Opens jup.ag outside the app' : undefined}
        accessibilityLabel={`Trade ${ticker} on Jupiter`}
        accessibilityRole="link"
        accessibilityState={{ disabled: !url }}
        disabled={!url}
        onPress={() => {
          if (url) void Linking.openURL(url)
        }}
        style={({ pressed }) => [styles.button, !url && styles.buttonOff, pressed && url ? styles.pressed : null]}
      >
        <Text style={[styles.buttonText, !url && styles.buttonTextOff]}>Trade on Jupiter</Text>
        <MaterialIcons color={url ? colors.onPrimary : colors.onSurfaceVariant} name="open-in-new" size={16} />
      </Pressable>
      <Text style={styles.note}>
        {url
          ? `Real trade with real funds on Solana mainnet, outside this app. Opens Jupiter to swap ${sellLabel} for $${ticker}. MacroStrategy calls stay paper on devnet.`
          : `No Solana mint for $${ticker}, so there is nothing to trade on Jupiter.`}
      </Text>
    </DaylightCard>
  )
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  buttonOff: { backgroundColor: colors.surfaceContainer },
  buttonText: { color: colors.onPrimary, fontFamily: fonts.displaySemi, fontSize: 14 },
  buttonTextOff: { color: colors.onSurfaceVariant },
  card: { gap: 8 },
  note: { color: colors.onSurfaceVariant, fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16 },
  pressed: { opacity: 0.85 },
})
