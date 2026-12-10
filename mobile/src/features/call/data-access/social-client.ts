import { createMMKV } from 'react-native-mmkv'

const storage = createMMKV({ id: 'calls' })
const HEX32 = /^[0-9a-f]{32}$/

function legacyKey(address: string, assetId: string): string {
  return `call:${address}:${assetId}`
}

function historyKey(address: string): string {
  return `calls-history:${address}`
}

type SavedEntry = { assetId: string; id: string }

function readHistory(address: string): SavedEntry[] {
  if (!address) return []
  const raw = storage.getString(historyKey(address))
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is SavedEntry =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as SavedEntry).assetId === 'string' &&
        typeof (item as SavedEntry).id === 'string' &&
        HEX32.test((item as SavedEntry).id),
    )
  } catch {
    return []
  }
}

export function readCallId(address: string, assetId: string): string | null {
  const hist = readHistory(address).find((e) => e.assetId === assetId)
  if (hist) return hist.id
  const value = storage.getString(legacyKey(address, assetId))
  return value && HEX32.test(value) ? value : null
}

/** Appends a call id to the wallet's history without overwriting previous calls for the same asset. */
export function saveCallId(address: string, assetId: string, id: string): void {
  if (!address || !assetId || !HEX32.test(id)) return
  storage.set(legacyKey(address, assetId), id)
  const existing = readHistory(address).filter((e) => e.id !== id)
  const next = [{ assetId, id }, ...existing].slice(0, 100)
  storage.set(historyKey(address), JSON.stringify(next))
}

export function forgetCallId(address: string, assetId: string, id?: string): void {
  if (!address) return
  if (id) {
    const next = readHistory(address).filter((e) => e.id !== id)
    storage.set(historyKey(address), JSON.stringify(next))
    if (storage.getString(legacyKey(address, assetId)) === id) {
      storage.remove(legacyKey(address, assetId))
    }
    return
  }
  storage.remove(legacyKey(address, assetId))
  const next = readHistory(address).filter((e) => e.assetId !== assetId)
  storage.set(historyKey(address), JSON.stringify(next))
}

export function listSavedCalls(address: string): SavedEntry[] {
  if (!address) return []
  const byId = new Map<string, SavedEntry>()
  for (const entry of readHistory(address)) {
    byId.set(entry.id, entry)
  }
  const prefix = `call:${address}:`
  for (const k of storage.getAllKeys()) {
    if (!k.startsWith(prefix)) continue
    const value = storage.getString(k)
    if (!value || !HEX32.test(value) || byId.has(value)) continue
    byId.set(value, { assetId: k.slice(prefix.length), id: value })
  }
  return [...byId.values()]
}
