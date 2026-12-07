import { useSyncExternalStore } from 'react'

let immersiveBrief = false
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

export function setImmersiveBrief(next: boolean): void {
  if (immersiveBrief === next) return
  immersiveBrief = next
  emit()
}

export function useImmersiveBrief(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => immersiveBrief,
    () => false,
  )
}
