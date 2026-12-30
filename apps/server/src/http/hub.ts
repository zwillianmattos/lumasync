import { randomUUID } from 'node:crypto'
import type { IncomingMessage, Server } from 'node:http'
import { WebSocketServer, type RawData, type WebSocket } from 'ws'
import type { ServerInfo, ServerMessage } from '@lumasync/core/types.ts'
import type { Caller } from '../commands/types.ts'
import type { Controller } from '../controller.ts'
import type { Store } from '../store.ts'
import { isLoopback, trustedHost } from './network.ts'
import { PinGate } from './pin.ts'

interface Incoming { type?: string; pin?: unknown; id?: number; name?: string; args?: Record<string, unknown> }

const send = (ws: WebSocket, m: ServerMessage) => { if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(m)) }

const HEARTBEAT_MS = 5000

export class Hub {
  private wss: WebSocketServer
  /** Authenticated sockets only. `pin`: PIN accepted at login, null when none was required. */
  private clients = new Map<WebSocket, Caller & { pin: string | null }>()
  private gate = new PinGate()
  private liveQueued = false
  private silent = new WeakSet<WebSocket>()
  private heartbeat = setInterval(() => this.checkSockets(), HEARTBEAT_MS)
  private controller: Controller
  private store: Store
  private info: (local: boolean) => ServerInfo

  constructor(http: Server, controller: Controller, store: Store, info: (local: boolean) => ServerInfo) {
    this.controller = controller
    this.store = store
    this.info = info
    this.wss = new WebSocketServer({
      server: http, path: '/ws', maxPayload: 60_000_000,
      verifyClient: ({ req, origin }: { req: IncomingMessage; origin: string }) => {
        if (!trustedHost(req.headers.host)) return false
        try { return !origin || new URL(origin).host === req.headers.host } catch { return false }
      },
    })
    this.wss.on('connection', (ws, req) => this.connect(ws, req))
    this.wss.on('error', () => {})
  }

  sendDb(): void {
    this.dropExpired()
    for (const [ws, c] of this.clients) send(ws, { type: 'db', db: this.controller.clientDb(c.local), info: this.info(c.local) })
  }

  private dropExpired(): void {
    const { pin, pinEnabled } = this.store.db.settings
    if (!pinEnabled) return
    for (const [ws, c] of this.clients) {
      if (c.local || c.pin === pin) continue
      this.clients.delete(ws)
      this.controller.callerLeft(c.id)
      ws.close()
    }
  }

  sendLive(): void {
    if (this.liveQueued) return
    this.liveQueued = true
    setImmediate(() => {
      this.liveQueued = false
      for (const ws of this.clients.keys()) send(ws, { type: 'live', live: this.controller.live })
    })
  }

  sendFrame(f: Uint8Array): void {
    for (const ws of this.clients.keys()) if (ws.readyState === ws.OPEN && ws.bufferedAmount < 20_000) ws.send(f)
  }

  private checkSockets(): void {
    for (const ws of this.wss.clients) {
      if (this.silent.has(ws)) { ws.terminate(); continue }
      this.silent.add(ws)
      ws.ping()
    }
  }

  close(): void {
    clearInterval(this.heartbeat)
    for (const ws of this.wss.clients) ws.terminate()
    this.wss.close()
  }

  private connect(ws: WebSocket, req: IncomingMessage): void {
    const caller: Caller = { id: randomUUID(), local: isLoopback(req) }
    const ip = req.socket.remoteAddress ?? ''
    if (caller.local || !this.store.db.settings.pinEnabled) this.enter(ws, caller)
    else send(ws, { type: 'needPin' })
    ws.on('pong', () => this.silent.delete(ws))
    ws.on('message', (data) => { this.receive(ws, caller, ip, data).catch((e) => console.error('Mensagem recusada', e)) })
    ws.on('close', () => { this.clients.delete(ws); this.controller.callerLeft(caller.id) })
    ws.on('error', () => ws.terminate())
  }

  private enter(ws: WebSocket, caller: Caller): void {
    const { pin, pinEnabled } = this.store.db.settings
    this.clients.set(ws, { ...caller, pin: pinEnabled ? pin : null })
    send(ws, { type: 'hello', info: this.info(caller.local), db: this.controller.clientDb(caller.local), live: this.controller.live })
  }

  private async receive(ws: WebSocket, caller: Caller, ip: string, data: RawData): Promise<void> {
    let m: Incoming
    try { m = JSON.parse(String(data)) } catch { return }
    if (!m || typeof m !== 'object') return
    if (m.type === 'ping') return send(ws, { type: 'pong' })
    if (!this.clients.has(ws)) {
      if (m.type !== 'pin') return
      const error = this.gate.check(ip, m.pin, this.store.db.settings.pin)
      if (error) send(ws, { type: 'needPin', error })
      else this.enter(ws, caller)
      return
    }
    const id = Number(m.id)
    try {
      send(ws, { type: 'reply', id, ok: true, result: (await this.controller.run(String(m.name), m.args ?? {}, caller)) ?? null })
    } catch (e) {
      send(ws, { type: 'reply', id, ok: false, error: e instanceof SyntaxError ? 'Arquivo ilegível' : (e as Error).message })
    }
  }
}
