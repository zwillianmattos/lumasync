import type { Settings } from '@lumasync/core/types.ts'
import { Segmented } from '../../components/Segmented.tsx'
import { Slider } from '../../components/Slider.tsx'
import { useStore } from '../../lib/state.ts'
import { saveSettings } from './saveSettings.ts'

export function AutomaticSection() {
  const s = useStore((s) => s.db!.settings)
  return (
    <section className="panel" style={{ gap: 16 }}>
      <h2>Automático</h2>
      <div className="field">Transição padrão
        <Segmented label="Transição padrão" items={[['corte', 'Corte'], ['suave', 'Suave']]} value={s.fade} onPick={(fade) => saveSettings({ fade })} />
      </div>
      <label className="field">Parte da música sem cena definida
        <select className="in" value={s.noCue} onChange={(e) => saveSettings({ noCue: e.target.value as Settings['noCue'] })}>
          <option value="manter">Manter a cena anterior</option>
          <option value="gerar">Gerar automaticamente</option>
          <option value="frente">Frente do palco</option>
        </select>
      </label>
      <div className="field">Intensidade máxima: {s.maxIntensity}%
        <Slider label="Intensidade máxima" interval={500} value={s.maxIntensity} onSend={(maxIntensity) => saveSettings({ maxIntensity })} />
      </div>
    </section>
  )
}
