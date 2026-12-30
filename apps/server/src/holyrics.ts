import type { LinkStatus, Settings, Song } from '@lumasync/core/types.ts'
import { cleanHolyricsSong, cleanSlideTexts } from '@lumasync/core/validate.ts'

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

export async function testHolyrics(c: Conn): Promise<string> {
  await call(c, 'GetCurrentPresentation', {})
  return 'Conectado'
}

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
  private onSlide: (s: Slide | null) => void
  private onStatus: (s: LinkStatus) => void

  constructor(conn: Conn, onSlide: (s: Slide | null) => void, onStatus: (s: LinkStatus) => void) {
    this.conn = { ...conn }
    this.onSlide = onSlide
    this.onStatus = onStatus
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
      this.onStatus({ ok: true, text: 'Conectado' })
      this.onSlide(slide)
    } catch (e) {
      if (this.stopped) return
      this.onStatus({ ok: false, text: (e as Error).message })
      wait = 1000
    }
    this.timer = setTimeout(() => void this.loop(), wait)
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
