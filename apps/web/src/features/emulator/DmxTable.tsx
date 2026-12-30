import { useEffect, useState } from 'react'
import { currentFrame } from '../../lib/connection.ts'

export function DmxTable({ usedChannels }: { usedChannels: Set<number> }) {
  const [frame, setFrame] = useState(currentFrame())
  useEffect(() => { const t = setInterval(() => setFrame(currentFrame()), 200); return () => clearInterval(t) }, [])
  const last = Math.max(24, ...usedChannels)
  return (
    <div>
      <h2 style={{ marginBottom: 12 }}>Canais 1 a {last}</h2>
      <div className="dmx">
        {Array.from({ length: last }, (_, n) => (
          <span key={n} style={{ opacity: usedChannels.has(n + 1) ? 1 : 0.4, background: frame[n] ? `rgba(200,255,30,${0.08 + (frame[n] / 255) * 0.3})` : undefined }}>{n + 1}<b>{frame[n]}</b></span>
        ))}
      </div>
    </div>
  )
}
