import type { DataCommands, LiveCommands } from '@lumasync/core/commands.ts'
import type { Live } from '@lumasync/core/types.ts'
import type { LightDesk } from '../live/desk.ts'
import type { LyricsFollower } from '../live/lyrics.ts'
import type { OutputManager } from '../output/manager.ts'
import type { Store } from '../store.ts'

export interface Caller { id: string; local: boolean }

/** Untrusted client input. */
export type Args = Record<string, unknown>

/** `store.db` is replaced by importBackup: do not cache it. */
export interface Context { store: Store; live: Live; desk: LightDesk; lyrics: LyricsFollower; output: OutputManager }

type Result<R> = [R] extends [null] ? void : R | Promise<R>

export type LiveHandlers = { [N in keyof LiveCommands]: (a: Args, c: Caller) => void }
export type DataHandlers = { [N in keyof DataCommands]: (a: Args, c: Caller) => Result<DataCommands[N]['result']> }
