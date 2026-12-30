import { useEffect, useSyncExternalStore } from 'react'

let current = location.hash
let unsavedPages = 0
let skipGuard = false
const listeners = new Set<() => void>()

addEventListener('hashchange', () => {
  if (location.hash === current) return
  if (unsavedPages && !skipGuard && !confirm('Sair sem salvar? As mudanças serão perdidas.')) {
    history.pushState(null, '', current || '#/')
    return
  }
  skipGuard = false
  current = location.hash
  listeners.forEach((f) => f())
})

const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }

/** Hash route segments, e.g. `#/musicas/123`. */
export function useRoute(): string[] {
  const hash = useSyncExternalStore(subscribe, () => current)
  return hash.replace(/^#\/?/, '').split('/').map((p) => { try { return decodeURIComponent(p) } catch { return '' } })
}

/** Bypasses the unsaved changes prompt. */
export function go(path: string): void {
  skipGuard = true
  location.hash = path
  if (location.hash === current) skipGuard = false
}

export function useUnsavedGuard(unsaved: boolean): void {
  useEffect(() => {
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    unsavedPages++
    addEventListener('beforeunload', warn)
    return () => { unsavedPages--; removeEventListener('beforeunload', warn) }
  }, [unsaved])
}
