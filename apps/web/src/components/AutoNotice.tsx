import { act } from '../lib/connection.ts'
import { useStore } from '../lib/state.ts'

/** Who controls the light. The first row is always present so that controls below do not move. */
export function AutoNotice() {
  const l = useStore((s) => s.live!)
  const channels = Object.keys(l.overrides).length
  const resume = () => act('setAuto', { on: true })
  const text = !l.auto ? 'Manual. Os slides não mudam a luz.'
    : !l.held ? 'A luz segue os slides'
    : l.song ? 'Ajuste manual até a próxima troca de luz' : 'Ajuste manual até a próxima música'
  return <>
    <div className={`auto-notice ${l.auto && !l.held ? '' : 'on'}`}>
      <span aria-live="polite">{text}</span>
      {(!l.auto || l.held) && <button className="btn" onClick={resume}>{l.auto ? 'Voltar agora' : 'Ligar automático'}</button>}
    </div>
    {channels > 0 && (
      <div className="auto-notice on">
        <span>{channels === 1 ? '1 canal preso' : `${channels} canais presos`}</span>
        <button className="btn" onClick={() => act('clearChannels')}>Soltar canais</button>
      </div>
    )}
  </>
}
