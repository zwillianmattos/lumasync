import { useSyncExternalStore } from 'react'
import type { ClientDb, Live, ServerInfo } from '@lumasync/core/types.ts'

export interface State {
  phase: 'connecting' | 'pin' | 'ready'
  online: boolean
  pinError: string
  db: ClientDb | null
  live: Live | null
  info: ServerInfo | null
  toast: { text: string; bad: boolean } | null
}

let state: State = { phase: 'connecting', online: false, pinError: '', db: null, live: null, info: null, toast: null }
const listeners = new Set<() => void>()
export const setState = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach((f) => f()) }
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
export const useStore = <T>(select: (s: State) => T): T => useSyncExternalStore(subscribe, () => select(state))

let toastTimer = 0
export function toast(text: string, bad = false): void {
  clearTimeout(toastTimer)
  setState({ toast: { text, bad } })
  toastTimer = window.setTimeout(() => setState({ toast: null }), bad ? 5000 : 2600)
}

export const useEmulating = (): boolean => useStore((s) => s.db?.settings.output === 'emulador')
