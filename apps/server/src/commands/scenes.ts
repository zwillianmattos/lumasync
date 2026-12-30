import { NEUTRAL_SCENE } from '@lumasync/core/seed.ts'
import { cleanScene } from '@lumasync/core/validate.ts'
import type { Context, DataHandlers } from './types.ts'

export function sceneCommands({ store, live, desk }: Context): Pick<DataHandlers, 'saveScene' | 'deleteScene'> {
  return {
    saveScene: (a) => {
      const scene = cleanScene(a.scene)
      const clash = store.db.scenes.find((s) => s.slot === scene.slot && s.id !== scene.id)
      if (clash) throw new Error(`O botão ${scene.slot + 1} já é da cena ${clash.name}`)
      store.db.scenes = [...store.db.scenes.filter((s) => s.id !== scene.id), scene].sort((x, y) => x.slot - y.slot)
      if (live.sceneId === scene.id) desk.apply(scene.look, scene.id)
    },
    deleteScene: (a) => {
      if (a.id === NEUTRAL_SCENE) throw new Error('Esta é a cena de segurança e não pode ser apagada')
      store.db.scenes = store.db.scenes.filter((s) => s.id !== a.id)
      if (live.sceneId === a.id) live.sceneId = null
    },
  }
}
