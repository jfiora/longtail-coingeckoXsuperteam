import Ionicons from '@expo/vector-icons/Ionicons'
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs'
import type { ComponentProps } from 'react'
import { Pressable, Text, View } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { fonts, theme } from '@/theme/theme'

const ICONS: Record<string, readonly [ComponentProps<typeof Ionicons>['name'], ComponentProps<typeof Ionicons>['name']]> =
  {
    feed: ['newspaper', 'newspaper-outline'],
    screener: ['pulse', 'pulse-outline'],
    follows: ['bookmark', 'bookmark'],
    record: ['ribbon', 'ribbon-outline'],
    settings: ['person', 'person-outline'],
  }

const BAR = 58
const LIFT = 22

type TabRoute = BottomTabBarProps['state']['routes'][number]

export function ShellUiTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { isDark, isLight, mutedColor } = useTheme()
  const bar = isLight ? theme.card : '#111111'
  const border = isDark ? '#1F2937' : theme.border
  const visible = state.routes.filter((route) => !descriptors[route.key]?.options.hidden)

  function open(route: TabRoute) {
    const focused = state.routes[state.index]?.key === route.key
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
    if (!focused && !event.defaultPrevented) navigateToTab(route.key)
  }

  return (
    <View style={{ paddingBottom: insets.bottom, paddingTop: LIFT }}>
      <View style={[styles.bar, { backgroundColor: bar, borderTopColor: border }]} />
      <View style={styles.row}>
        {visible.map((route) => {
          const focused = state.routes[state.index]?.key === route.key
          const icons = ICONS[route.name] ?? (['ellipse', 'ellipse-outline'] as const)
          const title = descriptors[route.key]?.options.title ?? route.name
          const color = focused ? theme.crimson : mutedColor
          if (route.name === 'follows') {
            return (
              <Pressable
                accessibilityLabel={title}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                key={route.key}
                onPress={() => open(route)}
                style={styles.slot}
              >
                <View style={[styles.bump, { backgroundColor: bar }]}>
                  <View style={styles.button}>
                    <Ionicons color="#FFFFFF" name="bookmark" size={22} />
                  </View>
                </View>
                <View style={styles.iconSpacer} />
                <Text numberOfLines={1} style={[styles.label, { color: theme.crimson }]}>{title}</Text>
              </Pressable>
            )
          }
          return (
            <Pressable
              accessibilityLabel={title}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              key={route.key}
              onPress={() => open(route)}
              style={styles.slot}
            >
              <Ionicons color={color} name={focused ? icons[0] : icons[1]} size={22} />
              <Text numberOfLines={1} style={[styles.label, { color }]}>{title}</Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = {
  bar: {
    borderTopWidth: 1,
    height: BAR,
  },
  row: {
    alignItems: 'flex-end' as const,
    flexDirection: 'row' as const,
    height: BAR,
    left: 0,
    position: 'absolute' as const,
    right: 0,
    top: LIFT,
  },
  slot: {
    alignItems: 'center' as const,
    flex: 1,
    gap: 3,
    height: BAR,
    justifyContent: 'flex-end' as const,
    paddingBottom: 8,
  },
  label: { fontFamily: fonts.sansSemi, fontSize: 11 },
  iconSpacer: { height: 22 },
  bump: {
    alignItems: 'center' as const,
    borderRadius: 26,
    height: 52,
    justifyContent: 'center' as const,
    position: 'absolute' as const,
    top: -18,
    width: 52,
  },
  button: {
    alignItems: 'center' as const,
    backgroundColor: theme.crimson,
    borderRadius: 22,
    elevation: 3,
    height: 44,
    justifyContent: 'center' as const,
    shadowColor: '#141413',
    shadowOffset: { height: 3, width: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    width: 44,
  },
}
