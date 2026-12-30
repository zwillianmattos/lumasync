import type { LinkStatus, Settings, Song } from '@lumasync/core/types.ts'
import { cleanColorMap, cleanHolyricsSong, cleanSlideTexts } from '@lumasync/core/validate.ts'

export interface Slide {
  songId: string
  title: string
  /** 1-based. */
  number: number
  total: number
  text: string
  nextText: string
}

interface Presentation {
  id?: string; song_id?: string; type?: string; name?: string
  slide_number?: number; total_slides?: number; slide_type?: string; slides?: unknown
}

interface Handlers {
  onSlide: (s: Slide | null) => void
  onStatus: (s: LinkStatus) => void
  onColors: (colors: string[]) => void
  wantsColors: () => boolean
}

const COLOR_CHECK_MS = 2000

type Conn = Pick<Settings, 'holyricsHost' | 'holyricsToken'>

/** https://github.com/holyrics/API-Server */
async function call<T>(c: Conn, action: string, body: object, timeout = 2000): Promise<T> {
  if (!c.holyricsToken) throw new Error('Falta o token do Holyrics')
  let res: Response
  try {
    res = await fetch(`http://${c.holyricsHost}/api/${action}?token=${encodeURIComponent(c.holyricsToken)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeout),
    })
  } catch {
    // Drops the original error: its URL contains the token.
    throw new Error('Holyrics não respondeu. Confira o endereço e se o API Server está ligado')
  }
  const json = (await res.json().catch(() => null)) as { status?: string; data?: T; error?: unknown } | null
  if (json?.status !== 'ok') {
    const e = json?.error
    const text = typeof e === 'string' ? e : JSON.stringify(e ?? `HTTP ${res.status}`)
    throw new Error(/token|permission|401/i.test(text) ? `Token recusado ou sem permissão para ${action}` : `Holyrics: ${text.slice(0, 200)}`)
  }
  return json.data as T
}

export async function testHolyrics(c: Conn & Pick<Settings, 'noCue'>): Promise<string> {
  await call(c, 'GetCurrentPresentation', {})
  if (c.noCue === 'slide') {
    const background = await call<{ id?: unknown } | null>(c, 'GetCurrentBackground', {})
    if (background) await readColorMap(c, background.id)
  }
  return 'Conectado'
}

const readColorMap = async (c: Conn, source: unknown): Promise<string[]> =>
  cleanColorMap(await call(c, 'GetColorMap', { type: 'background', source }))

export async function fetchSongs(c: Conn): Promise<Pick<Song, 'id' | 'title' | 'artist' | 'blocks'>[]> {
  const list = await call<unknown>(c, 'GetSongs', {}, 60_000)
  if (!Array.isArray(list)) throw new Error('Holyrics: resposta inválida')
  return list.filter((s) => !s?.archived).map(cleanHolyricsSong).filter((s) => s !== null)
}

export class HolyricsClient {
  private stopped = false
  private timer: NodeJS.Timeout | null = null
  private slides: string[] = []
  private slidesKey = ''
  private conn: Conn
  private on: Handlers
  private colorsBusy = false
  private colorsSlide = ''
  private colorsAt = 0
  private colorsSource = ''

  constructor(conn: Conn, on: Handlers) {
    this.conn = { ...conn }
    this.on = on
    void this.loop()
  }

  stop(): void {
    this.stopped = true
    if (this.timer) clearTimeout(this.timer)
  }

  private async loop(): Promise<void> {
    let wait = 150
    try {
      const slide = await this.read()
      if (this.stopped) return
      this.on.onStatus({ ok: true, text: 'Conectado' })
      this.on.onSlide(slide)
      if (slide && this.on.wantsColors()) void this.checkColors(slide)
    } catch (e) {
      if (this.stopped) return
      this.on.onStatus({ ok: false, text: (e as Error).message })
      wait = 1000
    }
    this.timer = setTimeout(() => void this.loop(), wait)
  }

  /** Reads the background on slide change and every COLOR_CHECK_MS, and its colours once per background and song. */
  private async checkColors(s: Slide): Promise<void> {
    const slide = `${s.songId}|${s.number}`
    if (this.colorsBusy || (slide === this.colorsSlide && Date.now() - this.colorsAt < COLOR_CHECK_MS)) return
    this.colorsBusy = true
    this.colorsSlide = slide
    this.colorsAt = Date.now()
    try {
      const background = await call<{ id?: unknown } | null>(this.conn, 'GetCurrentBackground', {})
      const source = `${s.songId}|${background?.id}`
      if (!background || source === this.colorsSource) return
      const colors = await readColorMap(this.conn, background.id)
      if (this.stopped) return
      this.colorsSource = source
      this.on.onColors(colors)
    } catch {
      // Slide sync does not depend on colours. The next check retries.
    } finally {
      this.colorsBusy = false
    }
  }

  private async read(): Promise<Slide | null> {
    const p = await call<Presentation | null>(this.conn, 'GetCurrentPresentation', {})
    if (!p || p.type !== 'song') { this.slidesKey = ''; return null }
    if (!Number.isInteger(p.slide_number) || p.slide_number === undefined) throw new Error('Atualize o Holyrics para a versão 2.21 ou maior')
    const songId = String(p.song_id ?? p.id ?? '')
    const key = `${p.id}|${songId}|${p.total_slides}`
    if (key !== this.slidesKey) {
      const full = await call<Presentation | null>(this.conn, 'GetCurrentPresentation', { include_slides: true })
      this.slides = cleanSlideTexts(full?.slides)
      this.slidesKey = key
    }
    if (p.slide_type && p.slide_type !== 'default') return null
    const n = p.slide_number
    return { songId, title: String(p.name ?? ''), number: n, total: Number(p.total_slides) || this.slides.length, text: this.slides[n - 1] ?? '', nextText: this.slides[n] ?? '' }
  }
}
