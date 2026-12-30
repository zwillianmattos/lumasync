import { DeskPage } from '../features/desk/DeskPage.tsx'
import { EmulatorPage } from '../features/emulator/EmulatorPage.tsx'
import { EventEditPage } from '../features/events/EventEditPage.tsx'
import { EventsPage } from '../features/events/EventsPage.tsx'
import { LivePage } from '../features/live/LivePage.tsx'
import { SceneEditPage } from '../features/scenes/SceneEditPage.tsx'
import { ScenesPage } from '../features/scenes/ScenesPage.tsx'
import { SettingsPage } from '../features/settings/SettingsPage.tsx'
import { NewSongPage } from '../features/songs/NewSongPage.tsx'
import { SongEditPage } from '../features/songs/SongEditPage.tsx'
import { SongsPage } from '../features/songs/SongsPage.tsx'
import { LightFormPage } from '../features/stage/LightFormPage.tsx'
import { StagePage } from '../features/stage/StagePage.tsx'
import { useEmulating } from '../lib/state.ts'
import { MoreMenu } from './Navigation.tsx'

export function Routes({ route: [page, id] }: { route: string[] }) {
  const emulating = useEmulating()
  switch (page) {
    case 'mesa': return <DeskPage />
    case 'eventos': return id ? <EventEditPage key={id} id={id} /> : <EventsPage />
    case 'musicas': return id === 'nova' ? <NewSongPage /> : id ? <SongEditPage key={id} id={id} /> : <SongsPage />
    case 'cenas': return id ? <SceneEditPage key={id} id={id} /> : <ScenesPage />
    case 'palco': return id ? <LightFormPage key={id} id={id} /> : <StagePage />
    case 'emulador': return emulating ? <EmulatorPage /> : <LivePage />
    case 'config': return <SettingsPage />
    case 'mais': return <MoreMenu />
    default: return <LivePage />
  }
}
