import type { Cues, Db, Fixture, Look, LumaEvent, Role, Scene, Settings, Song } from './types.ts'
import { splitLyrics } from './songs.ts'
import { ROLES, SCENE_SLOTS } from './types.ts'

type Raw = Record<string, unknown>

const MAX_BLOCKS = 500
const MAX_BLOCK_LENGTH = 5000
const MAX_TITLE_LENGTH = 300

const obj = (v: unknown, what: string): Raw => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error(`${what}: formato inválido`)
  return v as Raw
}
const arr = (v: unknown, what: string, max: number): unknown[] => {
  if (!Array.isArray(v) || v.length > max) throw new Error(`${what}: lista inválida`)
  return v
}
export const int = (v: unknown, min: number, max: number, what: string): number => {
  const n = typeof v === 'number' ? Math.round(v) : NaN
  if (!(n >= min && n <= max)) throw new Error(`${what}: use um valor de ${min} a ${max}`)
  return n
}
export const str = (v: unknown, max: number, what: string): string => {
  if (typeof v !== 'string' || v.length > max) throw new Error(`${what}: texto inválido`)
  return v
}
const name = (v: unknown, what: string): string => {
  const s = str(v, 200, what).trim()
  if (!s) throw new Error(`${what}: preencha o nome`)
  return s
}
const id = (v: unknown): string => {
  const s = str(v, 100, 'Código')
  if (!s || s === '__proto__') throw new Error('Código inválido')
  return s
}
const oneOf = <T extends string>(v: unknown, list: readonly T[], what: string): T => {
  if (!list.includes(v as T)) throw new Error(`${what}: opção inválida`)
  return v as T
}

export function cleanLook(v: unknown): Look {
  const o = obj(v, 'Luz')
  const c = (k: string) => int(o[k], -1, 8, 'Cor')
  return { altar: c('altar'), par: c('par'), publico: c('publico'), fx: int(o.fx, 0, 3, 'Efeito'), speed: int(o.speed, 0, 100, 'Velocidade') }
}

export function cleanCues(v: unknown, blockCount: number): Cues {
  const out: Cues = {}
  for (const [k, look] of Object.entries(obj(v, 'Perfil'))) {
    if (!/^\d+$/.test(k) || Number(k) >= blockCount) continue
    out[Number(k)] = cleanLook(look)
  }
  return out
}

export function cleanFixture(v: unknown): Fixture {
  const o = obj(v, 'Luz')
  const channels = arr(o.channels, 'Canais', 64).map((r) => oneOf(r, ROLES as readonly Role[], 'Canal'))
  if (!channels.length) throw new Error('A luz precisa de pelo menos 1 canal')
  const address = int(o.address, 1, 512, 'Endereço DMX')
  if (address + channels.length - 1 > 512) throw new Error('A luz passa do canal 512')
  return {
    id: id(o.id), type: oneOf(o.type, ['altar', 'par', 'publico', 'outra'] as const, 'Tipo'), address, channels,
    output: o.output === null ? null : int(o.output, 1, 4, 'Saída'),
    x: int(o.x, 0, 1000, 'Posição'), y: int(o.y, 0, 600, 'Posição'), provisional: o.provisional === true,
  }
}

export function cleanScene(v: unknown): Scene {
  const o = obj(v, 'Cena')
  return { id: id(o.id), slot: int(o.slot, 0, SCENE_SLOTS - 1, 'Botão'), name: name(o.name, 'Cena'), look: cleanLook(o.look) }
}

export function cleanSong(v: unknown): Song {
  const o = obj(v, 'Música')
  const blocks = arr(o.blocks, 'Blocos', MAX_BLOCKS).map((b) => str(b, MAX_BLOCK_LENGTH, 'Bloco'))
  return {
    id: id(o.id), title: str(o.title, MAX_TITLE_LENGTH, 'Título'), artist: str(o.artist, MAX_TITLE_LENGTH, 'Artista'), blocks, cues: cleanCues(o.cues, blocks.length),
    tag: oneOf(o.tag, ['Personalizada', 'Automática', 'Sem perfil'] as const, 'Perfil'), favorite: o.favorite === true, changed: o.changed === true,
  }
}

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

export const cleanSlideTexts = (v: unknown): string[] =>
  (Array.isArray(v) ? v : []).map((s: Raw | null) => clip(s?.text, MAX_BLOCK_LENGTH))

