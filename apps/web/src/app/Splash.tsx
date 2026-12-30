import { useState } from 'react'
import { Logo } from '../components/Logo.tsx'
import { sendPin } from '../lib/connection.ts'
import { useStore } from '../lib/state.ts'

export function Splash() {
  const phase = useStore((s) => s.phase)
  const pinError = useStore((s) => s.pinError)
  const outputOk = useStore((s) => s.live?.output.ok)
  const [pin, setPin] = useState('')
  const text = phase === 'connecting' ? 'Conectando ao LumaSync' : outputOk ? 'Tudo pronto' : 'Procurando a interface DMX'
  return (
    <main className="splash">
      <div className="glow" /><Logo size={150} />
      <span style={{ fontSize: 34, fontWeight: 500 }}>lumasync</span>
      {phase === 'pin' ? (
        <form style={{ display: 'flex', flexDirection: 'column', gap: 12, width: 260, zIndex: 1 }} onSubmit={(e) => { e.preventDefault(); sendPin(pin); setPin('') }}>
          <label className="field">PIN que aparece no computador, em Configurações
            <input className="in" inputMode="numeric" autoComplete="off" autoFocus maxLength={8} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} style={{ textAlign: 'center', fontSize: 24, letterSpacing: 8 }} /></label>
          {pinError && <span role="alert" className="small" style={{ color: '#ffb347' }}>{pinError}</span>}
          <button className="btn primary" disabled={pin.length < 4}>Entrar</button>
        </form>
      ) : <><div className="bar"><i /></div><span className="mute" role="status">{text}</span></>}
    </main>
  )
}
