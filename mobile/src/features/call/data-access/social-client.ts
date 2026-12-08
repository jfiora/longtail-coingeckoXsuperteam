import { createMMKV } from 'react-native-mmkv'

const storage = createMMKV({ id: 'calls' })

function key(address: string, assetId: string): string {
  return `call:${address}:${assetId}`
}

export function readCallId(address: string, assetId: string): string | null {
  const value = storage.getString(key(address, assetId))
  return value && /^[0-9a-f]{32}$/.test(value) ? value : null
}

export function saveCallId(address: string, assetId: string, id: string): void {
  storage.set(key(address, assetId), id)
}

export function forgetCallId(address: string, assetId: string): void {
  storage.remove(key(address, assetId))
}

export function listSavedCalls(address: string): { assetId: string; id: string }[] {
  if (!address) return []
  const prefix = `call:${address}:`
  return storage
    .getAllKeys()
    .filter((k) => k.startsWith(prefix))
    .flatMap((k) => {
      const value = storage.getString(k)
      if (!value || !/^[0-9a-f]{32}$/.test(value)) return []
      return [{ assetId: k.slice(prefix.length), id: value }]
    })
}
