import { cleanEvent } from '@lumasync/core/validate.ts'
import type { Context, DataHandlers } from './types.ts'

export function eventCommands({ store }: Context): Pick<DataHandlers, 'saveEvent' | 'deleteEvent'> {
  return {
    saveEvent: (a) => {
      const e = cleanEvent(a.event)
      store.db.events = [...store.db.events.filter((x) => x.id !== e.id), e]
    },
    deleteEvent: (a) => { store.db.events = store.db.events.filter((e) => e.id !== a.id) },
  }
}
