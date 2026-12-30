import { useState } from 'react'
import { Segmented } from '../../components/Segmented.tsx'
import { matches } from '../../lib/search.ts'
import { useStore } from '../../lib/state.ts'
import { SongStar } from '../songs/SongStar.tsx'

const LIMIT = 100

export function SongLibrary({ songIds, onAdd }: { songIds: string[]; onAdd: (id: string) => void }) {
  const db = useStore((s) => s.db)
  const [tab, setTab] = useState('todas')
  const [q, setQ] = useState('')
  const list = db!.songs.filter((s) => (tab === 'todas' || s.favorite) && matches(q, s.title, s.artist))
  return (
    <section className="panel main" style={{ gap: 12, flexBasis: 480 }}>
      <div className="row">
        <input className="in" style={{ flex: 1, minWidth: 180 }} placeholder="Buscar música" aria-label="Buscar música" value={q} onChange={(e) => setQ(e.target.value)} />
        <Segmented label="Filtro" items={[['fav', 'Favoritas'], ['todas', 'Todas']]} value={tab} onPick={setTab} />
      </div>
      {list.slice(0, LIMIT).map((s) => {
        const has = songIds.includes(s.id)
        return (
          <div key={s.id} className="card" style={{ flexDirection: 'row', alignItems: 'center', padding: '8px 8px 8px 12px' }}>
            <SongStar id={s.id} title={s.title} on={s.favorite} />
            <span style={{ flex: 1 }}>{s.title}</span>
            <button className={`btn ${has ? '' : 'primary'}`} style={{ height: 40 }} disabled={has} onClick={() => onAdd(s.id)}>{has ? 'No evento' : 'Adicionar'}</button>
          </div>
        )
      })}
      {!list.length && <span className="mute">Nenhuma música aqui.</span>}
      {list.length > LIMIT && <span className="mute small">Mostrando {LIMIT} de {list.length}. Use a busca.</span>}
    </section>
  )
}
