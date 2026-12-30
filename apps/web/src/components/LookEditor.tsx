import { colorHex, GROUP_NAMES, PALETTE } from '@lumasync/core/light.ts'
import type { Look } from '@lumasync/core/types.ts'
import { COLORFUL, FX_NAMES, GROUPS, OFF } from '@lumasync/core/types.ts'
import { LightIcon } from './LightIcon.tsx'
import { Segmented } from './Segmented.tsx'

export function LookEditor({ look, onChange, colorful, speed }: { look: Look; onChange: (patch: Partial<Look>) => void; colorful?: boolean; speed?: boolean }) {
  const picks = [...PALETTE.map((c, i) => [i, c.name] as const), ...(colorful ? [[COLORFUL, 'Colorido'] as const] : [])]
  return <>
    {GROUPS.map((g) => (
      <div className="group" key={g} role="group" aria-label={GROUP_NAMES[g]}>
        <header><LightIcon type={g} color={colorHex(look[g])} size={32} /><span>{GROUP_NAMES[g]}</span>
          <button type="button" className={`off ${look[g] === OFF ? 'on' : ''}`} aria-pressed={look[g] === OFF} onClick={() => onChange({ [g]: OFF })}>Apagado</button></header>
        <div className="sw">{picks.map(([v, n]) => (
          <button type="button" key={v} aria-label={n} title={n} aria-pressed={look[g] === v} className={v === COLORFUL ? 'rainbow' : ''}
            style={{ background: colorHex(v), borderColor: look[g] === v ? '#fff' : 'transparent', boxShadow: look[g] === v ? `0 0 10px ${colorHex(v)}` : 'none' }} onClick={() => onChange({ [g]: v })} />
        ))}</div>
      </div>
    ))}
    <Segmented label="Efeito" items={FX_NAMES.map((n, i) => [i, n] as const)} value={look.fx} onPick={(fx) => onChange({ fx })} />
    {speed && <label className="group small">Velocidade<input type="range" min="0" max="100" value={look.speed} onChange={(e) => onChange({ speed: Number(e.target.value) })} /></label>}
  </>
}
