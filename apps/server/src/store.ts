import { randomInt } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Db, Fixture, Song } from '@lumasync/core/types.ts'
import { seedDb } from '@lumasync/core/seed.ts'
import { cleanDb } from '@lumasync/core/validate.ts'

export const newPin = () => String(randomInt(0, 10000)).padStart(4, '0')

const SAVE_DELAY_MS = 250
const RETRY_DELAY_MS = 5000

/** Atomic writes: temporary file, then rename. */
export class Store {
  db: Db
  private file: string
  private timer: NodeJS.Timeout | null = null

  constructor(dir: string) {
    mkdirSync(dir, { recursive: true })
    this.file = join(dir, 'lumasync.json')
    this.db = this.load() ?? seedDb(newPin())
    this.tryFlush()
  }

  private load(): Db | null {
    for (const file of [this.file, `${this.file}.bak`]) {
      if (!existsSync(file)) continue
      try {
        return cleanDb(JSON.parse(readFileSync(file, 'utf8')))
      } catch (e) {
        const kept = `${file}.com-erro-${Date.now()}`
        copyFileSync(file, kept)
        console.error(`Dados ilegíveis em ${file}. Cópia guardada em ${kept}.`, e)
      }
    }
    return null
  }

  song(id: unknown): Song {
    const s = this.db.songs.find((x) => x.id === id)
    if (!s) throw new Error('Música não encontrada')
    return s
  }

  fixture(id: unknown): Fixture {
    const f = this.db.fixtures.find((x) => x.id === id)
    if (!f) throw new Error('Luz não encontrada')
    return f
  }

  save(): void {
    this.schedule(SAVE_DELAY_MS)
  }

  private schedule(delay: number): void {
    this.timer ??= setTimeout(() => this.tryFlush(), delay)
  }

  private tryFlush(): void {
    try { this.flush() } catch (e) {
      console.error('Falha ao salvar os dados', e)
      this.schedule(RETRY_DELAY_MS)
    }
  }

  flush(): void {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
    const tmp = `${this.file}.tmp`
    writeFileSync(tmp, JSON.stringify(this.db))
    if (existsSync(this.file)) copyFileSync(this.file, `${this.file}.bak`)
    renameSync(tmp, this.file)
  }
}
