import type { LumaEvent } from '@lumasync/core/types.ts'
import { Icon } from '../../components/Icon.tsx'
import { act } from '../../lib/connection.ts'
import { shortDay } from '../../lib/date.ts'
import { uid } from '../../lib/id.ts'
import { useStore } from '../../lib/state.ts'
import { tagColor } from '../songs/tagColor.ts'

export function EventOrder({ event, onChange }: { event: LumaEvent; onChange: (songIds: string[]) => void }) {
  const db = useStore((s) => s.db)
  const { songIds } = event
  const others = db!.events.filter((e) => e.id !== event.id)
  const copyFrom = (id: string) => { const o = others.find((x) => x.id === id); if (o) onChange(o.songIds) }
  const up = (i: number) => { const s = [...songIds]; [s[i - 1], s[i]] = [s[i], s[i - 1]]; onChange(s) }
  return (
    <section className="panel main" style={{ gap: 8, flexBasis: 480 }}>
      <div className="head" style={{ marginBottom: 8 }}>
        <h2>Ordem do evento</h2>
        <select className="in push" style={{ width: 210 }} aria-label="Copiar de outro evento" value="" onChange={(e) => copyFrom(e.target.value)}>
          <option value="">Copiar de outro evento</option>
          {others.map((e) => <option key={e.id} value={e.id}>{e.name}{e.date ? ` · ${shortDay(e.date)}` : ''}</option>)}
        </select>
        {!event.model && <button className="btn" onClick={() => act('saveEvent', { event: { ...event, id: uid(), date: '', model: true } }, 'Modelo salvo')}>Salvar como modelo</button>}
      </div>
      {songIds.map((id, i) => <OrderRow key={id} id={id} index={i} onUp={() => up(i)} onRemove={() => onChange(songIds.filter((x) => x !== id))} />)}
      {!songIds.length && <span className="mute">Adicione as músicas pela lista.</span>}
    </section>
  )
}

function OrderRow({ id, index, onUp, onRemove }: { id: string; index: number; onUp: () => void; onRemove: () => void }) {
  const db = useStore((s) => s.db)
  const live = useStore((s) => s.live)
  const s = db!.songs.find((x) => x.id === id)
  const now = live!.song?.id === id
  return (
    <div className="card" style={{ flexDirection: 'row', alignItems: 'center', padding: '10px 10px 10px 18px', ...(now ? { background: '#ecffc4', color: '#111418' } : {}) }}>
      <span style={{ width: 26, fontSize: 20, fontWeight: 300 }}>{index + 1}</span>
      {s ? <a href={`#/musicas/${encodeURIComponent(id)}`} style={{ flex: 1, fontWeight: 500 }}>{s.title}</a> : <span style={{ flex: 1 }} className="mute">Música removida</span>}
      {s && <span className="small" style={{ color: now ? '#047a39' : tagColor(s.tag) }}>{now ? 'Tocando' : s.tag}</span>}
      <button className="icon sm" style={{ color: '#f2f5f3' }} aria-label={`Subir ${s?.title ?? ''}`} disabled={index === 0} onClick={onUp}><Icon name="up" /></button>
      <button className="icon sm" style={{ color: '#f2f5f3' }} aria-label={`Tirar ${s?.title ?? ''}`} onClick={onRemove}><Icon name="close" /></button>
    </div>
  )
}
