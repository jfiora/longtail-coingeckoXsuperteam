import { SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk'
import { SpaceMono_400Regular, SpaceMono_700Bold } from '@expo-google-fonts/space-mono'
import {
  SplineSans_400Regular,
  SplineSans_500Medium,
  SplineSans_600SemiBold,
  SplineSans_700Bold,
} from '@expo-google-fonts/spline-sans'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'

import { fonts } from './theme.ts'

SplashScreen.preventAutoHideAsync().catch(() => undefined)

/**
 * Loads Space Grotesk, Spline Sans and Space Mono. The splash stays up until they load.
 * On failure the UI still opens with the system font.
 */
export function useReceiptsFonts(): boolean {
  const [loaded, error] = useFonts({
    [fonts.display]: SpaceGrotesk_700Bold,
    [fonts.displaySemi]: SpaceGrotesk_600SemiBold,
    [fonts.body]: SplineSans_400Regular,
    [fonts.bodyMedium]: SplineSans_500Medium,
    [fonts.label]: SplineSans_600SemiBold,
    [fonts.labelBold]: SplineSans_700Bold,
    [fonts.mono]: SpaceMono_400Regular,
    [fonts.monoBold]: SpaceMono_700Bold,
  })

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => undefined)
  }, [loaded, error])

  return loaded || error != null
}
