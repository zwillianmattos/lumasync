import { randomUUID } from 'node:crypto'
import { cleanFixture, int } from '@lumasync/core/validate.ts'
import type { Context, DataHandlers } from './types.ts'

type Names = 'addFixtures' | 'updateFixture' | 'deleteFixture' | 'setPhysical' | 'resetPhysical'

export function fixtureCommands({ store }: Context): Pick<DataHandlers, Names> {
  return {
    addFixtures: (a) => {
      const count = int(a.count, 1, 64, 'Quantidade')
      const base = cleanFixture({ ...(a.fixture as object), id: 'nova' })
      const list = Array.from({ length: count }, (_, i) => cleanFixture({
        ...base, id: `luz-${randomUUID()}`, address: base.address + i * base.channels.length, x: Math.min(960, base.x + (i % 20) * 44), y: Math.min(560, base.y + Math.floor(i / 20) * 50),
      }))
      if (store.db.fixtures.length + count > 200) throw new Error('O limite é de 200 luzes')
      store.db.fixtures = [...store.db.fixtures, ...list]
      for (const f of list) store.db.physical[f.id] = f.address
    },
    updateFixture: (a) => {
      const f = cleanFixture(a.fixture)
      store.fixture(f.id)
      store.db.fixtures = store.db.fixtures.map((x) => (x.id === f.id ? f : x))
    },
    deleteFixture: (a) => {
      const f = store.fixture(a.id)
      store.db.fixtures = store.db.fixtures.filter((x) => x !== f)
      delete store.db.physical[f.id]
    },
    setPhysical: (a) => { store.db.physical[store.fixture(a.id).id] = int(a.address, 1, 512, 'Endereço') },
    resetPhysical: () => { store.db.physical = Object.fromEntries(store.db.fixtures.map((f) => [f.id, f.address])) },
  }
}
