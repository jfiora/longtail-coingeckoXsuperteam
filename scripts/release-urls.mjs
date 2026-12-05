// Preflight for scripts/release-apk.sh. Same rules as mobile/src/lib/config.ts
// (normalizeBaseUrl, isPrivateHost, releaseBaseUrl). The app enforces them again
// inside the release bundle. Keep the two copies in step.

export function normalizeBaseUrl(raw) {
  const value = raw?.trim()
  if (!value) return null
  let url
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  if (url.search || url.hash || url.username || url.password) return null
  return `${url.origin}${url.pathname}`.replace(/\/+$/, '')
}

export function isPrivateHost(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return true
  if (host === '::1' || host === '0.0.0.0') return true
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host)
  if (!match) return false
  const parts = match.slice(1).map(Number)
  if (parts.some((part) => part > 255)) return false
  const [a, b] = parts
  if (a === 0 || a === 10 || a === 127) return true
  if (a === 192 && b === 168) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  return false
}

export function releaseBaseUrl(raw, release) {
  const normalized = normalizeBaseUrl(raw)
  if (!normalized || !release) return normalized
  const url = new URL(normalized)
  if (url.protocol !== 'https:') return null
  if (isPrivateHost(url.hostname)) return null
  return normalized
}
