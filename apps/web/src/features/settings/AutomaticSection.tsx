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
      <label className="field">Quando você não escolheu a luz
        <select className="in" value={s.noCue} onChange={(e) => saveSettings({ noCue: e.target.value as Settings['noCue'] })}>
          <option value="manter">Manter a cena anterior</option>
          <option value="gerar">Gerar automaticamente</option>
          <option value="slide">Seguir a cor do slide</option>
          <option value="frente">Frente do palco</option>
        </select>
      </label>
      {s.noCue === 'slide' && <span className="small mute">A luz usa as cores do fundo do slide. Perfil personalizado tem prioridade. Fundo sem cor usa o perfil automático ou mantém a luz.</span>}
      <div className="field">Intensidade máxima: {s.maxIntensity}%
        <Slider label="Intensidade máxima" interval={500} value={s.maxIntensity} onSend={(maxIntensity) => saveSettings({ maxIntensity })} />
      </div>
    </section>
  )
}
