import { colorHex } from '@lumasync/core/light.ts'
import type { Cues, Look } from '@lumasync/core/types.ts'

export function ColorStrip({ looks, cues }: { looks: (Look | null)[]; cues: Cues }) {
  return (
    <div className="strip" style={{ height: 8 }}>
      {looks.map((l, i) => <i key={i} style={{ background: colorHex(l?.par ?? -1), opacity: cues[i] ? 1 : 0.45 }} />)}
    </div>
  )
}
