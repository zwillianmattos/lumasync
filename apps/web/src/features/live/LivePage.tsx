import { decodeFixture } from '@lumasync/core/light.ts'
import { Stage } from '../../components/Stage.tsx'
import { currentFrame } from '../../lib/connection.ts'
import { upcomingEvents } from '../../lib/events.ts'
import { useEmulating, useStore } from '../../lib/state.ts'
import { EventSongs } from './EventSongs.tsx'
import { LiveControls } from './LiveControls.tsx'
import { SimControls } from './SimControls.tsx'

export function LivePage() {
  const db = useStore((s) => s.db)
  const live = useStore((s) => s.live)
  const emulating = useEmulating()
  const l = live!
  const [event] = upcomingEvents(db!.events)
  const sim = db!.settings.holyricsMode === 'simulado'
  return (
    <main className="cols live">
      <section className="panel main">
        <div className="head">
          <h1>{l.song?.title ?? 'Nenhuma música'}</h1>
          <span className={`status push ${l.holyrics.ok ? '' : 'bad'}`}><i className="dot" />{l.holyrics.text}</span>
          {l.song && <span className="mute">{l.block >= 0 ? `Bloco ${l.block + 1} de ${l.blockCount}` : 'Slide fora do perfil'}</span>}
        </div>
        {event && <EventSongs event={event} />}
        {l.song ? (
          <div className={emulating ? 'on-stage' : undefined}>
            <div className="lyric" aria-live="polite">{l.text || 'Slide sem texto'}</div>
            {l.nextText && <div className="next">Próximo: {l.nextText}</div>}
          </div>
        ) : <span className="mute">{sim ? 'Toque numa música para começar.' : 'Abra uma música no Holyrics.'}</span>}
        {l.song && db!.settings.noCue === 'slide' && (
          <div className="row small mute">Cor do slide
            {l.slideColors.length ? <span className="slide-colors">{l.slideColors.map((c, i) => <i key={i} style={{ background: c }} />)}</span> : <span>não disponível</span>}
          </div>
        )}
        <SimControls />
        {emulating && <Stage live fixtures={db!.fixtures} read={(f) => decodeFixture(currentFrame(), f, f.address)} />}
      </section>
      <LiveControls />
    </main>
  )
}
