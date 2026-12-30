import { useState } from 'react'
import { AutoNotice } from '../../components/AutoNotice.tsx'
import { BlackoutButton } from '../../components/BlackoutButton.tsx'
import { Segmented } from '../../components/Segmented.tsx'
import { useStore } from '../../lib/state.ts'
import { ChannelFaders } from './ChannelFaders.tsx'
import { GroupFaders } from './GroupFaders.tsx'
import { ScenePads } from './ScenePads.tsx'

export function DeskPage() {
  const db = useStore((s) => s.db)
  const live = useStore((s) => s.live)
  const l = live!
  const [page, setPage] = useState(0)
  const [mode, setMode] = useState(0)
  const [firstChannel, setFirstChannel] = useState(1)
  const active = db!.scenes.find((s) => s.id === l.sceneId)
  return (
    <main className="cols">
      <section className="panel main">
        <div className="head">
          <h1>Mesa</h1>
          <div className="push"><Segmented label="Página" items={[[0, 'Página 1'], [1, 'Página 2']]} value={page} onPick={setPage} /></div>
        </div>
        <AutoNotice />
        <ScenePads page={page} />
        <span className="mute">{active ? `Cena ativa: ${active.name}` : 'Nenhuma cena ativa'}</span>
      </section>
      <aside className="panel side">
        <Segmented label="Faders" items={[[0, 'Grupos'], [1, 'Canais']]} value={mode} onPick={setMode} />
        {mode === 0 ? <GroupFaders /> : <ChannelFaders first={firstChannel} onFirst={setFirstChannel} />}
        <BlackoutButton />
      </aside>
    </main>
  )
}
