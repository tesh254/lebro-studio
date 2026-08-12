// threads tracks the durable thread ids the developer has exercised in this
// Studio session. The lebro Store contract exposes GetThread by id but no
// listing, so the Threads page shows what this session has touched rather than
// enumerating the store. A follow-up that adds a ListThreads route can replace
// this with a real listing.

const STORAGE_KEY = 'lebro-studio.threads'

export function recordThread(id: string): void {
  if (!id) return
  const ids = new Set(loadThreads())
  ids.add(id)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
  } catch {
    // localStorage can be unavailable (private mode, SSR); the page still works
    // without persistence.
  }
}

export function loadThreads(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

export function forgetThread(id: string): void {
  const ids = loadThreads().filter((existing) => existing !== id)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // ignored, see recordThread
  }
}
