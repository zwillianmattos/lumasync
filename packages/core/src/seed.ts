import type { Db, Fixture, FixtureType, Look, Scene, Song } from './types.ts'
import { MODES } from './light.ts'
import { generateCues } from './songs.ts'

export const NEUTRAL_SCENE = 'frente-do-palco'
export const DEFAULT_LOOK: Look = { altar: 6, par: -1, publico: -1, fx: 0, speed: 50 }

const L = (altar: number, par: number, publico: number, fx = 0, speed = 50): Look => ({ altar, par, publico, fx, speed })

const SCENES: [string, Look][] = [
  ['Vermelho', L(0, 0, -1)], ['Verde', L(5, 5, -1)], ['Azul', L(3, 3, -1)], ['Âmbar', L(6, 6, -1)], ['Roxo', L(2, 2, -1)],
  ['Azul claro', L(4, 4, -1)], ['Branco', L(7, 7, -1)], ['Color lenta', L(8, 8, -1, 0, 5)], ['Color rápida', L(8, 8, -1, 0, 90)],
  ['Strobo vermelho', L(0, 0, -1, 3, 80)], ['Strobo verde', L(5, 5, -1, 3, 80)], ['Strobo azul', L(3, 3, -1, 3, 80)], ['Strobo branco', L(7, 7, -1, 3, 80)],
  ['Branco azulado', L(4, 7, -1)], ['Frente do palco', DEFAULT_LOOK], ['Público', L(-1, -1, 6)], ['Branco público', L(-1, -1, 7)],
  ['Strobo público', L(-1, -1, 7, 3, 60)], ['Amarelo público', L(-1, -1, 6)], ['Momento de fala', L(7, -1, 6)],
  ['Azul público', L(-1, -1, 3)], ['Color público', L(-1, -1, 8, 0, 30)],
]
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')

function fixtures(): Fixture[] {
  const list: Fixture[] = []
  const add = (type: FixtureType, output: number | null, x: number, y: number) => list.push({
    id: `luz-${list.length + 1}`, type, address: 1 + list.length * 7, channels: [...MODES[7]], output, x, y, provisional: true,
  })
  for (const x of [134, 314, 500, 686, 866]) add('altar', 1, x, 44)
  for (let i = 0; i < 12; i++) add('par', 2, 262 + i * 43, 288)
  for (const x of [54, 164, 836, 946]) add('publico', null, x, 344)
  return list
}

function demoSong(id: string, title: string, parts: string[], favorite: boolean, profile: boolean): Song {
  const blocks = parts.map((p) => `Texto do slide · trecho ${p}\nsegunda linha do trecho ${p}`)
  return {
    id, title, artist: 'Demonstração', blocks, favorite, changed: false,
    cues: profile ? generateCues(id, blocks) : {}, tag: profile ? 'Automática' : 'Sem perfil',
  }
}

export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function seedDb(pin: string, today = new Date()): Db {
  const main = demoSong('demo-2', 'Ele Cumprirá', ['V1', 'V2', 'A', 'B', 'A', 'B', 'B', 'A', 'B', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'A', 'B'], true, true)
  const b = L(2, 2, 6, 1), a = L(1, 1, 6, 3)
  main.cues = {
    0: L(4, 3, 6), 2: b, 3: a, 4: b, 5: a, 6: a, 7: b, 8: a, 9: L(7, 7, 7, 3), 11: L(6, 6, 6, 2), 12: L(-1, 7, 6), 15: b, 16: a,
  }
  main.tag = 'Personalizada'
  const short = ['V1', 'A', 'V2', 'A', 'P1', 'A']
  const songs = [
    demoSong('demo-1', 'Música 01', short, true, true), main,
    ...[3, 4, 5, 6, 7, 8].map((n) => demoSong(`demo-${n}`, `Música 0${n}`, short, n === 4, n !== 5 && n !== 7)),
  ]
  const patch = fixtures()
  const scenes: Scene[] = SCENES.map(([name, look], slot) => ({ id: slug(name), slot, name, look }))
  return {
    version: 1, fixtures: patch, scenes, songs,
    events: [{ id: 'demo-evento', name: 'Evento de demonstração', date: isoDate(today), songIds: songs.slice(0, 6).map((s) => s.id), model: false }],
    settings: {
      holyricsMode: 'simulado', holyricsHost: '127.0.0.1:8091', holyricsToken: '', holyricsViewUrl: '', output: 'emulador', artnetHost: '255.255.255.255',
      pinEnabled: true, pin, fade: 'suave', noCue: 'manter', maxIntensity: 100, neutralOnLost: true, confirmBlackout: false,
    },
    physical: Object.fromEntries(patch.map((f) => [f.id, f.address])),
  }
}
