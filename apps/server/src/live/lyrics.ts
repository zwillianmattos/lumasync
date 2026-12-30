import { lookFromColors } from '@lumasync/core/slide-color.ts'
import { effectiveLooks, findBlock, generateCues } from '@lumasync/core/songs.ts'
import type { LinkStatus, Live } from '@lumasync/core/types.ts'
import { HolyricsClient, type Slide } from '../holyrics.ts'
import type { Store } from '../store.ts'
import type { LightDesk } from './desk.ts'
import { Simulator } from './simulator.ts'

const LOST_MS = 5000

export class LyricsFollower {
  readonly simulator: Simulator
  private holyrics: HolyricsClient | null = null
  private lostSince = 0
  private neutral = false
  private store: Store
  private live: Live
  private desk: LightDesk
  private changed: () => void

  constructor(store: Store, live: Live, desk: LightDesk, changed: () => void) {
    this.store = store
    this.live = live
    this.desk = desk
    this.changed = changed
    this.simulator = new Simulator(store, live, (s) => this.onSlide(s), (c) => this.onColors(c))
  }

  connect(): void {
    this.stop()
    this.lostSince = 0
    this.simulator.reset()
    this.live.slideColors = []
    const { settings } = this.store.db
    if (settings.holyricsMode === 'simulado') {
      this.live.holyrics = { ok: true, text: 'Simulador ligado' }
      if (this.neutral) { this.neutral = false; this.follow() }
      return
    }
    this.live.holyrics = { ok: false, text: 'Conectando' }
    this.holyrics = new HolyricsClient(settings, {
      onSlide: (s) => this.onSlide(s), onStatus: (s) => this.onStatus(s), onColors: (c) => this.onColors(c),
      wantsColors: () => this.store.db.settings.noCue === 'slide',
    })
  }

  stop(): void {
    this.holyrics?.stop()
    this.holyrics = null
  }

  checkLost(now: number): void {
    if (!this.lostSince || this.neutral || now - this.lostSince <= LOST_MS) return
    if (!this.live.auto || this.live.held || !this.store.db.settings.neutralOnLost) return
    this.neutral = true
    this.desk.applyNeutral()
    this.changed()
  }

  resume(): void {
    this.neutral = false
    this.live.held = false
    this.follow()
    this.desk.showAutomatic()
  }

  follow(): void {
    const l = this.live
    if (!l.auto || !l.song) return
    const { songs, settings } = this.store.db
    const song = songs.find((s) => s.id === l.song!.id)
    const slideLook = settings.noCue === 'slide' ? lookFromColors(l.slideColors) : null
    if (slideLook && song?.tag !== 'Personalizada') return this.desk.applyAutomatic(slideLook, null)
    if (song && l.block >= 0) {
      const look = effectiveLooks(song.blocks.length, song.cues)[l.block]
      if (look) return this.desk.applyAutomatic(look, null)
      if (settings.noCue === 'gerar') {
        const made = effectiveLooks(song.blocks.length, generateCues(song.id, song.blocks))[l.block]
        if (made) return this.desk.applyAutomatic(made, null)
      }
    }
    if (slideLook) return this.desk.applyAutomatic(slideLook, null)
    if (settings.noCue === 'frente') this.desk.applyNeutral()
  }

  private onStatus(s: LinkStatus): void {
    if (s.ok) {
      const back = this.neutral
      this.lostSince = 0
      this.neutral = false
      if (back) this.follow()
    } else this.lostSince ||= Date.now()
    if (s.ok !== this.live.holyrics.ok || s.text !== this.live.holyrics.text) { this.live.holyrics = s; this.changed() }
  }

  private onColors(colors: string[]): void {
    if (colors.join() === this.live.slideColors.join()) return
    this.live.slideColors = colors
    if (this.store.db.settings.noCue === 'slide') this.follow()
    this.changed()
  }

  private onSlide(s: Slide | null): void {
    if (!s) return
    const song = this.store.db.songs.find((x) => x.id === s.songId)
    const block = song ? findBlock(song.blocks, s.number, s.text) : s.number - 1
    const l = this.live
    if (l.song?.id === s.songId && l.block === block && l.text === s.text && l.blockCount === s.total) return
    const newSong = l.song?.id !== s.songId
    l.song = { id: s.songId, title: song?.title || s.title }
    l.block = block
    l.blockCount = s.total
    l.text = s.text
    l.nextText = s.nextText
    if (newSong && l.held) this.resume()
    else this.follow()
    this.changed()
  }
}
