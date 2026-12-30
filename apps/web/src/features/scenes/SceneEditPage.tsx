import { useState } from 'react'
import { DEFAULT_LOOK, NEUTRAL_SCENE } from '@lumasync/core/seed.ts'
import { SCENE_SLOTS, type Scene } from '@lumasync/core/types.ts'
import { ConfirmButton } from '../../components/ConfirmButton.tsx'
import { Icon } from '../../components/Icon.tsx'
import { LookEditor } from '../../components/LookEditor.tsx'
import { LookStage } from '../../components/LookStage.tsx'
import { act } from '../../lib/connection.ts'
import { uid } from '../../lib/id.ts'
import { go, useUnsavedGuard } from '../../lib/router.ts'
import { useStore } from '../../lib/state.ts'
import { useStageTest } from '../../lib/useStageTest.tsx'

const newScene = (slot: number): Scene => ({ id: uid(), slot, name: 'Nova cena', look: { ...DEFAULT_LOOK, par: 3, altar: 3 } })

export function SceneEditPage({ id }: { id: string }) {
  const db = useStore((s) => s.db)
  const free = Array.from({ length: SCENE_SLOTS }, (_, i) => i).filter((i) => !db!.scenes.some((s) => s.slot === i && s.id !== id))
  const [scene, setScene] = useState<Scene | null>(() => (id === 'nova' ? newScene(free[0] ?? 0) : db!.scenes.find((s) => s.id === id) ?? null))
  const [initial] = useState(scene)
  const stored = db!.scenes.find((s) => s.id === scene?.id) ?? initial
  useUnsavedGuard(JSON.stringify(scene) !== JSON.stringify(stored))
  const test = useStageTest(scene?.look ?? null)
  if (!scene) return <main className="panel">Cena não encontrada.</main>

  const saved = db!.scenes.some((s) => s.id === scene.id)
  const save = async (s: Scene, text: string) => { if (await act('saveScene', { scene: s }, text)) go(`/cenas/${encodeURIComponent(s.id)}`) }
  const duplicate = () => save({ ...scene, id: uid(), name: `${scene.name.slice(0, 50)} (cópia)`, slot: free.find((i) => i !== scene.slot)! }, 'Cena duplicada')
  const remove = async () => { if (await act('deleteScene', { id: scene.id }, 'Cena apagada')) go('/cenas') }
  return <>
    <div className="head out">
      <a href="#/cenas" aria-label="Voltar" className="icon"><Icon name="back" /></a>
      <input className="in title-in" aria-label="Nome da cena" maxLength={60} value={scene.name} onChange={(e) => setScene({ ...scene, name: e.target.value })} />
      <select className="in" style={{ width: 130 }} aria-label="Botão da mesa" value={scene.slot} onChange={(e) => setScene({ ...scene, slot: Number(e.target.value) })}>
        {free.map((i) => <option key={i} value={i}>Botão {i + 1}</option>)}
      </select>
      <div className="row push">
        {saved && scene.id !== NEUTRAL_SCENE && <ConfirmButton ask="Apagar mesmo?" onYes={remove}>Apagar</ConfirmButton>}
        {saved && <button className="btn" disabled={!free.some((i) => i !== scene.slot)} onClick={duplicate}>Duplicar</button>}
        {test}
        <button className="btn primary" onClick={() => save(scene, 'Cena salva')}>Salvar</button>
      </div>
    </div>
    <main className="cols">
      <section className="panel main" style={{ justifyContent: 'center' }}><LookStage look={scene.look} /></section>
      <aside className="side"><LookEditor look={scene.look} colorful speed onChange={(patch) => setScene({ ...scene, look: { ...scene.look, ...patch } })} /></aside>
    </main>
  </>
}
