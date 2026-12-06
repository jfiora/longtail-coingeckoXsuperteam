import type { SignInPayload } from '@wallet-ui/react-native-kit'
import { Text, View } from 'react-native'

export function WalletUiSignInPayload({ data, label }: { data: SignInPayload; label: string }) {
  return (
    <View className="gap-2 rounded-2xl border border-outline-variant bg-surface-container-low p-3">
      <Text className="font-label text-label-lg text-on-surface">{label}</Text>
      <Text className="font-mono text-mono-sm text-on-surface-variant" selectable>
        {JSON.stringify(data, null, 2)}
      </Text>
    </View>
  )
}
