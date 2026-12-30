import { Icon } from '../../components/Icon.tsx'
import { act } from '../../lib/connection.ts'

export function SongStar({ id, title, on }: { id: string; title: string; on: boolean }) {
  return (
    <button className="icon sm bare" aria-label={`Favoritar ${title}`} aria-pressed={on} style={{ color: on ? '#ffc65c' : '#8a94a0' }} onClick={() => act('favSong', { id, on: !on })}>
      <Icon name="star" fill={on} />
    </button>
  )
}
