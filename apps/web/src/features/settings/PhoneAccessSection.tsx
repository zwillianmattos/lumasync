import { act } from '../../lib/connection.ts'
import { useStore } from '../../lib/state.ts'
import { QrCode } from './QrCode.tsx'
import { saveSettings } from './saveSettings.ts'
import { SwitchLine } from './SwitchLine.tsx'

export function PhoneAccessSection() {
  const db = useStore((s) => s.db)
  const info = useStore((s) => s.info)
  const s = db!.settings
  const { urls, local } = info!
  return (
    <section className="panel" style={{ gap: 16 }}>
      <h2>Acesso pelo celular</h2>
      {urls[0] ? (
        <div className="row" style={{ gap: 20 }}>
          <QrCode text={urls[0]} />
          <div style={{ flex: 1, minWidth: 200, display: 'grid', gap: 8 }}>
            <span>Aponte a câmera para abrir no celular</span>
            {urls.map((u, i) => <span key={u} style={{ fontSize: i ? 14 : 20, color: i ? 'var(--mute)' : 'var(--accent)' }}>{u.replace('http://', '')}</span>)}
            <span className="small mute">O celular precisa estar na mesma rede Wi-Fi.</span>
          </div>
        </div>
      ) : <span className="mute">Este computador não está em nenhuma rede.</span>}
      {local && <SwitchLine title="Pedir PIN no celular" sub="Evita que qualquer pessoa na rede mexa nas luzes" on={s.pinEnabled} onChange={(pinEnabled) => saveSettings({ pinEnabled })} />}
      {s.pinEnabled && (local ? (
        <div className="row">
          <span className="mute">PIN</span>
          <b style={{ fontSize: 24, letterSpacing: 4, fontWeight: 500 }}>{s.pin}</b>
          <button className="btn push" onClick={() => act('newPin', {}, 'PIN trocado')}>Trocar PIN</button>
        </div>
      ) : <span className="small mute">O PIN aparece e muda só no computador.</span>)}
    </section>
  )
}
