import type { IncomingMessage } from 'node:http'
import { isIP } from 'node:net'
import { hostname, networkInterfaces } from 'node:os'

export const isLoopback = (r: IncomingMessage) => /^(::1|127\.|::ffff:127\.)/.test(r.socket.remoteAddress ?? '')

/** Rejects foreign Host headers (DNS rebinding). */
export function trustedHost(header: string | undefined): boolean {
  try {
    const h = new URL(`http://${header}`).hostname.replace(/^\[|\]$/g, '').toLowerCase()
    const me = hostname().toLowerCase()
    return isIP(h) > 0 || h === 'localhost' || h === me || h === `${me}.local`
  } catch { return false }
}

export function lanUrls(port: number): string[] {
  const score = (ip: string) => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2)
  return Object.entries(networkInterfaces())
    .filter(([name]) => !/^(docker|br-|veth|vEthernet|utun|bridge|vmnet)/i.test(name))
    .flatMap(([, list]) => (list ?? []).filter((n) => n.family === 'IPv4' && !n.internal && !n.address.startsWith('169.254.')).map((n) => n.address))
    .sort((a, b) => score(a) - score(b)).map((ip) => `http://${ip}:${port}`)
}
