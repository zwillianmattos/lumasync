import { createHash, timingSafeEqual } from 'node:crypto'

const MAX_TRIES = 5
const LOCK_MS = 60_000

const sha = (s: string) => createHash('sha256').update(s).digest()

export class PinGate {
  private tries = new Map<string, { count: number; until: number }>()

  /** Returns null on success, or the error message. */
  check(ip: string, given: unknown, pin: string, now = Date.now()): string | null {
    const t = this.tries.get(ip) ?? { count: 0, until: 0 }
    if (now < t.until) return 'Muitas tentativas. Espere 1 minuto'
    if (typeof given === 'string' && timingSafeEqual(sha(given), sha(pin))) { this.tries.delete(ip); return null }
    t.count++
    if (t.count >= MAX_TRIES) { t.count = 0; t.until = now + LOCK_MS }
    this.tries.set(ip, t)
    return 'PIN errado'
  }
}
