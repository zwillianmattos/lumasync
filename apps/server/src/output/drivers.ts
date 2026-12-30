import { createSocket } from 'node:dgram'

export interface Driver {
  send(frame: Uint8Array): void
  close(): void
}
export type DriverConfig = { kind: 'emulador' } | { kind: 'artnet'; host: string }
type Report = (ok: boolean, text: string) => void

/** Art-Net 4, OpDmx packet. */
export function artDmx(frame: Uint8Array, sequence: number): Uint8Array {
  const p = new Uint8Array(18 + 512)
  p.set(new TextEncoder().encode('Art-Net\0'))
  p[8] = 0x00; p[9] = 0x50 // OpDmx, low byte first
  p[10] = 0; p[11] = 14 // protocol version
  p[12] = sequence // 1 to 255
  p[16] = 2; p[17] = 0 // length 512, high byte first
  p.set(frame, 18)
  return p
}

export function createDriver(c: DriverConfig, report: Report): Driver {
  if (c.kind === 'emulador') {
    report(true, 'Emulador ligado')
    return { send() {}, close() {} }
  }
  const socket = createSocket('udp4')
  let seq = 0
  let ready = false
  let closed = false
  socket.on('error', (e) => report(false, `Art-Net: ${e.message}`))
  socket.bind(() => { if (closed) return; socket.setBroadcast(true); ready = true; report(true, `Enviando Art-Net para ${c.host}`) })
  return {
    send(frame) {
      if (!ready) return
      seq = (seq % 255) + 1
      socket.send(artDmx(frame, seq), 6454, c.host, (e) => report(!e, e ? `Art-Net: ${e.message}` : `Enviando Art-Net para ${c.host}`))
    },
    close() { closed = true; socket.close() },
  }
}
