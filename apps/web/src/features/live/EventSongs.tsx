import type { LumaEvent } from '@lumasync/core/types.ts'
import { act } from '../../lib/connection.ts'
import { useStore } from '../../lib/state.ts'

export function EventSongs({ event }: { event: LumaEvent }) {
  const db = useStore((s) => s.db)
  const live = useStore((s) => s.live)
  const sim = db!.settings.holyricsMode === 'simulado'
  const at = event.songIds.indexOf(live!.song?.id ?? '')
  return (
    <div className="row">
      {event.songIds.map((id, i) => {
        const s = db!.songs.find((x) => x.id === id)
        if (!s) return null
        const c = `chip ${i === at ? 'on' : i < at ? 'done' : ''}`
        return sim
          ? <button key={id} className={c} onClick={() => act('simSong', { id })}>{s.title}</button>
          : <span key={id} className={c}>{s.title}</span>
      })}
    </div>
  )
}
