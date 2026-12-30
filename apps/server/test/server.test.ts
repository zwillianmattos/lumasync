import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer, request, type RequestListener } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { WebSocket } from 'ws'
import { artDmx } from '../src/output/drivers.ts'
import { startServer, trustedHost } from '../src/server.ts'
import type { ClientDb, Live } from '@lumasync/core/types.ts'

const dir = mkdtempSync(join(tmpdir(), 'lumasync-'))
const workerPath = join(import.meta.dirname, '../src/output/worker.ts')
let server: Awaited<ReturnType<typeof startServer>>
let c: Awaited<ReturnType<typeof client>>

async function client(port: number) {
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`)
  ws.binaryType = 'nodebuffer'
  let id = 0
  const wait = new Map<number, (m: { ok: boolean; result: unknown; error: string }) => void>()
  const me = {
    ws, db: null as unknown as ClientDb, live: null as unknown as Live, frame: new Uint8Array(512),
    call: (name: string, args: object = {}) => new Promise<unknown>((ok, fail) => {
      wait.set(++id, (m) => (m.ok ? ok(m.result) : fail(new Error(m.error))))
      ws.send(JSON.stringify({ type: 'cmd', id, name, args }))
    }),
  }
  await new Promise<void>((ok, fail) => {
    ws.on('error', fail)
    ws.on('message', (data: Buffer, binary) => {
      if (binary) { me.frame = new Uint8Array(data); return }
      const m = JSON.parse(String(data))
      if (m.db) me.db = m.db
      if (m.live) me.live = m.live
      if (m.type === 'hello') ok()
      if (m.type === 'reply') wait.get(m.id)?.(m)
    })
  })
  return me
}
async function until(check: () => boolean, what: string, ms = 8000) {
  const end = Date.now() + ms
  while (!check()) {
    if (Date.now() > end) assert.fail(`tempo esgotado: ${what}`)
    await new Promise((r) => setTimeout(r, 20))
  }
}

before(async () => {
  server = await startServer({ dataDir: dir, uiDir: dir, workerPath, port: 0 })
  c = await client(server.port)
})
after(async () => { c.ws.close(); await server.close() })

test('slide change updates the DMX output', async () => {
  await c.call('setSettings', { patch: { fade: 'corte' } })
  await c.call('setMaster', { value: 100 })
  await c.call('simSong', { id: 'demo-2' })
  await until(() => c.frame[1] === 0 && c.frame[2] === 200 && c.frame[3] === 255, 'altar ciano')
  assert.equal(c.live.block, 0)
  await c.call('simStep', { by: 1 })
  await c.call('simStep', { by: 1 })
  await until(() => c.frame[1] === 110 || c.frame[3] === 255 && c.frame[2] === 40, 'altar roxo ou azul')
  assert.equal(c.live.block, 2)
})

test('slide colours drive songs without a custom profile', async () => {
  await c.call('setSettings', { patch: { noCue: 'slide' } })
  const id = await c.call('addSong', { title: 'Cores', artist: '', lyrics: 'a\n\nb', linesPerSlide: 1 }) as string
  await c.call('simSong', { id })
  await until(() => c.live.song?.id === id && c.live.look.par === 3 && c.live.look.altar === 2, 'azul e roxo')
  await c.call('simStep', { by: 1 })
  await until(() => c.live.look.par === 6 || c.live.look.par === 0, 'cor do slide 2')
  await c.call('saveSong', { id, cues: { 0: { altar: 5, par: 5, publico: -1, fx: 0, speed: 50 } } })
  await until(() => c.live.look.par === 5, 'perfil personalizado')
  await c.call('deleteSong', { id })
  await c.call('setSettings', { patch: { noCue: 'manter' } })
  await c.call('simSong', { id: 'demo-2' })
  await c.call('simStep', { by: 1 })
  await c.call('simStep', { by: 1 })
})

test('manual change holds until the automatic look changes', async () => {
  const look = (n: number) => ({ altar: n, par: n, publico: -1, fx: 0, speed: 50 })
  const id = await c.call('addSong', { title: 'Ajuste', artist: '', lyrics: 'a\n\nb\n\nc', linesPerSlide: 1 }) as string
  const other = await c.call('addSong', { title: 'Outra', artist: '', lyrics: 'x', linesPerSlide: 1 }) as string
  await c.call('saveSong', { id, cues: { 0: look(3), 2: look(0) } })
  await c.call('saveSong', { id: other, cues: { 0: look(0) } })
  await c.call('simSong', { id })
  await c.call('triggerScene', { id: 'verde' })
  await until(() => c.live.auto && c.live.held && c.live.sceneId === 'verde' && c.frame[2] === 255, 'verde')
  await c.call('simStep', { by: 1 })
  await until(() => c.live.block === 1, 'slide com a mesma luz')
  await c.call('setSettings', { patch: { noCue: 'gerar' } })
  await c.call('setSettings', { patch: { noCue: 'manter' } })
  await c.call('generateAll')
  assert.ok(c.live.held && c.live.sceneId === 'verde')
  await c.call('simStep', { by: 1 })
  await until(() => !c.live.held && c.live.look.altar === 0 && c.live.sceneId === null, 'luz do perfil')

  await c.call('setLook', { look: { altar: 5 } })
  await until(() => c.live.held && c.live.look.altar === 5 && c.live.look.par === 0, 'ajuste do altar')
  await c.call('setLook', { look: { altar: 0 } })
  await until(() => !c.live.held, 'ajuste desfeito')
  await c.call('setLook', { look: { altar: 5 } })
  await c.call('setAuto', { on: true })
  await until(() => !c.live.held && c.live.look.altar === 0, 'voltar agora')
  await c.call('setLook', { look: { altar: 5 } })
  await c.call('simSong', { id: other })
  await until(() => c.live.song?.id === other && !c.live.held && c.live.look.altar === 0, 'outra música com a mesma luz')

  await c.call('setAuto', { on: false })
  await c.call('setLook', { look: { altar: 5 } })
  await c.call('simSong', { id })
  await until(() => c.live.song?.id === id, 'música sem automático')
  assert.ok(!c.live.auto && !c.live.held && c.live.look.altar === 5)
  await c.call('setAuto', { on: true })
  await until(() => c.live.look.altar === 3, 'luz do slide atual')
  await c.call('deleteSong', { id })
  await c.call('deleteSong', { id: other })
  await c.call('simSong', { id: 'demo-2' })
})

test('blackout and channel overrides reach the DMX output', async () => {
  await c.call('setChannel', { channel: 300, value: 77 })
  await until(() => c.frame[299] === 77, 'canal 300')
  await c.call('simStep', { by: 1 })
  await assert.rejects(c.call('setChannel', { channel: 600, value: 1 }))
  assert.ok(c.live.auto && c.live.overrides[300] === 77)
  await c.call('setBlackout', { on: true })
  await until(() => c.frame.every((v) => v === 0), 'blackout')
  await c.call('setBlackout', { on: false })
  await c.call('clearChannels')
  await until(() => c.frame[299] === 0 && c.frame.some((v) => v > 0), 'luz de volta')
})

test('preview ends when its owner disconnects', async () => {
  const other = await client(server.port)
  await other.call('preview', { look: { altar: 7, par: 7, publico: 7, fx: 0, speed: 0 } })
  await until(() => c.live.testing && c.frame[1] === 255 && c.frame[2] === 255 && c.frame[3] === 255, 'branco')
  other.ws.close()
  await until(() => !c.live.testing, 'fim do teste')
})

test('rejects invalid commands', async () => {
  await assert.rejects(c.call('setMaster', { value: 500 }), /0 a 100/)
  await assert.rejects(c.call('constructor'), /desconhecido/)
  await assert.rejects(c.call('importBackup', { text: '{' }), /ilegível/)
  await assert.rejects(c.call('importBackup', { text: '{"version":1}' }))
  assert.equal(c.db.fixtures.length, 21)
})

test('backup omits secrets and can be imported', async () => {
  await c.call('setSettings', { patch: { holyricsToken: 'segredo' } })
  const text = JSON.stringify(await c.call('getBackup'))
  assert.ok(!text.includes('segredo') && !text.includes(`"${c.db.settings.pin}"`))
  assert.equal(c.db.settings.holyricsToken, '')
  await c.call('importBackup', { text })
  assert.equal(c.db.songs.length, 8)
})

test('restarts the output process after a crash', async () => {
  const child = (server.controller as unknown as { output: { child: { kill: (s: string) => void; pid: number } } }).output
  const pid = child.child.pid
  child.child.kill('SIGKILL')
  await until(() => child.child.pid !== pid && c.live.output.ok, 'processo novo')
  c.frame = new Uint8Array(512)
  await until(() => c.frame.some((v) => v > 0), 'sinal de volta')
})

test('Holyrics sync, slide change and connection loss', async () => {
  let current: object | null = null
  const seen: string[] = []
  let background = 'verde'
  const answer: RequestListener = (req, res) => {
    let body = ''
    req.on('data', (d) => { body += d }).on('end', () => {
      const url = new URL(req.url!, 'http://x')
      seen.push(url.pathname)
      if (url.searchParams.get('token') !== 'abc') return res.end(JSON.stringify({ status: 'error', error: 'invalid token' }))
      const slides = [{ number: 1, text: 'um' }, { number: 2, text: 'dois' }, { number: 3, text: 'um' }]
      if (url.pathname.endsWith('GetSongs')) return res.end(JSON.stringify({ status: 'ok', data: [{ id: '9', title: 'Real', artist: 'X', slides: slides.slice(0, 2), order: '1,2,1' }] }))
      if (url.pathname.endsWith('GetCurrentBackground')) return res.end(JSON.stringify({ status: 'ok', data: { id: background, type: 'theme' } }))
      if (url.pathname.endsWith('GetColorMap')) return res.end(JSON.stringify({ status: 'ok', data: Array(8).fill({ hex: JSON.parse(body).source === 'verde' ? '00FF00' : '808080' }) }))
      res.end(JSON.stringify({ status: 'ok', data: current && { ...current, ...(JSON.parse(body).include_slides ? { slides } : {}) } }))
    })
  }
  const fake = createServer(answer)
  await new Promise<void>((ok) => fake.listen(0, '127.0.0.1', ok))
  const holyricsHost = `127.0.0.1:${(fake.address() as AddressInfo).port}`
  await c.call('setSettings', { patch: { holyricsMode: 'real', holyricsHost, holyricsToken: 'errado' } })
  await assert.rejects(c.call('testHolyrics'), /Token recusado/)
  await c.call('setSettings', { patch: { holyricsToken: 'abc' } })
  assert.equal(await c.call('syncSongs'), 1)
  const look = (n: number) => ({ altar: n, par: n, publico: -1, fx: 0, speed: 50 })
  await c.call('saveSong', { id: '9', cues: { 0: look(5), 1: look(0) } })
  await c.call('setAuto', { on: true })
  current = { id: 'p1', song_id: '9', type: 'song', name: 'Real', slide_number: 2, total_slides: 3, slide_type: 'default' }
  await until(() => c.live.text === 'dois' && c.frame[1] === 255 && c.frame[2] === 0, 'vermelho no slide 2')
  assert.ok(!seen.some((p) => p.endsWith('GetColorMap')))
  await c.call('setSettings', { patch: { noCue: 'slide' } })
  await until(() => c.live.slideColors.length === 8, 'cores do slide')
  assert.equal(c.live.look.altar, 0)
  current = { ...current, song_id: 'fora', slide_number: 1 }
  await until(() => c.live.look.par === 5, 'verde do slide')
  background = 'cinza'
  await until(() => c.live.slideColors[0] === '#808080', 'fundo trocado no mesmo slide')
  assert.equal(c.live.look.par, 5)
  await c.call('setSettings', { patch: { noCue: 'manter' } })
  current = { ...current, song_id: '9', slide_number: 2 }
  await until(() => c.live.look.altar === 0, 'perfil personalizado')
  current = { ...current, slide_type: 'blank' }
  await new Promise((r) => setTimeout(r, 400))
  assert.equal(c.live.look.altar, 0)
  await c.call('setLook', { look: { altar: 5 } })
  await until(() => c.live.held, 'ajuste com Holyrics')
  fake.closeAllConnections()
  fake.close()
  await until(() => !c.live.holyrics.ok, 'sem conexão', 12000)
  await new Promise((r) => setTimeout(r, 5500))
  assert.deepEqual([c.live.held, c.live.look.altar as number], [true, 5])
  await c.call('setAuto', { on: true })
  await until(() => c.live.sceneId === 'frente-do-palco', 'cena neutra', 12000)

  current = { ...current, slide_type: 'default' }
  const moved = createServer(answer)
  await new Promise<void>((ok) => moved.listen(0, '127.0.0.1', ok))
  await c.call('setSettings', { patch: { holyricsHost: `127.0.0.1:${(moved.address() as AddressInfo).port}` } })
  await until(() => c.live.holyrics.ok && c.live.look.altar === 0, 'luz da música após reconectar')
  moved.closeAllConnections()
  moved.close()
  await c.call('setSettings', { patch: { holyricsMode: 'simulado' } })
})

test('persists data and recovers from a corrupt file', async () => {
  const d = mkdtempSync(join(tmpdir(), 'lumasync-'))
  const open = () => startServer({ dataDir: d, uiDir: d, workerPath, port: 0 })
  let s = await open()
  let k = await client(s.port)
  await k.call('favSong', { id: 'demo-8', on: true })
  await s.close()
  s = await open(); k = await client(s.port)
  assert.ok(k.db.songs.find((x) => x.id === 'demo-8')!.favorite)
  await s.close()
  writeFileSync(join(d, 'lumasync.json'), '{"version":')
  s = await open(); k = await client(s.port)
  assert.ok(k.db.songs.find((x) => x.id === 'demo-8')!.favorite)
  await s.close()
  JSON.parse(readFileSync(join(d, 'lumasync.json'), 'utf8'))
})

test('rejects foreign origins, foreign hosts and path traversal', async () => {
  const refused = (opts: object) => new Promise((ok) => new WebSocket(`ws://127.0.0.1:${server.port}/ws`, opts).on('error', ok).on('open', () => ok(null)))
  assert.ok(await refused({ origin: 'http://evil.example' }))
  assert.ok(await refused({ headers: { Host: 'evil.example' } }))
  assert.ok(trustedHost('192.168.0.10:8080') && trustedHost('localhost:8080') && !trustedHost('evil.example:8080'))
  const code = await new Promise((ok) => request({ port: server.port, host: '127.0.0.1', path: '/..%2flumasync.json' }, (r) => ok(r.statusCode)).end())
  assert.notEqual(code, 200)
})

test('adds a song, plays it and deletes it from the events', async () => {
  await assert.rejects(c.call('addSong', { title: 'Nova', artist: '', lyrics: ' ', linesPerSlide: 2 }), /Cole a letra/)
  const id = await c.call('addSong', { title: 'Nova', artist: '', lyrics: 'um\ndois\n\ntrês', linesPerSlide: 2 }) as string
  await c.call('simSong', { id })
  await until(() => c.live.song?.id === id && c.live.text === 'um\ndois' && c.live.blockCount === 2, 'música nova')
  await c.call('saveEvent', { event: { id: 'e1', name: 'E', date: '2030-01-01', songIds: [id, 'demo-1'], model: false } })
  await c.call('deleteSong', { id })
  assert.ok(!c.db.songs.some((s) => s.id === id))
  assert.deepEqual(c.db.events.find((e) => e.id === 'e1')!.songIds, ['demo-1'])
})

test('Art-Net packet', () => {
  const p = artDmx(new Uint8Array(512).fill(9), 3)
  assert.equal(p.length, 530)
  assert.deepEqual([...p.slice(0, 18)], [65, 114, 116, 45, 78, 101, 116, 0, 0, 0x50, 0, 14, 3, 0, 0, 0, 2, 0])
})
