import { useEffect, useState } from 'react'
import { SvgDefs } from '../components/SvgDefs.tsx'
import { useRoute } from '../lib/router.ts'
import { useStore } from '../lib/state.ts'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { BottomTabs, TopBar } from './Navigation.tsx'
import { Routes } from './routes.tsx'
import { Splash } from './Splash.tsx'

export function App() {
  const phase = useStore((s) => s.phase)
  const online = useStore((s) => s.online)
  const toast = useStore((s) => s.toast)
  const outputError = useStore((s) => (s.live && !s.live.output.ok ? s.live.output.text : null))
  const route = useRoute()
  const path = route.join('/')
  const [intro, setIntro] = useState(true)
  useEffect(() => { const t = setTimeout(() => setIntro(false), 1500); return () => clearTimeout(t) }, [])
  useEffect(() => { scrollTo(0, 0) }, [path])
  return <>
    <SvgDefs />
    {phase !== 'ready' || intro ? <Splash /> : (
      <div className="page">
        <TopBar at={route[0]} />
        {!online && <div className="banner" role="alert">Sem conexão com o LumaSync. Tentando de novo.</div>}
        {online && outputError && <div className="banner" role="alert">{outputError}</div>}
        <ErrorBoundary key={path}><Routes route={route} /></ErrorBoundary>
        <BottomTabs at={route[0]} />
      </div>
    )}
    {toast && <div role="status" className={`toast ${toast.bad ? 'bad' : ''}`}>{toast.text}</div>}
  </>
}
