import Ionicons from '@expo/vector-icons/Ionicons'
import { cn } from 'heroui-native/utils'
import type { ComponentProps } from 'react'
import { Pressable, Text, View } from 'react-native'

import type { Theme } from '@/features/shell/data-access/use-theme'
import { setTheme, useTheme } from '@/features/shell/data-access/use-theme'
import { colors } from '@/theme/theme'

type ThemeIcon = ComponentProps<typeof Ionicons>['name']

const themeIcons: Record<Theme, ThemeIcon> = {
  dark: 'moon-outline',
  light: 'sunny-outline',
  system: 'phone-portrait-outline',
}

export function ShellUiThemeSwitcher() {
  const { activeTheme, themes } = useTheme()

  return (
    <View className="flex-row rounded-full border border-outline-variant bg-surface-container-lowest p-1">
      {themes.map((theme) => {
        const isSelected = activeTheme === theme.name

        return (
          <ThemeSwitcherItem
            icon={themeIcons[theme.name]}
            isSelected={isSelected}
            key={theme.name}
            label={theme.label}
            onPress={() => setTheme(theme.name)}
          />
        )
      })}
    </View>
  )
}

function ThemeSwitcherItem({
  icon,
  isSelected,
  label,
  onPress,
}: {
  icon: ThemeIcon
  isSelected: boolean
  label: string
  onPress(): void
}) {
  const color = isSelected ? colors.primary : colors.onSurfaceVariant

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      className={cn(
        'min-h-16 flex-1 items-center justify-center gap-1 rounded-full px-2 py-2',
        isSelected ? 'bg-crimson-soft' : 'bg-transparent',
      )}
      onPress={onPress}
    >
      <Ionicons color={color} name={icon} size={22} />
      <Text className="font-label text-label-lg" style={{ color }}>
        {label}
      </Text>
    </Pressable>
  )
}
