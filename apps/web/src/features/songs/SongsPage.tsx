import { useState } from 'react'
import { Segmented } from '../../components/Segmented.tsx'
import { call } from '../../lib/connection.ts'
import { matches } from '../../lib/search.ts'
import { toast, useStore } from '../../lib/state.ts'
import { SongCard } from './SongCard.tsx'

const LIMIT = 200

export function SongsPage() {
  const db = useStore((s) => s.db)
  const [tab, setTab] = useState('todas')
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const list = db!.songs.filter((s) => (tab === 'todas' || (tab === 'fav' ? s.favorite : s.tag === 'Sem perfil')) && matches(q, s.title, s.artist))
  const run = async (name: 'generateAll' | 'syncSongs', done: (n: number) => string) => {
    setBusy(true)
    try { toast(done(await call(name))) } catch (e) { toast((e as Error).message, true) }
    setBusy(false)
  }
  return (
    <main className="panel" style={{ flex: 1 }}>
      <div className="head">
        <h1>Músicas</h1>
        <div className="push"><Segmented label="Filtro" items={[['fav', 'Favoritas'], ['sem', 'Sem perfil'], ['todas', 'Todas']]} value={tab} onPick={setTab} /></div>
        <input className="in" style={{ maxWidth: 280 }} placeholder="Buscar música" aria-label="Buscar música" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn" disabled={busy} onClick={() => run('generateAll', (n) => (n ? `${n} perfis gerados` : 'Todas já têm perfil'))}>Gerar automático para todas</button>
        {db!.settings.holyricsMode === 'real'
          ? <button className="btn primary" disabled={busy} onClick={() => run('syncSongs', (n) => `${n} músicas lidas do Holyrics`)}>{busy ? 'Buscando' : 'Buscar do Holyrics'}</button>
          : <a href="#/musicas/nova" className="btn primary">Nova música</a>}
      </div>
      <div className="grid">{list.slice(0, LIMIT).map((s) => <SongCard key={s.id} song={s} />)}</div>
      {!list.length && <span className="mute">Nenhuma música aqui.</span>}
      {list.length > LIMIT && <span className="mute">Mostrando {LIMIT} de {list.length}. Use a busca para achar as outras.</span>}
    </main>
  )
}
