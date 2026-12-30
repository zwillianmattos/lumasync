import { fork, type ChildProcess } from 'node:child_process'
import type { LinkStatus, Settings } from '@lumasync/core/types.ts'
import type { DriverConfig } from './drivers.ts'
import type { FromWorker, ToWorker } from './worker.ts'

const RESTART_DELAY_MS = 500

export class OutputManager {
  private child: ChildProcess | null = null
  private config: DriverConfig = { kind: 'emulador' }
  private closed = false
  private path: string
  private onStatus: (s: LinkStatus) => void
  private onEcho: (frame: Uint8Array) => void

  constructor(path: string, settings: Settings, onStatus: (s: LinkStatus) => void, onEcho: (f: Uint8Array) => void) {
    this.path = path
    this.onStatus = onStatus
    this.onEcho = onEcho
    this.config = toConfig(settings)
    this.start()
  }

  private start(): void {
    let child: ChildProcess
    try { child = fork(this.path, [], { serialization: 'advanced', execArgv: [] }) } catch (e) {
      this.restart((e as Error).message)
      return
    }
    this.child = child
    child.on('message', (m: FromWorker) => {
      if (m.type === 'status') this.onStatus({ ok: m.ok, text: m.text })
      else this.onEcho(m.frame)
    })
    // A failed spawn emits 'error' without 'exit'.
    child.on('error', (e) => { if (child.pid === undefined) this.restart(e.message) })
    child.on('exit', () => this.restart('processo encerrado'))
    this.post({ type: 'config', config: this.config })
  }

  private restart(reason: string): void {
    if (this.closed) return
    this.onStatus({ ok: false, text: `Saída DMX reiniciando: ${reason}` })
    setTimeout(() => { if (!this.closed) this.start() }, RESTART_DELAY_MS)
  }

  private post(m: ToWorker): void {
    if (this.child?.connected) this.child.send(m, () => {})
  }

  configure(s: Settings): void {
    const next = toConfig(s)
    if (JSON.stringify(next) === JSON.stringify(this.config)) return
    this.config = next
    this.post({ type: 'config', config: next })
  }

  send(frame: Uint8Array): void { this.post({ type: 'frame', frame }) }
  close(): void { this.closed = true; this.child?.disconnect() }
}

const toConfig = (s: Settings): DriverConfig => (s.output === 'artnet' ? { kind: 'artnet', host: s.artnetHost } : { kind: 'emulador' })
