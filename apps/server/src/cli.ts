import { join } from 'node:path'
import { startServer } from './server.ts'

const root = join(import.meta.dirname, '../../..')
const server = await startServer({
  dataDir: process.env.LUMASYNC_DATA ?? join(root, 'data'),
  uiDir: join(root, 'apps/web/dist'),
  workerPath: join(import.meta.dirname, 'output/worker.ts'),
  port: Number(process.env.PORT ?? 8080),
})
console.log(`LumaSync em http://localhost:${server.port}`)
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => void server.close().then(() => process.exit(0)))
