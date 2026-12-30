/** Groups addressed by a look. */
export const GROUPS = ['altar', 'par', 'publico'] as const
export type Group = (typeof GROUPS)[number]
export type FixtureType = Group | 'outra'

export const ROLES = ['dimmer', 'red', 'green', 'blue', 'white', 'strobe', 'pan', 'tilt', 'zero', 'full'] as const
export type Role = (typeof ROLES)[number]

export interface Fixture {
  id: string
  type: FixtureType
  /** First DMX channel, 1 to 512. */
  address: number
  channels: Role[]
  /** Splitter output, 1 to 4. Informative only. */
  output: number | null
  /** Position on the 1000 x 600 stage map. */
  x: number
  y: number
  /** Address and mode not confirmed on the fixture. */
  provisional: boolean
}

export const OFF = -1
export const COLORFUL = 8
export const FX_NAMES = ['Fixo', 'Alternado', 'Pulso', 'Strobo'] as const

/** Colour per group: OFF, 0 to 7 (palette index) or COLORFUL. */
export interface Look {
  altar: number
  par: number
  publico: number
  fx: number
  speed: number
}

export const SCENE_SLOTS = 40

export interface Scene {
  id: string
  /** Desk button, 0 to SCENE_SLOTS - 1. */
  slot: number
  name: string
  look: Look
}

export type Cues = Record<number, Look>
export type SongTag = 'Personalizada' | 'Automática' | 'Sem perfil'

export interface Song {
  id: string
  title: string
  artist: string
  blocks: string[]
  cues: Cues
  tag: SongTag
  favorite: boolean
  /** Lyrics changed after the last save. */
  changed: boolean
}

export interface SongSummary {
  id: string
  title: string
  artist: string
  tag: SongTag
  favorite: boolean
  changed: boolean
  blockCount: number
  strip: number[]
}

export interface LumaEvent {
  id: string
  name: string
  /** YYYY-MM-DD. Empty for a model. */
  date: string
  songIds: string[]
  model: boolean
}

export interface Settings {
  holyricsMode: 'simulado' | 'real'
  holyricsHost: string
  holyricsToken: string
  /** Page that mirrors the slides, from the Holyrics plugin. Empty when unused. */
  holyricsViewUrl: string
  output: 'emulador' | 'artnet'
  artnetHost: string
  pinEnabled: boolean
  pin: string
  fade: 'corte' | 'suave'
  noCue: 'manter' | 'gerar' | 'slide' | 'frente'
  maxIntensity: number
  neutralOnLost: boolean
  confirmBlackout: boolean
}

export interface Db {
  version: 1
  fixtures: Fixture[]
  scenes: Scene[]
  songs: Song[]
  events: LumaEvent[]
  settings: Settings
  /** Emulated fixture address, by fixture id. */
  physical: Record<string, number>
}

export interface LinkStatus {
  ok: boolean
  text: string
}

export interface Live {
  auto: boolean
  /** Manual look kept over the automatic one until the automatic look or the song changes. */
  held: boolean
  look: Look
  sceneId: string | null
  blackout: boolean
  master: number
  levels: Record<Group, number>
  /** Manual channel values, by DMX channel. */
  overrides: Record<number, number>
  testing: boolean
  song: { id: string; title: string } | null
  /** Index of the current block, or -1. */
  block: number
  blockCount: number
  text: string
  nextText: string
  /** Slide background colours, `#rrggbb`. */
  slideColors: string[]
  holyrics: LinkStatus
  output: LinkStatus
}

export interface ClientDb extends Omit<Db, 'songs'> {
  songs: SongSummary[]
}

export interface ServerInfo {
  local: boolean
  urls: string[]
  version: string
  hasToken: boolean
}

export type ServerMessage =
  | { type: 'pong' }
  | { type: 'needPin'; error?: string }
  | { type: 'hello'; info: ServerInfo; db: ClientDb; live: Live }
  | { type: 'db'; db: ClientDb; info: ServerInfo }
  | { type: 'live'; live: Live }
  | { type: 'reply'; id: number; ok: true; result: unknown }
  | { type: 'reply'; id: number; ok: false; error: string }
