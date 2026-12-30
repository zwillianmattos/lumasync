import type { CommandArgs, CommandName, CommandResult } from '@lumasync/core/commands.ts'
import type { ServerMessage } from '@lumasync/core/types.ts'
import { setState, toast } from './state.ts'

/** Kept outside React state: updates at 20 Hz. */
let frame = new Uint8Array(512)
export const currentFrame = () => frame

let ws: WebSocket | null = null
let nextId = 1
const pending = new Map<number, { ok: (v: unknown) => void; fail: (e: Error) => void }>()

const PIN_KEY = 'lumasync-pin'
export function sendPin(pin: string): void {
  localStorage.setItem(PIN_KEY, pin)
  if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'pin', pin }))
}

const HEARTBEAT_MS = 2000
const SILENCE_LIMIT_MS = 4000
/** Start of the current wait for a server message, 0 when not waiting. */
let waitingSince = 0

setInterval(() => {
  if (waitingSince && Date.now() - waitingSince > SILENCE_LIMIT_MS) disconnected()
  else if (!waitingSince && ws?.readyState === WebSocket.OPEN) {
    waitingSince = Date.now()
    ws.send(JSON.stringify({ type: 'ping' }))
  }
}, HEARTBEAT_MS)

function disconnected(): void {
  const old = ws
  ws = null
  waitingSince = 0
  if (old) { old.onmessage = null; old.onclose = null; old.close() }
  setState({ online: false })
  pending.forEach((p) => p.fail(new Error('Conexão perdida')))
  pending.clear()
  setTimeout(connect, 1000)
}

export function connect(): void {
  waitingSince = Date.now()
  const s = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`)
  ws = s
  s.binaryType = 'arraybuffer'
  s.onmessage = (e) => {
    waitingSince = 0
    if (typeof e.data !== 'string') { frame = new Uint8Array(e.data as ArrayBuffer); return }
    const m = JSON.parse(e.data) as ServerMessage
    if (m.type === 'needPin') {
      const saved = localStorage.getItem(PIN_KEY)
      if (m.error) localStorage.removeItem(PIN_KEY)
      if (saved && !m.error) sendPin(saved)
      else setState({ phase: 'pin', pinError: m.error ?? '' })
    } else if (m.type === 'hello') setState({ phase: 'ready', online: true, db: m.db, live: m.live, info: m.info, pinError: '' })
    else if (m.type === 'db') setState({ db: m.db, info: m.info })
    else if (m.type === 'live') setState({ live: m.live })
    else if (m.type === 'reply') {
      const p = pending.get(m.id)
      pending.delete(m.id)
      if (m.ok) p?.ok(m.result)
      else p?.fail(new Error(m.error))
    }
  }
  s.onclose = disconnected
}

type ArgsOf<N extends CommandName> = [keyof CommandArgs<N>] extends [never] ? [args?: Record<string, never>] : [args: CommandArgs<N>]

function send(name: string, args: object = {}): Promise<unknown> {
  return new Promise((ok, fail) => {
    if (ws?.readyState !== WebSocket.OPEN) { fail(new Error('Sem conexão com o LumaSync')); return }
    const id = nextId++
    pending.set(id, { ok, fail })
    ws.send(JSON.stringify({ type: 'cmd', id, name, args }))
  })
}

export function call<N extends CommandName>(name: N, ...[args]: ArgsOf<N>): Promise<CommandResult<N>> {
  return send(name, args) as Promise<CommandResult<N>>
}

/** `call` with error and success toasts. */
export async function act<N extends CommandName>(name: N, ...rest: [...ArgsOf<N>, done?: string]): Promise<boolean> {
  const [args, done] = rest as unknown[] as [args?: object, done?: string]
  try {
    await send(name, args)
    if (done) toast(done)
    return true
  } catch (e) {
    toast((e as Error).message, true)
    return false
  }
}
