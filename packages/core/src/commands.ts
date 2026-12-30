import type { Cues, Db, Fixture, Group, Look, LumaEvent, Scene, Settings, Song } from './types.ts'

type None = Record<never, never>

/** Live state only, never persisted. */
export interface LiveCommands {
  setAuto: { args: { on: boolean }; result: null }
  setLook: { args: { look: Partial<Look> }; result: null }
  triggerScene: { args: { id: string }; result: null }
  setBlackout: { args: { on: boolean }; result: null }
  setMaster: { args: { value: number }; result: null }
  setLevel: { args: { group: Group; value: number }; result: null }
  setChannel: { args: { channel: number; value: number }; result: null }
  clearChannels: { args: None; result: null }
  preview: { args: { look: Look | null }; result: null }
  identify: { args: { id: string }; result: null }
  simSong: { args: { id: string }; result: null }
  simStep: { args: { by: number }; result: null }
}

/** Persisted data. */
export interface DataCommands {
  getSong: { args: { id: string }; result: Song }
  saveSong: { args: { id: string; cues: Cues }; result: null }
  addSong: { args: { title: string; artist: string; lyrics: string; linesPerSlide: number }; result: string }
  deleteSong: { args: { id: string }; result: null }
  favSong: { args: { id: string; on: boolean }; result: null }
  generateAll: { args: None; result: number }
  syncSongs: { args: None; result: number }
  saveScene: { args: { scene: Scene }; result: null }
  deleteScene: { args: { id: string }; result: null }
  saveEvent: { args: { event: LumaEvent }; result: null }
  deleteEvent: { args: { id: string }; result: null }
  addFixtures: { args: { fixture: Fixture; count: number }; result: null }
  updateFixture: { args: { fixture: Fixture }; result: null }
  deleteFixture: { args: { id: string }; result: null }
  setPhysical: { args: { id: string; address: number }; result: null }
  resetPhysical: { args: None; result: null }
  setSettings: { args: { patch: Partial<Settings> }; result: null }
  newPin: { args: None; result: null }
  testHolyrics: { args: None; result: string }
  getBackup: { args: None; result: Db }
  importBackup: { args: { text: string }; result: null }
}

export type Commands = LiveCommands & DataCommands
export type CommandName = keyof Commands
export type CommandArgs<N extends CommandName> = Commands[N]['args']
export type CommandResult<N extends CommandName> = Commands[N]['result']
