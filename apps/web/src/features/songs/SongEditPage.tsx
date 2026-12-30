import { act } from '../../lib/connection.ts'
import { go } from '../../lib/router.ts'
import { useStore } from '../../lib/state.ts'
import { SongEditor } from './SongEditor.tsx'
import { useSongProfile } from './useSongProfile.ts'

export function SongEditPage({ id }: { id: string }) {
  const db = useStore((s) => s.db)
  const { song, cues, dirty, error, change, save, copyFrom } = useSongProfile(id)
  if (!song) return <main className="panel"><span className="mute">{error || 'Abrindo'}</span></main>
  const copySources = db!.songs.filter((s) => s.id !== id && s.tag !== 'Sem perfil')
  const remove = async () => { if (await act('deleteSong', { id }, 'Música apagada')) go('/musicas') }
  return <SongEditor song={song} cues={cues} dirty={dirty} copySources={copySources} onChange={change} onCopy={copyFrom} onSave={save} onDelete={remove} />
}
