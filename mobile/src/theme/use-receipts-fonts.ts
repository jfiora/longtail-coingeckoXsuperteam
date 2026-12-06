import { Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter'
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'

import { fonts } from './theme.ts'

SplashScreen.preventAutoHideAsync().catch(() => undefined)

/** Loads Inter and JetBrains Mono. On failure the UI still opens with the system font. */
export function useEditorialFonts(): boolean {
  const [loaded, error] = useFonts({
    [fonts.sans]: Inter_500Medium,
    [fonts.sansSemi]: Inter_600SemiBold,
    [fonts.sansBold]: Inter_700Bold,
    [fonts.mono]: JetBrainsMono_400Regular,
    [fonts.monoMedium]: JetBrainsMono_500Medium,
    [fonts.monoBold]: JetBrainsMono_700Bold,
  })

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => undefined)
  }, [loaded, error])

  return loaded || error != null
}
