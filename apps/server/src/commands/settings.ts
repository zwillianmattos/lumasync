import type { Settings } from '@lumasync/core/types.ts'
import { cleanDb, cleanSettings, str } from '@lumasync/core/validate.ts'
import { testHolyrics } from '../holyrics.ts'
import { newPin } from '../store.ts'
import type { Context, DataHandlers } from './types.ts'

type Names = 'setSettings' | 'newPin' | 'testHolyrics' | 'getBackup' | 'importBackup'

export function settingsCommands({ store, live, lyrics, output }: Context): Pick<DataHandlers, Names> {
  return {
    setSettings: (a, c) => {
      const patch = (a.patch ?? {}) as Partial<Settings>
      const old = store.db.settings
      const next = cleanSettings({ ...old, ...patch, pin: old.pin })
      if (!c.local) {
        if (next.pinEnabled !== old.pinEnabled) throw new Error('Mude o PIN no computador')
        // The saved token must not reach a host chosen remotely.
        if (next.holyricsHost !== old.holyricsHost && old.holyricsToken && !patch.holyricsToken) throw new Error('Digite o token de novo para trocar o endereço')
      }
      store.db.settings = next
      output.configure(next)
      if (next.holyricsMode !== old.holyricsMode || next.holyricsHost !== old.holyricsHost || next.holyricsToken !== old.holyricsToken) lyrics.connect()
      else if (next.noCue !== old.noCue) lyrics.follow()
    },
    newPin: (_, c) => {
      if (!c.local) throw new Error('Troque o PIN no computador')
      store.db.settings.pin = newPin()
    },
    testHolyrics: () => testHolyrics(store.db.settings),
    getBackup: () => ({ ...store.db, settings: { ...store.db.settings, holyricsToken: '', pin: '0000' } }),
    importBackup: (a, c) => {
      const next = cleanDb(JSON.parse(str(a.text, 50_000_000, 'Arquivo')))
      // Backups carry no secrets.
      const { pin, holyricsToken, holyricsHost, pinEnabled } = store.db.settings
      next.settings = { ...next.settings, pin, holyricsToken, ...(c.local ? {} : { holyricsHost, pinEnabled }) }
      store.db = next
      live.song = null
      live.block = -1
      output.configure(next.settings)
      lyrics.connect()
    },
  }
}
