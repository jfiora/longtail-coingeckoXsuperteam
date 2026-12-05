import '../global.css'

import { Tabs } from 'expo-router/js-tabs'
import { AppProviders } from '@/features/core/data-access/app-providers'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiTabBar } from '@/features/shell/ui/shell-ui-tab-bar'
import { useEditorialFonts } from '@/theme/use-editorial-fonts'

export const unstable_settings = {
  anchor: 'follows',
}

export default function Layout() {
  const ready = useEditorialFonts()
  if (!ready) return null
  return (
    <AppProviders>
      <AppTabs />
    </AppProviders>
  )
}

function AppTabs() {
  const { backgroundColor, mutedColor, tintColor } = useTheme()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor },
        tabBarActiveTintColor: tintColor,
        tabBarHideOnKeyboard: true,
        tabBarInactiveTintColor: mutedColor,
      }}
      tabBar={(props) => <ShellUiTabBar {...props} />}
    >
      <Tabs.Screen name="feed" options={{ title: 'Feed' }} />
      <Tabs.Screen name="screener" options={{ title: 'Screener' }} />
      <Tabs.Screen name="follows" options={{ title: 'Follows' }} />
      <Tabs.Screen name="record" options={{ title: 'Record' }} />
      <Tabs.Screen name="(wallet)" options={{ href: null }} />
      <Tabs.Screen name="tools" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ title: 'Profile' }} />
    </Tabs>
  )
}
