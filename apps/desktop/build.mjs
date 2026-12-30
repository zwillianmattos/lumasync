import { build } from 'esbuild'
import { cp, rm } from 'node:fs/promises'
import { join } from 'node:path'

const root = import.meta.dirname
const dist = join(root, 'dist')

await rm(dist, { recursive: true, force: true })
await build({
  entryPoints: { main: join(root, 'src/main.ts'), worker: join(root, '../server/src/output/worker.ts') },
  outdir: dist, outExtension: { '.js': '.cjs' }, bundle: true, platform: 'node', target: 'node24', format: 'cjs',
  external: ['electron', 'bufferutil', 'utf-8-validate'], logLevel: 'warning',
})
await cp(join(root, '../web/dist'), join(dist, 'ui'), { recursive: true })
