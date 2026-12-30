import { Icon } from '../components/Icon.tsx'
import { Logo } from '../components/Logo.tsx'
import { useEmulating } from '../lib/state.ts'

const NAV = [['', 'Ao vivo'], ['mesa', 'Mesa'], ['eventos', 'Eventos'], ['musicas', 'Músicas'], ['cenas', 'Cenas'], ['palco', 'Palco']]
const EMULATOR = ['emulador', 'Emulador']
const TABS = [['', 'Ao vivo'], ['mesa', 'Mesa'], ['eventos', 'Evento'], ['mais', 'Mais']]

export function TopBar({ at }: { at: string }) {
  const emulating = useEmulating()
  return (
    <header className="top">
      <a href="#/" className="brand"><Logo />lumasync</a>
      <nav className="nav" aria-label="Telas">
        {[...NAV, ...(emulating ? [EMULATOR] : [])].map(([p, n]) => <a key={p} href={`#/${p}`} className={at === p ? 'on' : ''} aria-current={at === p ? 'page' : undefined}>{n}</a>)}
      </nav>
      <a href="#/config" aria-label="Configurações" className="icon push"><Icon name="gear" /></a>
    </header>
  )
}

export function BottomTabs({ at }: { at: string }) {
  const main = ['', 'mesa', 'eventos'].includes(at)
  return (
    <nav className="tabs" aria-label="Telas">
      {TABS.map(([p, n]) => <a key={p} href={`#/${p}`} className={at === p || (p === 'mais' && !main) ? 'on' : ''}>{n}</a>)}
    </nav>
  )
}

export function MoreMenu() {
  const emulating = useEmulating()
  return (
    <nav className="panel" aria-label="Mais telas">
      {[...NAV.slice(3), ...(emulating ? [EMULATOR] : []), ['config', 'Configurações']].map(([p, n]) => <a key={p} className="card" href={`#/${p}`}>{n}</a>)}
    </nav>
  )
}
