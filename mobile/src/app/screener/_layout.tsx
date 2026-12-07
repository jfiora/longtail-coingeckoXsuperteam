import { Stack } from 'expo-router/stack'

export default function ScreenerLayout() {
  return (
    <Stack screenOptions={{ gestureEnabled: true, headerShown: false }}>
      <Stack.Screen name="index" options={{ title: 'Tape' }} />
      <Stack.Screen name="[id]" options={{ title: 'Check & Call' }} />
    </Stack>
  )
}
