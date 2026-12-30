import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Engine, type RenderInput } from '../src/engine.ts'
import { addressProblems, decodeFixture, encodeFixture, evalLook, MODES } from '../src/light.ts'
import { seedDb } from '../src/seed.ts'
import { lookFromColors } from '../src/slide-color.ts'
import { effectiveLooks, findBlock, generateCues, remapCues, sameBlocks, splitLyrics } from '../src/songs.ts'
import type { Look } from '../src/types.ts'
import { cleanColorMap, cleanDb, cleanHost, cleanLook, cleanViewUrl } from '../src/validate.ts'

const red: Look = { altar: 0, par: 0, publico: -1, fx: 0, speed: 50 }
const blue: Look = { altar: 3, par: 3, publico: -1, fx: 0, speed: 50 }
const db = seedDb('1234')
const input = (p: Partial<RenderInput> = {}): RenderInput => ({
  fixtures: db.fixtures, master: 100, levels: { altar: 100, par: 100, publico: 100 }, maxIntensity: 100, blackout: false, overrides: {}, identify: null, ...p,
})

test('renders look colours per group', () => {
  const frame = new Engine(red).render(input(), 0)
  assert.deepEqual([...frame.slice(0, 7)], [255, 255, 0, 0, 0, 0, 0])
  const audience = db.fixtures.find((f) => f.type === 'publico')!
  assert.equal(frame[audience.address - 1], 0)
})

test('multiplies master, group level and maximum intensity', () => {
  const frame = new Engine(red).render(input({ master: 50, levels: { altar: 50, par: 100, publico: 100 }, maxIntensity: 80 }), 0)
  assert.equal(frame[0], Math.round(255 * 0.5 * 0.5 * 0.8))
})

test('blackout zeroes all channels except pan and tilt', () => {
  const moving = { ...db.fixtures[0], channels: MODES[16], address: 200 }
  const frame = new Engine(red).render(input({ fixtures: [moving], blackout: true, overrides: { 5: 200, 206: 255 } }), 0)
  assert.deepEqual([...frame].flatMap((v, i) => (v ? [i + 1] : [])), [200, 202])
})

test('fade starts from the current output when interrupted', () => {
  const e = new Engine(red)
  e.render(input(), 0)
  e.setLook(blue, 1000, 0)
  const half = e.render(input(), 500)
  assert.ok(half[1] > 100 && half[1] < 150 && half[3] > 100 && half[3] < 150)
  e.setLook(red, 1000, 500)
  assert.equal(e.render(input(), 500)[1], half[1])
  assert.equal(e.render(input(), 1500)[1], 255)
})

test('strobe affects only the PAR group', () => {
  const look = { ...red, fx: 3 }
  const seen = new Set(Array.from({ length: 40 }, (_, i) => evalLook('par', 0, look, i * 25).i))
  assert.deepEqual([...seen].sort(), [0, 1])
  assert.ok(Array.from({ length: 40 }, (_, i) => evalLook('altar', 0, look, i * 25).i).every((i) => i === 1))
})

test('fixture encoding round-trips in every mode', () => {
  for (const channels of [...Object.values(MODES), ['red', 'green', 'blue'] as const]) {
    const frame = new Uint8Array(512)
    const f = { address: 40, channels: [...channels] }
    encodeFixture(frame, f, { r: 255, g: 120, b: 0, i: 0.5 })
    const s = decodeFixture(frame, f, 40)
    assert.ok(Math.abs(s.i - 0.5) < 0.02 && Math.abs(s.g - 120) < 3 && s.b === 0)
  }
})

test('reports address overlap, allows identical addresses', () => {
  const [a, b] = db.fixtures
  assert.deepEqual(addressProblems(db.fixtures), [])
  assert.equal(addressProblems([a, { ...b, address: 4 }]).length, 1)
  assert.equal(addressProblems([a, { ...b, address: a.address }]).length, 0)
})

test('block matching, inheritance and slide lookup', () => {
  const blocks = ['verso', 'refrão', 'verso 2', 'Refrão ']
  assert.deepEqual(sameBlocks(blocks, 1), [1, 3])
  assert.deepEqual(effectiveLooks(4, { 1: red, 3: blue }), [null, red, red, blue])
  assert.equal(findBlock(blocks, 4, 'refrão'), 3)
  assert.equal(findBlock(blocks, 2, 'verso'), 0)
  assert.equal(findBlock(blocks, 2, 'texto novo'), -1)
})

test('remaps cues by block text', () => {
  assert.deepEqual(remapCues(['a', 'b', 'a'], ['intro', 'a', 'b', 'a'], { 1: red, 2: blue }), { 2: red, 3: blue })
})

test('generates deterministic cues from the first block', () => {
  const blocks = ['v', 'r', 'v2', 'r', 'r']
  assert.deepEqual(generateCues('x', blocks), generateCues('x', blocks))
  assert.ok(generateCues('x', blocks)[0])
})

test('rejects invalid data and accepts a valid backup', () => {
  assert.throws(() => cleanLook({ ...red, par: 99 }))
  assert.throws(() => cleanHost('evil.com/path?x='))
  assert.equal(cleanHost('http://192.168.0.10:8091/'), '192.168.0.10:8091')
  assert.deepEqual(cleanDb(JSON.parse(JSON.stringify(db))), db)
  assert.throws(() => cleanDb({ version: 1 }))
})

test('splits lyrics by blank lines and lines per slide', () => {
  assert.deepEqual(splitLyrics('a\r\nb\r\nc\r\n \r\n\r\nd\n', 2), ['a\nb', 'c', 'd'])
  assert.deepEqual(splitLyrics(' \n\n', 2), [])
})

test('maps slide colours to the palette', () => {
  assert.deepEqual(lookFromColors(['#0000ff', '#0000ff', '#ff0000']), { altar: 0, par: 3, publico: 6, fx: 0, speed: 40 })
  assert.equal(lookFromColors(['#00ff00'])!.altar, 5)
  assert.equal(lookFromColors(['#ffffff', '#808080', '#000000', '#0a0000']), null)
  assert.equal(lookFromColors([]), null)
  assert.deepEqual(cleanColorMap([{ hex: '0000FF' }, { hex: 'x' }, null, { hex: '#00ff00' }]), ['#0000ff', '#00ff00'])
})

test('slide page link: valid addresses only, optional in saved data', () => {
  assert.equal(cleanViewUrl(' http://192.168.0.10:7575/a/b?x=1 '), 'http://192.168.0.10:7575/a/b?x=1')
  assert.equal(cleanViewUrl(''), '')
  for (const bad of ['javascript:alert(1)', 'file:///etc/hosts', 'http://user:pw@host/', 'http://a b']) assert.throws(() => cleanViewUrl(bad))
  const old = JSON.parse(JSON.stringify(db))
  delete old.settings.holyricsViewUrl
  assert.equal(cleanDb(old).settings.holyricsViewUrl, '')
})
