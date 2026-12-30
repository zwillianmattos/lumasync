import { GROUP_NAMES } from '@lumasync/core/light.ts'
import { GROUPS, type Group } from '@lumasync/core/types.ts'
import { Slider } from '../../components/Slider.tsx'
import { act } from '../../lib/connection.ts'
import { useStore } from '../../lib/state.ts'

const SHORT_NAMES: Record<Group, string> = { altar: 'Altar', par: 'PAR', publico: 'Público' }

export function GroupFaders() {
  const l = useStore((s) => s.live!)
  return (
    <div className="faders">
      <div className="fader"><b>{l.master}</b><Slider label="Master" value={l.master} onSend={(value) => act('setMaster', { value })} />Master</div>
      {GROUPS.map((g) => (
        <div className="fader" key={g}>
          <b>{l.levels[g]}</b><Slider label={GROUP_NAMES[g]} value={l.levels[g]} onSend={(value) => act('setLevel', { group: g, value })} />{SHORT_NAMES[g]}
        </div>
      ))}
    </div>
  )
}
