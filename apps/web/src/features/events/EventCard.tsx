import type { LumaEvent } from '@lumasync/core/types.ts'
import { shortDay } from '../../lib/date.ts'

export function EventCard({ event: e, today }: { event: LumaEvent; today: string }) {
  return (
    <a href={`#/eventos/${encodeURIComponent(e.id)}`} className="card" style={{ minHeight: 150, ...(e.date === today ? { background: '#ecffc4', color: '#111418' } : {}) }}>
      <span className="row" style={{ justifyContent: 'space-between' }}>
        <span style={{ fontSize: 28, fontWeight: 300 }}>{e.model ? 'Modelo' : shortDay(e.date)}</span>
        <span className="small">{e.date === today ? 'Hoje' : e.date && e.date < today ? 'Realizado' : ''}</span>
      </span>
      <span style={{ marginTop: 'auto', fontSize: 19, fontWeight: 500 }}>
        {e.name}<span style={{ display: 'block', fontSize: 14, fontWeight: 400, opacity: 0.75 }}>{e.songIds.length} {e.songIds.length === 1 ? 'música' : 'músicas'}</span>
      </span>
    </a>
  )
}
