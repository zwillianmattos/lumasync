export function OutputPicker({ value, onPick }: { value: number | null; onPick: (output: number | null) => void }) {
  return (
    <div className="field">Saída do splitter
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 }}>
        {[1, 2, 3, 4, null].map((o) => (
          <button type="button" key={String(o)} className={`btn ${value === o ? 'primary' : ''}`} aria-pressed={value === o} onClick={() => onPick(o)}>{o ?? 'Não sei'}</button>
        ))}
      </div>
    </div>
  )
}
