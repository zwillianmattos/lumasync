import { spawn } from 'node:child_process'

const npm = (...args) => spawn('npm', args, { stdio: 'inherit', shell: process.platform === 'win32' })
const children = [
  spawn(process.execPath, ['--watch', 'apps/server/src/cli.ts'], { stdio: 'inherit' }),
  npm('run', 'dev', '-w', '@lumasync/web'),
]
const stop = () => { for (const c of children) c.kill(); process.exit(0) }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
