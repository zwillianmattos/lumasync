import { useState } from 'react'
import { MODES } from '@lumasync/core/light.ts'
import type { Fixture, Role } from '@lumasync/core/types.ts'
import { ConfirmButton } from '../../components/ConfirmButton.tsx'
import { Icon } from '../../components/Icon.tsx'
import { act } from '../../lib/connection.ts'
import { go } from '../../lib/router.ts'
import { useStore } from '../../lib/state.ts'
import { ChannelRoles } from './ChannelRoles.tsx'
import { CountPicker } from './CountPicker.tsx'
import { OutputPicker } from './OutputPicker.tsx'
import { TypePicker } from './TypePicker.tsx'

const newLight = (list: Fixture[]): Fixture => ({
  id: 'nova', type: 'par', address: Math.min(512, list.reduce((m, x) => Math.max(m, x.address + x.channels.length), 1)),
  channels: [...MODES[7]], output: 2, x: 80, y: 480, provisional: false,
})

const isPreset = (channels: Role[]) => MODES[channels.length]?.join() === channels.join()

export function LightFormPage({ id }: { id: string }) {
  const db = useStore((s) => s.db)
  const list = db!.fixtures
  const old = list.find((x) => x.id === id)
  const isNew = id === 'nova'
  const [f, setF] = useState<Fixture | null>(() => old ?? (isNew ? newLight(list) : null))
  const [count, setCount] = useState(1)
  const [length, setLength] = useState(String(f?.channels.length ?? ''))
  const [spareRoles, setSpareRoles] = useState<Role[]>([])
  const [customRoles, setCustomRoles] = useState(() => !!f && !isPreset(f.channels))
  if (!f) return <main className="panel">Luz não encontrada.</main>

  const change = (patch: Partial<Fixture>) => setF({ ...f, ...patch })
  const resize = (text: string) => {
    setLength(text)
    const size = Number(text)
    if (!Number.isInteger(size) || size < 1 || size > 64) return
    const roles = [...f.channels, ...spareRoles.slice(f.channels.length)]
    setSpareRoles(roles)
    change({ channels: !customRoles && MODES[size] ? [...MODES[size]] : Array.from({ length: size }, (_, i) => roles[i] ?? 'zero') })
  }
  const save = async () => {
    const ok = isNew
      ? await act('addFixtures', { fixture: f, count }, count > 1 ? `${count} luzes adicionadas` : 'Luz adicionada')
      : await act('updateFixture', { fixture: { ...f, provisional: false } }, 'Luz salva')
    if (ok) go('/palco')
  }
  return (
    <main style={{ display: 'flex', justifyContent: 'center', paddingTop: 24 }}>
      <form className="panel" style={{ width: 640, maxWidth: '100%' }} onSubmit={(e) => { e.preventDefault(); void save() }}>
        <div className="head">
          <a href="#/palco" aria-label="Voltar" className="icon"><Icon name="back" /></a>
          <h1>{isNew ? 'Nova luz' : `Editar luz ${list.findIndex((x) => x.id === id) + 1}`}</h1>
        </div>
        <TypePicker value={f.type} onPick={(type) => change({ type })} />
        {f.type === 'outra' && <span className="small mute">Este tipo não segue as cenas. Controle em Mesa, na aba Canais.</span>}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <label className="field">Endereço DMX
            <input className="in" type="number" min="1" max="512" required value={f.address || ''} onChange={(e) => change({ address: Number(e.target.value) })} />
          </label>
          <label className="field">Quantidade de canais
            <input className="in" type="number" min="1" max="64" required value={length} onChange={(e) => resize(e.target.value)} />
          </label>
        </div>
        <ChannelRoles channels={f.channels} open={!isNew} onChange={(channels) => { setCustomRoles(true); change({ channels }) }} />
        {isNew && <CountPicker count={count} firstAddress={f.address} channelsPerLight={f.channels.length} onChange={setCount} />}
        <OutputPicker value={f.output} onPick={(output) => change({ output })} />
        <div className="row">
          {old && <button type="button" className="btn" onClick={() => act('identify', { id: old.id }, 'A luz pisca por 4 segundos')}>Identificar</button>}
          {old && <ConfirmButton ask="Apagar mesmo?" onYes={async () => { if (await act('deleteFixture', { id: old.id }, 'Luz apagada')) go('/palco') }}>Apagar</ConfirmButton>}
          <a href="#/palco" className="btn push" style={{ border: 0 }}>Cancelar</a>
          <button className="btn primary">Salvar</button>
        </div>
      </form>
    </main>
  )
}
