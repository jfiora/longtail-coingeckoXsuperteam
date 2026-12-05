import { createMMKV } from 'react-native-mmkv'

const storage = createMMKV({ id: 'follows' })

/** Follows saved before a wallet is connected. */
export const DEVICE_FOLLOWS = 'device'

const listeners = new Set<() => void>()
let version = 0

function touch(): void {
  version += 1
  for (const listener of listeners) listener()
}

export function subscribeFollows(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function followSnapshot(): number {
  return version
}

function key(address: string, assetId: string): string {
  return `follow:${address}:${assetId}`
}

export function readFollowed(address: string, assetId: string): boolean {
  return storage.getString(key(address, assetId)) === '1'
}

export function listFollowed(address: string): string[] {
  if (!address) return []
  const prefix = `follow:${address}:`
  return storage
    .getAllKeys()
    .filter((name) => name.startsWith(prefix) && storage.getString(name) === '1')
    .map((name) => name.slice(prefix.length))
}

export function saveFollowed(address: string, assetId: string, followed: boolean): void {
  if (followed) storage.set(key(address, assetId), '1')
  else storage.remove(key(address, assetId))
  touch()
}
