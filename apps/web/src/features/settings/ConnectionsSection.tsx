import { useEffect, useState } from 'react'
import type { LinkStatus } from '@lumasync/core/types.ts'
import { Segmented } from '../../components/Segmented.tsx'
import { act, call } from '../../lib/connection.ts'
import { toast, useStore } from '../../lib/state.ts'
import { saveSettings } from './saveSettings.ts'

function LinkRow({ name, status }: { name: string; status: LinkStatus }) {
  return (
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <span className="mute">{name}</span>
      <span className={`status ${status.ok ? '' : 'bad'}`}><i className="dot" />{status.text}</span>
    </div>
  )
}

export function ConnectionsSection() {
  const db = useStore((s) => s.db)
  const live = useStore((s) => s.live)
  const info = useStore((s) => s.info)
  const s = db!.settings
  const [host, setHost] = useState(s.holyricsHost)
  const [token, setToken] = useState('')
  const [viewUrl, setViewUrl] = useState(s.holyricsViewUrl)
  const [artnetHost, setArtnetHost] = useState(s.artnetHost)
  useEffect(() => setHost(s.holyricsHost), [s.holyricsHost])
  useEffect(() => setViewUrl(s.holyricsViewUrl), [s.holyricsViewUrl])
  useEffect(() => setArtnetHost(s.artnetHost), [s.artnetHost])

  const saveHolyrics = async () => {
    if (!(await saveSettings({ holyricsHost: host, holyricsViewUrl: viewUrl, ...(token ? { holyricsToken: token } : {}) }))) return
    setToken('')
    try { toast(await call('testHolyrics')) } catch (e) { toast((e as Error).message, true) }
  }
  const testLights = async () => {
    for (const f of db!.fixtures) {
      if (!(await act('identify', { id: f.id }))) return
      await new Promise((r) => setTimeout(r, 700))
    }
  }
  return (
    <section className="panel" style={{ gap: 16 }}>
      <h2>Conexões</h2>
      <LinkRow name="Programa de letras" status={live!.holyrics} />
      <Segmented label="Programa de letras" items={[['simulado', 'Simulador'], ['real', 'Holyrics']]} value={s.holyricsMode} onPick={(holyricsMode) => saveSettings({ holyricsMode })} />
      {s.holyricsMode === 'real' && (
        <form style={{ display: 'grid', gap: 12 }} onSubmit={(e) => { e.preventDefault(); void saveHolyrics() }}>
          <label className="field">Endereço do Holyrics<input className="in" value={host} onChange={(e) => setHost(e.target.value)} /></label>
          <label className="field">Token do API Server
            <input className="in" type="password" autoComplete="off" placeholder={info!.hasToken ? 'Token salvo. Digite para trocar' : 'Cole o token'} value={token} onChange={(e) => setToken(e.target.value)} />
          </label>
          <span className="small mute">No Holyrics, ligue o API Server e crie um token com permissão para GetCurrentPresentation, GetSongs, GetCurrentBackground e GetColorMap.</span>
          <label className="field">Link dos slides para o telão (opcional)
            <input className="in" inputMode="url" autoComplete="off" placeholder="http://192.168.0.10:porta/..." value={viewUrl} onChange={(e) => setViewUrl(e.target.value)} />
          </label>
          <span className="small mute">No Holyrics, abra Ferramentas, Plugin Holyrics, inicie o servidor e copie o link que mostra os slides. Sem link, o telão mostra só a letra.</span>
          <button className="btn">Salvar e testar</button>
        </form>
      )}
      <LinkRow name="Saída DMX" status={live!.output} />
      <Segmented label="Saída DMX" items={[['emulador', 'Emulador'], ['artnet', 'Art-Net']]} value={s.output} onPick={(output) => saveSettings({ output })} />
      {s.output === 'artnet' && (
        <form className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-end' }} onSubmit={(e) => { e.preventDefault(); void saveSettings({ artnetHost }, 'Endereço salvo') }}>
          <label className="field" style={{ flex: 1 }}>IP da interface Art-Net<input className="in" value={artnetHost} onChange={(e) => setArtnetHost(e.target.value)} /></label>
          <button className="btn">Salvar</button>
        </form>
      )}
      <button className="btn" onClick={testLights}>Testar luz por luz</button>
    </section>
  )
}
