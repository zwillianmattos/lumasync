import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import type { ServerInfo } from '@lumasync/core/types.ts'
import { Controller } from './controller.ts'
import { Hub } from './http/hub.ts'
import { lanUrls } from './http/network.ts'
import { staticFiles } from './http/static.ts'
import { Store } from './store.ts'

export { trustedHost } from './http/network.ts'

export interface Options { dataDir: string; uiDir: string; workerPath: string; port?: number; version?: string }

async function listen(http: Server, port: number): Promise<number> {
  for (let p = port; ; p++) {
    try {
      await new Promise<void>((ok, fail) => {
        http.once('error', fail)
        http.listen(p, '0.0.0.0', () => { http.off('error', fail); ok() })
      })
      return (http.address() as AddressInfo).port
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EADDRINUSE' || port === 0 || p >= port + 10) throw e
    }
  }
}

export async function startServer(o: Options) {
  let port = 0
  const store = new Store(o.dataDir)
  const info = (local: boolean): ServerInfo => ({ local, urls: lanUrls(port), version: o.version ?? 'dev', hasToken: !!store.db.settings.holyricsToken })
  // Controller must not emit synchronously from its constructor: hub is still uninitialized.
  const controller = new Controller(store, o.workerPath, { db: () => hub.sendDb(), live: () => hub.sendLive(), frame: (f) => hub.sendFrame(f) })
  const http = createServer(staticFiles(o.uiDir))
  const hub = new Hub(http, controller, store, info)

  try { port = await listen(http, o.port ?? 8080) } catch (e) { controller.close(); throw e }
  return {
    port, controller,
    close: async () => {
      controller.close()
      hub.close()
      await new Promise<void>((ok) => http.close(() => ok()))
    },
  }
}
