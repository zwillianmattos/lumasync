import { useRef, useState } from 'react'
import type { LumaEvent } from '@lumasync/core/types.ts'
import { ConfirmButton } from '../../components/ConfirmButton.tsx'
import { Icon } from '../../components/Icon.tsx'
import { act } from '../../lib/connection.ts'
import { go, useUnsavedGuard } from '../../lib/router.ts'
import { useStore } from '../../lib/state.ts'
import { EventOrder } from './EventOrder.tsx'
import { SongLibrary } from './SongLibrary.tsx'

export function EventEditPage({ id }: { id: string }) {
  const db = useStore((s) => s.db)
  const [event, setEvent] = useState(() => db!.events.find((e) => e.id === id) ?? null)
  const [saved, setSaved] = useState(true)
  const latest = useRef(event)
  useUnsavedGuard(!saved)
  if (!event) return <main className="panel">Evento não encontrado.</main>

  const change = (patch: Partial<LumaEvent>) => {
    latest.current = { ...event, ...patch }
    setEvent(latest.current)
    setSaved(false)
  }
  const save = async () => { if (await act('saveEvent', { event }, 'Evento salvo') && latest.current === event) setSaved(true) }
  const remove = async () => { if (await act('deleteEvent', { id: event.id }, 'Evento apagado')) go('/eventos') }
  return <>
    <div className="head out">
      <a href="#/eventos" aria-label="Voltar" className="icon"><Icon name="back" /></a>
      <input className="in title-in" aria-label="Nome do evento" maxLength={80} value={event.name} onChange={(e) => change({ name: e.target.value })} />
      {!event.model && <input className="in" type="date" aria-label="Data" style={{ width: 170 }} value={event.date} onChange={(e) => change({ date: e.target.value })} />}
      <div className="row push">
        <ConfirmButton ask="Apagar mesmo?" onYes={remove}>Apagar</ConfirmButton>
        <a href="#/" className="btn">Abrir ao vivo</a>
        <button className="btn primary" onClick={save}>{saved ? 'Salvo' : 'Salvar'}</button>
      </div>
    </div>
    <main className="cols">
      <EventOrder event={event} onChange={(songIds) => change({ songIds })} />
      <SongLibrary songIds={event.songIds} onAdd={(songId) => change({ songIds: [...event.songIds, songId] })} />
    </main>
  </>
}
