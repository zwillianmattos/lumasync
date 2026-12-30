export const Segmented = <T extends string | number>({ items, value, onPick, label }: { items: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void; label: string }) => (
  <div className="seg" role="group" aria-label={label}>
    {items.map(([v, n]) => <button key={v} type="button" className={v === value ? 'on' : ''} aria-pressed={v === value} onClick={() => onPick(v)}>{n}</button>)}
  </div>
)
