import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs'
import type { ComponentProps } from 'react'
import { Pressable, Text, View } from 'react-native'

import { colors, radii, shadows, space, typeScale } from '@/theme/theme'

type IconName = ComponentProps<typeof MaterialIcons>['name']

/** [selected, idle]. Material icons, as in the Receipts bottom nav. */
const ICONS: Record<string, readonly [IconName, IconName]> = {
  feed: ['feed', 'feed'],
  screener: ['candlestick-chart', 'candlestick-chart'],
  follows: ['bookmark', 'bookmark-border'],
  record: ['verified', 'verified'],
  settings: ['person', 'person-outline'],
}

type TabRoute = BottomTabBarProps['state']['routes'][number]

/** Floating pill nav from design/receipts: active tab on crimson-soft in primary, the rest on-surface-variant. */
export function ShellUiTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const visible = state.routes.filter((route) => !descriptors[route.key]?.options.hidden)

  function open(route: TabRoute) {
    const focused = state.routes[state.index]?.key === route.key
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
    if (!focused && !event.defaultPrevented) navigateToTab(route.key)
  }

  return (
    <View style={[styles.dock, { paddingBottom: insets.bottom + space.md }]}>
      <View accessibilityRole="tablist" style={styles.bar}>
        {visible.map((route) => {
          const focused = state.routes[state.index]?.key === route.key
          const icons = ICONS[route.name] ?? (['circle', 'radio-button-unchecked'] as const)
          const title = descriptors[route.key]?.options.title ?? route.name
          const color = focused ? colors.primary : colors.onSurfaceVariant
          return (
            <Pressable
              accessibilityLabel={title}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              key={route.key}
              onPress={() => open(route)}
              style={[styles.item, focused ? styles.itemOn : null]}
            >
              <MaterialIcons color={color} name={focused ? icons[0] : icons[1]} size={20} />
              <Text numberOfLines={1} style={[styles.label, { color }]}>
                {title}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = {
  dock: {
    backgroundColor: colors.background,
    paddingHorizontal: space.page,
    paddingTop: space.sm,
  },
  bar: {
    ...shadows.bar,
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: colors.hairline,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row' as const,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
  },
  item: {
    alignItems: 'center' as const,
    borderRadius: radii.full,
    flex: 1,
    gap: 2,
    justifyContent: 'center' as const,
    minHeight: 48,
    paddingVertical: space.xs,
  },
  itemOn: { backgroundColor: colors.crimsonSoft },
  label: typeScale.labelSm,
}
