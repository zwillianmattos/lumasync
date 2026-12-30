import { summarize } from '@lumasync/core/songs.ts'
import type { ClientDb, Live } from '@lumasync/core/types.ts'
import { createCommands } from './commands/index.ts'
import { initialLive, LightDesk } from './live/desk.ts'
import { LyricsFollower } from './live/lyrics.ts'
import { OutputManager } from './output/manager.ts'
import type { Store } from './store.ts'

const TICK_MS = 25

interface Emit { db: () => void; live: () => void; frame: (f: Uint8Array) => void }

export class Controller {
  readonly live: Live = initialLive()
  readonly run: ReturnType<typeof createCommands>
  private desk: LightDesk
  private lyrics: LyricsFollower
  private output: OutputManager
  private loop: NodeJS.Timeout
  private store: Store
  private emit: Emit

  constructor(store: Store, workerPath: string, emit: Emit) {
    this.store = store
    this.emit = emit
    this.desk = new LightDesk(store, this.live)
    this.lyrics = new LyricsFollower(store, this.live, this.desk, emit.live)
    this.output = new OutputManager(workerPath, store.db.settings, (s) => { this.live.output = s; emit.live() }, emit.frame)
    this.run = createCommands({ store, live: this.live, desk: this.desk, lyrics: this.lyrics, output: this.output }, emit)
    this.lyrics.connect()
    this.loop = setInterval(() => this.tick(), TICK_MS)
  }

  close(): void {
    clearInterval(this.loop)
    this.lyrics.stop()
    this.output.close()
    this.store.flush()
  }

  clientDb(local: boolean): ClientDb {
    const { db } = this.store
    return { ...db, songs: db.songs.map(summarize), settings: { ...db.settings, holyricsToken: '', pin: local ? db.settings.pin : '' } }
  }

  callerLeft(id: string): void {
    if (this.desk.endTest(id)) this.emit.live()
  }

  private tick(): void {
    const now = Date.now()
    this.lyrics.checkLost(now)
    this.output.send(this.desk.render(now))
  }
}
