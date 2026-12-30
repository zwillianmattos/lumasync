import { createDriver, type Driver, type DriverConfig } from './drivers.ts'

export type ToWorker = { type: 'config'; config: DriverConfig } | { type: 'frame'; frame: Uint8Array }
export type FromWorker = { type: 'status'; ok: boolean; text: string } | { type: 'echo'; frame: Uint8Array }

let driver: Driver | null = null
let status = ''
let echoed = 0
const post = (m: FromWorker) => { if (process.connected) process.send!(m, undefined, undefined, () => {}) }

process.on('message', (m: ToWorker) => {
  if (m.type === 'config') {
    driver?.close()
    driver = createDriver(m.config, (ok, text) => {
      if (status === `${ok}${text}`) return
      status = `${ok}${text}`
      post({ type: 'status', ok, text })
    })
    return
  }
  driver?.send(m.frame)
  if (Date.now() - echoed >= 45) { echoed = Date.now(); post({ type: 'echo', frame: m.frame }) }
})
process.on('disconnect', () => process.exit(0))
