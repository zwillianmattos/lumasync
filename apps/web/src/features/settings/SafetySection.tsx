import { useStore } from '../../lib/state.ts'
import { saveSettings } from './saveSettings.ts'
import { SwitchLine } from './SwitchLine.tsx'

export function SafetySection() {
  const s = useStore((s) => s.db!.settings)
  return (
    <section className="panel" style={{ gap: 8 }}>
      <h2>Segurança</h2>
      <SwitchLine title="Cena neutra se perder conexão" sub="Volta para Frente do palco se o Holyrics sumir por 5 segundos" on={s.neutralOnLost} onChange={(neutralOnLost) => saveSettings({ neutralOnLost })} />
      <SwitchLine title="Confirmar blackout" sub="Pede um segundo toque antes de apagar tudo" on={s.confirmBlackout} onChange={(confirmBlackout) => saveSettings({ confirmBlackout })} />
    </section>
  )
}