/** Holyrics `GetColorMap` items as `#rrggbb`. */
export const cleanColorMap = (v: unknown): string[] =>
  (Array.isArray(v) ? v.slice(0, 16) : []).flatMap((c: Raw | null) => {
    const hex = typeof c?.hex === 'string' ? c.hex.replace(/^#/, '') : ''
    return /^[0-9a-f]{6}$/i.test(hex) ? [`#${hex.toLowerCase()}`] : []
  })

/** Holyrics song within the limits of `cleanSong`. Returns null without a usable id. */
export function cleanHolyricsSong(v: unknown): Pick<Song, 'id' | 'title' | 'artist' | 'blocks'> | null {
  if (!v || typeof v !== 'object') return null
  const o = v as Raw
  const songId = typeof o.id === 'string' || typeof o.id === 'number' ? String(o.id) : ''
  if (!songId || songId.length > 100 || songId === '__proto__') return null
  const slides = cleanSlideTexts(o.slides)
  const order = (typeof o.order === 'string' ? o.order : '').split(',').map((n) => Number(n.trim())).filter((n) => Number.isInteger(n) && n >= 1 && n <= slides.length)
  return {
    id: songId, title: clip(o.title, MAX_TITLE_LENGTH) || 'Sem título', artist: clip(o.artist, MAX_TITLE_LENGTH),
    blocks: (order.length ? order.map((n) => slides[n - 1]) : slides).slice(0, MAX_BLOCKS),
  }
}

export function cleanNewSong(v: unknown): Pick<Song, 'title' | 'artist' | 'blocks'> {
  const o = obj(v, 'Música')
  const blocks = splitLyrics(str(o.lyrics, 100_000, 'Letra'), int(o.linesPerSlide, 1, 8, 'Linhas por slide'))
  if (!blocks.length) throw new Error('Cole a letra da música')
  if (blocks.length > MAX_BLOCKS) throw new Error(`O limite é de ${MAX_BLOCKS} slides`)
  if (blocks.some((b) => b.length > MAX_BLOCK_LENGTH)) throw new Error('Há um slide longo demais')
  return { title: name(o.title, 'Música'), artist: str(o.artist, MAX_TITLE_LENGTH, 'Artista').trim(), blocks }
}

export function cleanEvent(v: unknown): LumaEvent {
  const o = obj(v, 'Evento')
  const model = o.model === true
  const date = str(o.date, 10, 'Data')
  if (!model && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Escolha a data do evento')
  return { id: id(o.id), name: name(o.name, 'Evento'), date: model ? '' : date, model, songIds: arr(o.songIds, 'Músicas', 200).map(id) }
}

/** Accepts `127.0.0.1:8091` or `http://pc-letras:8091/`. */
export function cleanHost(v: unknown): string {
  const s = str(v, 200, 'Endereço').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '')
  if (!/^[a-z0-9._-]+(:\d{1,5})?$/i.test(s)) throw new Error('Endereço inválido. Exemplo: 192.168.0.10:8091')
  return s
}

/** Web page address without credentials, or empty. */
export function cleanViewUrl(v: unknown): string {
  const s = str(v, 500, 'Link dos slides').trim()
  if (s && !/^https?:\/\/[a-z0-9._-]+(:\d{1,5})?([/?#][^\s]*)?$/i.test(s)) throw new Error('Link dos slides inválido. Copie o link da janela do plugin do Holyrics')
  return s
}

export function cleanSettings(v: unknown): Settings {
  const o = obj(v, 'Configurações')
  const pin = str(o.pin, 8, 'PIN')
  if (!/^\d{4,8}$/.test(pin)) throw new Error('O PIN precisa ter de 4 a 8 números')
  return {
    holyricsMode: oneOf(o.holyricsMode, ['simulado', 'real'] as const, 'Holyrics'), holyricsHost: cleanHost(o.holyricsHost),
    holyricsToken: str(o.holyricsToken, 300, 'Token').trim(), holyricsViewUrl: cleanViewUrl(o.holyricsViewUrl ?? ''), output: oneOf(o.output, ['emulador', 'artnet'] as const, 'Saída'),
    artnetHost: cleanHost(o.artnetHost).split(':')[0], pinEnabled: o.pinEnabled === true, pin,
    fade: oneOf(o.fade, ['corte', 'suave'] as const, 'Transição'), noCue: oneOf(o.noCue, ['manter', 'gerar', 'slide', 'frente'] as const, 'Sem cena'),
    maxIntensity: int(o.maxIntensity, 0, 100, 'Intensidade'), neutralOnLost: o.neutralOnLost === true, confirmBlackout: o.confirmBlackout === true,
  }
}

const unique = <T extends { id: string }>(list: T[], what: string): T[] => {
  if (new Set(list.map((x) => x.id)).size !== list.length) throw new Error(`${what}: código repetido`)
  return list
}

export function cleanDb(v: unknown): Db {
  const o = obj(v, 'Arquivo')
  if (o.version !== 1) throw new Error('Este arquivo não é um backup do LumaSync')
  const fixtures = unique(arr(o.fixtures, 'Luzes', 200).map(cleanFixture), 'Luzes')
  const physical = obj(o.physical ?? {}, 'Emulador')
  return {
    version: 1, fixtures,
    scenes: unique(arr(o.scenes, 'Cenas', SCENE_SLOTS).map(cleanScene), 'Cenas'),
    songs: unique(arr(o.songs, 'Músicas', 20000).map(cleanSong), 'Músicas'),
    events: unique(arr(o.events, 'Eventos', 5000).map(cleanEvent), 'Eventos'),
    settings: cleanSettings(o.settings),
    physical: Object.fromEntries(fixtures.map((f) => [f.id, Object.hasOwn(physical, f.id) ? int(physical[f.id], 1, 512, 'Endereço') : f.address])),
  }
}
