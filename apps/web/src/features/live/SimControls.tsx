import { Icon } from '../../components/Icon.tsx'
import { act } from '../../lib/connection.ts'
import { useStore } from '../../lib/state.ts'

export function SimControls() {
  const live = useStore((s) => s.live)
  const db = useStore((s) => s.db)
  if (db!.settings.holyricsMode !== 'simulado') return null
  return (
    <div className="row">
      <span className="small mute desk">Simulador de slides</span>
      <select className="in push" style={{ width: 210 }} aria-label="Música do simulador" value={live!.song?.id ?? ''} onChange={(e) => act('simSong', { id: e.target.value })}>
        <option value="" disabled>Escolher música</option>
        {db!.songs.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
      </select>
      <button className="icon" aria-label="Slide anterior" title="Slide anterior" onClick={() => act('simStep', { by: -1 })} disabled={live!.block <= 0}><Icon name="prev" /></button>
      <button className="icon" aria-label="Próximo slide" title="Próximo slide" onClick={() => act('simStep', { by: 1 })} disabled={live!.block >= live!.blockCount - 1 && !!live!.song}><Icon name="next" /></button>
    </div>
  )
}
