import { colorHex } from '@lumasync/core/light.ts'
import type { SongSummary } from '@lumasync/core/types.ts'
import { SongStar } from './SongStar.tsx'
import { tagColor } from './tagColor.ts'

export function SongCard({ song: s }: { song: SongSummary }) {
  return (
    <div className="card" style={{ minHeight: 150 }}>
      <div className="row small" style={{ justifyContent: 'space-between', color: s.changed ? '#ffb347' : tagColor(s.tag) }}>
        {s.changed ? 'A letra mudou. Confira' : s.tag}<SongStar id={s.id} title={s.title} on={s.favorite} />
      </div>
      <a href={`#/musicas/${encodeURIComponent(s.id)}`} style={{ marginTop: 'auto', fontSize: 19, fontWeight: 500 }}>
        {s.title}<span className="small mute" style={{ display: 'block', fontWeight: 400 }}>{s.artist}</span>
      </a>
      <span className="strip">{s.strip.map((c, i) => <i key={i} style={{ background: colorHex(c) }} />)}</span>
    </div>
  )
}
