import { useState } from 'react'
import { splitLyrics } from '@lumasync/core/songs.ts'
import { Icon } from '../../components/Icon.tsx'
import { Segmented } from '../../components/Segmented.tsx'
import { call } from '../../lib/connection.ts'
import { go, useUnsavedGuard } from '../../lib/router.ts'
import { toast } from '../../lib/state.ts'

export function NewSongPage() {
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [lyrics, setLyrics] = useState('')
  const [linesPerSlide, setLinesPerSlide] = useState(2)
  const [saving, setSaving] = useState(false)
  useUnsavedGuard(!!(title || artist || lyrics))
  const slides = splitLyrics(lyrics, linesPerSlide)

  const save = async () => {
    setSaving(true)
    try {
      const id = await call('addSong', { title, artist, lyrics, linesPerSlide })
      toast('Música adicionada')
      go(`/musicas/${encodeURIComponent(id)}`)
    } catch (e) {
      toast((e as Error).message, true)
      setSaving(false)
    }
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); void save() }}>
      <div className="head out">
        <a href="#/musicas" aria-label="Voltar" className="icon"><Icon name="back" /></a>
        <h1>Nova música</h1>
        <button className="btn primary push" disabled={saving || !title.trim() || !slides.length}>Salvar</button>
      </div>
      <main className="cols">
        <section className="panel main" style={{ gap: 16 }}>
          <label className="field">Título<input className="in" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label className="field">Artista<input className="in" maxLength={200} value={artist} onChange={(e) => setArtist(e.target.value)} /></label>
          <label className="field">Letra
            <textarea className="in lyrics-in" placeholder="Cole a letra. Uma linha em branco começa um slide novo." value={lyrics} onChange={(e) => setLyrics(e.target.value)} />
          </label>
        </section>
        <aside className="panel side" style={{ gap: 14 }}>
          <div className="field">Linhas por slide
            <Segmented label="Linhas por slide" items={[[1, '1'], [2, '2'], [3, '3'], [4, '4']]} value={linesPerSlide} onPick={setLinesPerSlide} />
          </div>
          <span className="mute small">{slides.length} {slides.length === 1 ? 'slide' : 'slides'}</span>
          <ol className="slides">{slides.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </aside>
      </main>
    </form>
  )
}
