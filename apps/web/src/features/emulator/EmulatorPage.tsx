import { useState } from 'react'
import { decodeFixture, TYPE_NAMES } from '@lumasync/core/light.ts'
import { Stage } from '../../components/Stage.tsx'
import { act, currentFrame } from '../../lib/connection.ts'
import { useStore } from '../../lib/state.ts'
import { SimControls } from '../live/SimControls.tsx'
import { DmxTable } from './DmxTable.tsx'

export function EmulatorPage() {
  const db = useStore((s) => s.db)
  const list = db!.fixtures
  const [sel, setSel] = useState(list[0]?.id ?? '')
  const physicalAddress = (id: string) => db!.physical[id] ?? 1
  const i = Math.max(0, list.findIndex((f) => f.id === sel))
  const f = list[i]
  const wrong = list.flatMap((x, n) => (physicalAddress(x.id) === x.address ? [] : [n + 1]))
  const usedChannels = new Set(list.flatMap((x) => x.channels.map((_, n) => physicalAddress(x.id) + n)).filter((c) => c <= 512))
  const setAddress = async (id: string, input: HTMLInputElement) => {
    const old = physicalAddress(id)
    const address = Number(input.value)
    if (address !== old && !(await act('setPhysical', { id, address }))) input.value = String(old)
  }
  return (
    <main className="cols">
      <section className="panel main">
        <div className="head"><h1>Emulador</h1><span className="mute small">Mostra o sinal DMX que sai do programa, como as luzes receberiam</span></div>
        {wrong.length > 0 && <div className="banner" style={{ margin: 0 }}>Endereço da luz diferente do Palco: {wrong.join(', ')}.</div>}
        <SimControls />
        <Stage live fixtures={list} selected={f?.id} onSelect={setSel} read={(x) => decodeFixture(currentFrame(), x, physicalAddress(x.id))} />
        <DmxTable usedChannels={usedChannels} />
      </section>
      <aside className="side">
        {f && (
          <div className="card">
            <h2>Luz {i + 1} · {TYPE_NAMES[f.type]}</h2>
            <label className="field">Endereço no visor da luz
              <input className="in" type="number" min="1" max="512" key={`${f.id}${physicalAddress(f.id)}`} defaultValue={physicalAddress(f.id)}
                onBlur={(e) => void setAddress(f.id, e.currentTarget)}
                onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
            </label>
            <span className="small mute">No Palco: {f.address}. Mude aqui para simular uma luz com o endereço errado.</span>
            <button className="btn" disabled={!wrong.length} onClick={() => act('resetPhysical', {}, 'Endereços iguais aos do Palco')}>Igualar tudo ao Palco</button>
          </div>
        )}
      </aside>
    </main>
  )
}
