import { simulatedColors } from '@lumasync/core/slide-color.ts'
import type { Live } from '@lumasync/core/types.ts'
import { int } from '@lumasync/core/validate.ts'
import type { Slide } from '../holyrics.ts'
import type { Store } from '../store.ts'

export class Simulator {
  private position: { songId: string; index: number } | null = null
  private store: Store
  private live: Live
  private onSlide: (s: Slide) => void
  private onColors: (colors: string[]) => void

  constructor(store: Store, live: Live, onSlide: (s: Slide) => void, onColors: (colors: string[]) => void) {
    this.store = store
    this.live = live
    this.onSlide = onSlide
    this.onColors = onColors
  }

  reset(): void { this.position = null }

  open(songId: unknown): void {
    this.assertOn()
    this.position = { songId: this.store.song(songId).id, index: 0 }
    this.show()
  }

  step(by: unknown): void {
    this.assertOn()
    const { songs } = this.store.db
    if (!songs.some((s) => s.id === this.position?.songId) && songs.length) {
      this.position = { songId: (songs.find((s) => s.id === this.live.song?.id) ?? songs[0]).id, index: -1 }
    }
    const song = this.store.song(this.position?.songId)
    this.position!.index = Math.max(0, Math.min(song.blocks.length - 1, this.position!.index + int(by, -1, 1, 'Passo')))
    this.show()
  }

  private assertOn(): void {
    if (this.store.db.settings.holyricsMode !== 'simulado') throw new Error('Quem passa os slides agora é o Holyrics')
  }

  private show(): void {
    const { songId, index } = this.position!
    const { id, title, blocks } = this.store.song(songId)
    this.onColors(simulatedColors(blocks, index))
    this.onSlide({ songId: id, title, number: index + 1, total: blocks.length, text: blocks[index] ?? '', nextText: blocks[index + 1] ?? '' })
  }
}
