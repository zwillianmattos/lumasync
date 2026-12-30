import { act } from '../lib/connection.ts'
import { useStore } from '../lib/state.ts'
import { useArmed } from '../lib/useArmed.ts'

export function BlackoutButton() {
  const live = useStore((s) => s.live)
  const db = useStore((s) => s.db)
  const [arm, setArm] = useArmed()
  const on = live!.blackout
  return <button className={`black ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => {
    if (!on && db!.settings.confirmBlackout && !arm) { setArm(true); return }
    setArm(false)
    void act('setBlackout', { on: !on })
  }}>{on ? 'Acender de novo' : arm ? 'Toque de novo para apagar' : 'Blackout'}</button>
}
