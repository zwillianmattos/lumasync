import type { Group } from '@lumasync/core/types.ts'
import { GROUPS } from '@lumasync/core/types.ts'
import { cleanLook, int } from '@lumasync/core/validate.ts'
import type { Context, LiveHandlers } from './types.ts'

export function liveCommands({ store, live, desk, lyrics }: Context): LiveHandlers {
  return {
    setAuto: (a) => {
      live.auto = a.on === true
      if (live.auto) { live.overrides = {}; lyrics.resume() }
    },
    setLook: (a) => desk.applyManual(cleanLook({ ...live.look, ...(a.look as object) }), null),
    triggerScene: (a) => {
      const s = store.db.scenes.find((x) => x.id === a.id)
      if (!s) throw new Error('Cena não encontrada')
      desk.applyManual(s.look, s.id)
    },
    setBlackout: (a) => { live.blackout = a.on === true },
    setMaster: (a) => { live.master = int(a.value, 0, 100, 'Intensidade') },
    setLevel: (a) => {
      if (!GROUPS.includes(a.group as Group)) throw new Error('Grupo inválido')
      live.levels = { ...live.levels, [a.group as Group]: int(a.value, 0, 100, 'Intensidade') }
    },
    setChannel: (a) => {
      live.auto = false
      live.overrides = { ...live.overrides, [int(a.channel, 1, 512, 'Canal')]: int(a.value, 0, 255, 'Valor') }
    },
    clearChannels: () => { live.overrides = {} },
    preview: (a, c) => {
      if (a.look) desk.startTest(c.id, cleanLook(a.look))
      else desk.endTest(c.id)
    },
    identify: (a) => desk.identify(store.fixture(a.id).id),
    simSong: (a) => lyrics.simulator.open(a.id),
    simStep: (a) => lyrics.simulator.step(a.by),
  }
}
