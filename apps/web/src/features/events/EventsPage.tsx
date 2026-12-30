import type { LumaEvent } from '@lumasync/core/types.ts'
import { Icon } from '../../components/Icon.tsx'
import { act } from '../../lib/connection.ts'
import { today } from '../../lib/date.ts'
import { upcomingEvents } from '../../lib/events.ts'
import { uid } from '../../lib/id.ts'
import { go } from '../../lib/router.ts'
import { useStore } from '../../lib/state.ts'
import { EventCard } from './EventCard.tsx'

export function EventsPage() {
  const db = useStore((s) => s.db)
  const events = db!.events.filter((e) => !e.model)
  const models = db!.events.filter((e) => e.model)
  const now = today()
  const next = upcomingEvents(events)
  const past = events.filter((e) => e.date < now).sort((a, b) => b.date.localeCompare(a.date))
  const last = past[0] ?? next.at(-1)
  const sections: [string, LumaEvent[]][] = [['Próximos', next], ['Anteriores', past], ['Modelos', models]]
  const create = async (from?: LumaEvent) => {
    const e: LumaEvent = { id: uid(), name: from?.name ?? 'Novo evento', date: now, songIds: from?.songIds ?? [], model: false }
    if (await act('saveEvent', { event: e })) go(`/eventos/${e.id}`)
  }
  return (
    <main className="panel" style={{ flex: 1 }}>
      <h1>Eventos</h1>
      <div className="grid">
        <button className="card" style={{ background: 'var(--raised)', textAlign: 'left', fontWeight: 500 }} disabled={!last} onClick={() => create(last)}><Icon name="copy" />Copiar do último evento</button>
        <label className="card" style={{ background: 'var(--raised)', fontWeight: 500 }}><Icon name="layers" />Usar um modelo
          <select className="in" value="" disabled={!models.length} onChange={(e) => void create(models.find((m) => m.id === e.target.value))}>
            <option value="">{models.length ? 'Escolher' : 'Nenhum modelo salvo'}</option>
            {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        <button className="card" style={{ background: 'var(--raised)', textAlign: 'left', fontWeight: 500 }} onClick={() => create()}><Icon name="plus" />Começar do zero</button>
      </div>
      {sections.map(([title, list]) => list.length > 0 && (
        <section key={title}>
          <h2 style={{ margin: '0 0 12px' }}>{title}</h2>
          <div className="grid">{list.map((e) => <EventCard key={e.id} event={e} today={now} />)}</div>
        </section>
      ))}
    </main>
  )
}
