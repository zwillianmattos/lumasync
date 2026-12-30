import { randomUUID } from 'node:crypto'
import { generateCues, norm, remapCues } from '@lumasync/core/songs.ts'
import type { Song } from '@lumasync/core/types.ts'
import { cleanCues, cleanNewSong } from '@lumasync/core/validate.ts'
import { fetchSongs } from '../holyrics.ts'
import type { Context, DataHandlers } from './types.ts'

const byTitle = (songs: Song[]) => songs.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))

function mergeSongs(songs: Song[], incoming: Pick<Song, 'id' | 'title' | 'artist' | 'blocks'>[]): Song[] {
  const known = new Map(songs.map((s) => [s.id, s]))
  for (const n of incoming) {
    const old = known.get(n.id)
    if (!old) { known.set(n.id, { ...n, cues: {}, tag: 'Sem perfil', favorite: false, changed: false }); continue }
    if (old.blocks.map(norm).join('\0') !== n.blocks.map(norm).join('\0')) {
      old.cues = remapCues(old.blocks, n.blocks, old.cues)
      old.changed = Object.keys(old.cues).length > 0
    }
    Object.assign(old, n)
  }
  return byTitle([...known.values()])
}

type Names = 'getSong' | 'addSong' | 'deleteSong' | 'saveSong' | 'favSong' | 'generateAll' | 'syncSongs'

export function songCommands({ store, live, lyrics }: Context): Pick<DataHandlers, Names> {
  return {
    getSong: (a) => store.song(a.id),
    saveSong: (a) => {
      const s = store.song(a.id)
      s.cues = cleanCues(a.cues, s.blocks.length)
      s.tag = Object.keys(s.cues).length ? 'Personalizada' : 'Sem perfil'
      s.changed = false
      if (live.song?.id === s.id) lyrics.follow()
    },
    addSong: (a) => {
      const id = `manual-${randomUUID()}`
      const song = cleanNewSong(a)
      store.db.songs = byTitle([...store.db.songs, { ...song, id, cues: generateCues(id, song.blocks), tag: 'Automática', favorite: false, changed: false }])
      return id
    },
    deleteSong: (a) => {
      const { id } = store.song(a.id)
      store.db.songs = store.db.songs.filter((s) => s.id !== id)
      store.db.events = store.db.events.map((e) => ({ ...e, songIds: e.songIds.filter((x) => x !== id) }))
    },
    favSong: (a) => { store.song(a.id).favorite = a.on === true },
    generateAll: () => {
      const list = store.db.songs.filter((s) => s.tag === 'Sem perfil' && s.blocks.length)
      for (const s of list) { s.cues = generateCues(s.id, s.blocks); s.tag = 'Automática' }
      lyrics.follow()
      return list.length
    },
    syncSongs: async () => {
      if (store.db.settings.holyricsMode === 'simulado') throw new Error('Ligue o Holyrics em Configurações para buscar as músicas')
      const incoming = await fetchSongs(store.db.settings)
      store.db.songs = mergeSongs(store.db.songs, incoming)
      return incoming.length
    },
  }
}
