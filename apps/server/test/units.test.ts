import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { createCommands } from '../src/commands/index.ts'
import type { Context } from '../src/commands/types.ts'
import { PinGate } from '../src/http/pin.ts'
import { initialLive, LightDesk } from '../src/live/desk.ts'
import { settingsCommands } from '../src/commands/settings.ts'
import { OutputManager } from '../src/output/manager.ts'
import { Store } from '../src/store.ts'
import { cleanHolyricsSong, cleanSong } from '@lumasync/core/validate.ts'

const newStore = () => new Store(mkdtempSync(join(tmpdir(), 'lumasync-')))

test('PIN gate locks an address for 60 s after 5 failures', () => {
  const gate = new PinGate()
  for (let i = 0; i < 5; i++) assert.equal(gate.check('a', '0000', '1234', 1000), 'PIN errado')
  assert.match(gate.check('a', '1234', '1234', 60_999)!, /Muitas tentativas/)
  assert.equal(gate.check('b', '1234', '1234', 1000), null)
  assert.equal(gate.check('a', '1234', '1234', 61_000), null)
})

test('PIN gate rejects non-string values', () => {
  const gate = new PinGate()
  for (const value of [{ toString: 1, valueOf: 1 }, 1234, null, ['1234']]) assert.equal(gate.check(String(typeof value), value, '1234', 0), 'PIN errado')
})

test('store opens and keeps running when the disk is not writable', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lumasync-'))
  mkdirSync(join(dir, 'lumasync.json.tmp'))
  const store = new Store(dir)
  assert.equal(store.db.fixtures.length, 21)
  rmdirSync(join(dir, 'lumasync.json.tmp'))
  store.flush()
  assert.ok(existsSync(join(dir, 'lumasync.json')))
})

test('DMX output restarts after a failed spawn', async () => {
  const { execPath } = process
  let ok = false
  process.execPath = '/missing'
  const output = new OutputManager(join(import.meta.dirname, '../src/output/worker.ts'), newStore().db.settings, (s) => { ok = s.ok }, () => {})
  await new Promise((r) => setTimeout(r, 200))
  process.execPath = execPath
  for (let i = 0; i < 100 && !ok; i++) await new Promise((r) => setTimeout(r, 50))
  output.close()
  assert.ok(ok)
})

test('PIN gate resets failures on success', () => {
  const gate = new PinGate()
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < 4; i++) assert.equal(gate.check('a', undefined, '1234', 0), 'PIN errado')
    assert.equal(gate.check('a', '1234', '1234', 0), null)
  }
})

test('rejects unknown commands, saves and broadcasts only changes', async () => {
  const store = newStore()
  let saved = 0
  store.save = () => { saved++ }
  const sent: string[] = []
  const live = initialLive()
  const ctx = { store, live, desk: new LightDesk(store, live) } as Context
  const run = createCommands(ctx, { db: () => sent.push('db'), live: () => sent.push('live') })
  const me = { id: 'x', local: false }

  for (const name of ['constructor', '__proto__', 'toString', 'getNothing', '']) await assert.rejects(run(name, {}, me), /Comando desconhecido/)
  await run('getSong', { id: 'demo-1' }, me)
  await run('getBackup', {}, me)
  await assert.rejects(run('favSong', { id: 'nada' }, me), /Música não encontrada/)
  await assert.rejects(run('newPin', {}, me), /no computador/)
  assert.deepEqual([saved, sent], [0, []])

  await run('setMaster', { value: 50 }, me)
  assert.deepEqual([saved, sent], [0, ['live']])
  await run('favSong', { id: 'demo-1', on: true }, me)
  assert.deepEqual([saved, sent], [1, ['live', 'db', 'live']])
})

test('preview hides look changes until its owner ends it', () => {
  const store = newStore()
  const live = initialLive()
  live.master = 100
  const desk = new LightDesk(store, live)
  const solid = (n: number) => ({ altar: n, par: n, publico: n, fx: 0, speed: 0 })
  const afterFade = 10_000
  const signal = () => [...desk.render(Date.now() + afterFade)]
  desk.applyAutomatic(solid(5), null)
  const red = signal()
  desk.startTest('phone', solid(7))
  const white = signal()
  assert.notDeepEqual(white, red)
  desk.applyAutomatic(solid(1), null)
  assert.deepEqual(signal(), white)
  assert.equal(desk.endTest('other'), false)
  assert.deepEqual(signal(), white)
  assert.equal(desk.endTest('phone'), true)
  assert.equal(live.testing, false)
  assert.notDeepEqual(signal(), white)
})

test('Holyrics songs are bounded by the storage limits', () => {
  const song = (o: object) => cleanHolyricsSong({ id: 1, ...o })!
  assert.deepEqual(song({ slides: [{ text: 'a' }, { text: 'b' }], order: '2,1,2' }).blocks, ['b', 'a', 'b'])
  assert.deepEqual(song({ slides: [{ text: 'a' }, null, { text: 5 }], order: 'x,9' }).blocks, ['a', '', ''])
  assert.equal(cleanHolyricsSong({ title: 'x' }), null)
  assert.equal(cleanHolyricsSong(null), null)
  const big = song({ title: 't'.repeat(999), slides: Array.from({ length: 900 }, () => ({ text: 'x'.repeat(9000) })) })
  assert.doesNotThrow(() => cleanSong({ ...big, cues: {}, tag: 'Sem perfil', favorite: false, changed: false }))
})

test('remote callers cannot redirect the Holyrics token or change the PIN rule', () => {
  const store = newStore()
  store.db.settings.holyricsToken = 'segredo'
  const host = store.db.settings.holyricsHost
  const live = initialLive()
  const ctx = { store, live, output: { configure() {} }, lyrics: { connect() {} } } as unknown as Context
  const { setSettings, importBackup } = settingsCommands(ctx)
  const remote = { id: 'x', local: false }
  const local = { id: 'y', local: true }

  assert.throws(() => setSettings({ patch: { holyricsHost: '10.0.0.9:80' } }, remote), /token/)
  assert.throws(() => setSettings({ patch: { pinEnabled: false } }, remote), /computador/)
  const text = JSON.stringify({ ...store.db, settings: { ...store.db.settings, holyricsToken: '', holyricsHost: '10.0.0.9:80', pinEnabled: false } })
  importBackup({ text }, remote)
  assert.equal(store.db.settings.holyricsHost, host)
  assert.equal(store.db.settings.pinEnabled, true)

  setSettings({ patch: { holyricsHost: '10.0.0.9:80', holyricsToken: 'novo' } }, remote)
  assert.equal(store.db.settings.holyricsToken, 'novo')
  setSettings({ patch: { holyricsHost: '10.0.0.8:80' } }, local)
  assert.equal(store.db.settings.holyricsToken, 'novo')
})
