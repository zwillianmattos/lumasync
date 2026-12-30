import { SCENE_SLOTS } from '@lumasync/core/types.ts'
import { go } from '../../lib/router.ts'
import { useStore } from '../../lib/state.ts'
import { lookDots } from './lookDots.ts'

export function ScenesPage() {
  const db = useStore((s) => s.db)
  return (
    <main className="panel" style={{ flex: 1 }}>
      <div className="head"><h1>Cenas</h1><button className="btn primary push" disabled={db!.scenes.length >= SCENE_SLOTS} onClick={() => go('/cenas/nova')}>Nova cena</button></div>
      <div className="grid">
        {db!.scenes.map((s) => (
          <a key={s.id} href={`#/cenas/${encodeURIComponent(s.id)}`} className="card" style={{ minHeight: 130 }}>
            <span className="row" style={{ gap: 6 }}>
              {lookDots(s.look).map((c, i) => <i key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: c }} />)}
              <span className="small mute push">Botão {s.slot + 1}</span>
            </span>
            <span style={{ marginTop: 'auto', fontSize: 18, fontWeight: 500 }}>{s.name}</span>
          </a>
        ))}
      </div>
    </main>
  )
}
