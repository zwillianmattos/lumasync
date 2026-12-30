import type { DataCommands } from '@lumasync/core/commands.ts'
import { eventCommands } from './events.ts'
import { fixtureCommands } from './fixtures.ts'
import { liveCommands } from './live.ts'
import { sceneCommands } from './scenes.ts'
import { settingsCommands } from './settings.ts'
import { songCommands } from './songs.ts'
import type { Args, Caller, Context, DataHandlers, LiveHandlers } from './types.ts'

const READ_ONLY: ReadonlySet<string> = new Set<keyof DataCommands>(['getSong', 'testHolyrics', 'getBackup'])

/** Own properties only: `name` is untrusted. */
const find = <H extends object>(handlers: H, name: string): H[keyof H] | undefined =>
  Object.hasOwn(handlers, name) ? handlers[name as keyof H] : undefined

export function createCommands(ctx: Context, emit: { db: () => void; live: () => void }) {
  const live: LiveHandlers = liveCommands(ctx)
  const data: DataHandlers = {
    ...songCommands(ctx), ...sceneCommands(ctx), ...eventCommands(ctx), ...fixtureCommands(ctx), ...settingsCommands(ctx),
  }
  return async (name: string, a: Args, caller: Caller): Promise<unknown> => {
    const change = find(live, name)
    if (change) { change(a, caller); emit.live(); return null }
    const command = find(data, name)
    if (!command) throw new Error('Comando desconhecido')
    const result = await command(a, caller)
    if (!READ_ONLY.has(name)) { ctx.store.save(); emit.db(); emit.live() }
    return result
  }
}
