import { useState } from 'react'
import { addressProblems, decodeFixture } from '@lumasync/core/light.ts'
import type { Fixture } from '@lumasync/core/types.ts'
import { Stage } from '../../components/Stage.tsx'
import { act, currentFrame } from '../../lib/connection.ts'
import { useStore } from '../../lib/state.ts'
import { EquipmentList } from './EquipmentList.tsx'
import { SelectedLight } from './SelectedLight.tsx'

export function StagePage() {
  const db = useStore((s) => s.db)
  const list = db!.fixtures
  const [sel, setSel] = useState(list[0]?.id ?? '')
  const i = Math.max(0, list.findIndex((f) => f.id === sel))
  const f = list[i] as Fixture | undefined
  const problems = addressProblems(list)
  return (
    <main className="cols">
      <section className="panel main">
        <div className="head">
          <h1>Palco</h1>
          <span className="mute small">Arraste uma luz para mudar a posição</span>
          <a href="#/palco/nova" className="btn primary push">Adicionar luz</a>
        </div>
        {problems.length > 0 && <div className="banner" style={{ margin: 0 }}>{problems.slice(0, 3).join('. ')}.{problems.length > 3 ? ` E mais ${problems.length - 3}.` : ''}</div>}
        <Stage live fixtures={list} selected={f?.id} onSelect={setSel} read={(x) => decodeFixture(currentFrame(), x, x.address)}
          onMove={(id, x, y) => act('updateFixture', { fixture: { ...list.find((l) => l.id === id)!, x, y } })} />
      </section>
      <aside className="side">
        {f && <SelectedLight fixture={f} index={i} />}
        <EquipmentList fixtures={list} selected={f?.id} onSelect={setSel} />
      </aside>
    </main>
  )
}
