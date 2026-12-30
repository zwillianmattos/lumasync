import { useEffect, useState } from 'react'
import { Slider } from '../../components/Slider.tsx'
import { act, currentFrame } from '../../lib/connection.ts'
import { pad3 } from '../../lib/format.ts'
import { useStore } from '../../lib/state.ts'

const PER_PAGE = 6

export function ChannelFaders({ first, onFirst }: { first: number; onFirst: (channel: number) => void }) {
  const overrides = useStore((s) => s.live!.overrides)
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 200); return () => clearInterval(t) }, [])
  const channels = Array.from({ length: PER_PAGE }, (_, i) => first + i).filter((c) => c <= 512)
  const manual = Object.keys(overrides).length
  return <>
    <div className="faders">
      {channels.map((c) => {
        const v = overrides[c] ?? currentFrame()[c - 1]
        return (
          <div className="fader" key={c}>
            <b style={c in overrides ? { color: 'var(--accent)' } : undefined}>{v}</b>
            <Slider label={`Canal ${c}`} max={255} value={v} onSend={(value) => act('setChannel', { channel: c, value })} />{pad3(c)}
          </div>
        )
      })}
    </div>
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <button className="icon" aria-label="Canais anteriores" disabled={first === 1} onClick={() => onFirst(Math.max(1, first - PER_PAGE))}>‹</button>
      <span className="mute small">Canais {pad3(channels[0])} a {pad3(channels.at(-1)!)}</span>
      <button className="icon" aria-label="Próximos canais" disabled={first + PER_PAGE > 512} onClick={() => onFirst(first + PER_PAGE)}>›</button>
    </div>
    <button className="btn" disabled={!manual} onClick={() => act('clearChannels')}>Soltar canais{manual ? ` (${manual})` : ''}</button>
  </>
}
