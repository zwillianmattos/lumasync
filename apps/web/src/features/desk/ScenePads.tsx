import { colorHex } from '@lumasync/core/light.ts'
import { COLORFUL, type Look } from '@lumasync/core/types.ts'
import { act } from '../../lib/connection.ts'
import { useStore } from '../../lib/state.ts'

const PADS = 20

const mainColor = (l: Look) => [l.par, l.altar, l.publico].find((v) => v >= 0) ?? -1

export function ScenePads({ page }: { page: number }) {
  const db = useStore((s) => s.db)
  const live = useStore((s) => s.live)
  return (
    <div className="pads">
      {Array.from({ length: PADS }, (_, i) => {
        const slot = page * PADS + i
        const s = db!.scenes.find((x) => x.slot === slot)
        const on = !!s && s.id === live!.sceneId
        const c = s ? mainColor(s.look) : -1
        return (
          <button key={slot} className={`pad ${on ? 'on' : ''}`} disabled={!s} aria-pressed={on} onClick={() => act('triggerScene', { id: s!.id })}>
            <span className="small mute">{String(slot + 1).padStart(2, '0')}<i className="led" /></span>
            <span><i className={c === COLORFUL ? 'rainbow' : ''} style={{ width: 12, height: 12, borderRadius: 4, background: colorHex(c), flexShrink: 0 }} />{s?.name ?? 'Vazio'}</span>
          </button>
        )
      })}
    </div>
  )
}
