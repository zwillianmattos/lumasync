import { pad3 } from '../../lib/format.ts'

interface Props {
  count: number
  firstAddress: number
  channelsPerLight: number
  onChange: (count: number) => void
}

export function CountPicker({ count, firstAddress, channelsPerLight, onChange }: Props) {
  const addressOf = (i: number) => pad3(firstAddress + i * channelsPerLight)
  const sequence = Array.from({ length: Math.min(count, 3) }, (_, i) => addressOf(i)).join(', ') + (count > 3 ? ` … ${addressOf(count - 1)}` : '')
  return (
    <div className="card" style={{ flexDirection: 'row', alignItems: 'center' }}>
      <span style={{ flex: 1 }}>Quantidade<span className="small mute" style={{ display: 'block' }}>Endereços em sequência: {sequence}</span></span>
      <button type="button" className="icon sm" aria-label="Menos" onClick={() => onChange(Math.max(1, count - 1))}>−</button>
      <span style={{ width: 32, textAlign: 'center', fontSize: 20 }}>{count}</span>
      <button type="button" className="icon sm" aria-label="Mais" onClick={() => onChange(Math.min(64, count + 1))}>+</button>
    </div>
  )
}
