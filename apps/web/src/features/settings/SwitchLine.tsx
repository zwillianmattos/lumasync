import { Switch } from '../../components/Switch.tsx'

export function SwitchLine({ title, sub, on, onChange }: { title: string; sub: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="line">
      <span>{title}<span className="small mute">{sub}</span></span>
      <Switch label={title} on={on} onChange={onChange} />
    </div>
  )
}
