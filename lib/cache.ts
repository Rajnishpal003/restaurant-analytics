type CacheEntry<T> = { value: T; expiresAt: number }
const mem = new Map<string, CacheEntry<unknown>>()

export function cacheGet<T>(key: string): T | undefined {
  const e = mem.get(key)
  if (!e) return
  if (e.expiresAt < Date.now()) {
    mem.delete(key)
    return
  }
  return e.value as T
}

export function cacheSet<T>(key: string, value: T, ttlMs = 10_000) {
  mem.set(key, { value, expiresAt: Date.now() + ttlMs })
}

export function cacheKey(obj: any) {
  return JSON.stringify(obj, Object.keys(obj).sort())
}
