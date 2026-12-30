import { Engine } from '@lumasync/core/engine.ts'
import { DEFAULT_LOOK, NEUTRAL_SCENE } from '@lumasync/core/seed.ts'
import type { Live, Look, Scene } from '@lumasync/core/types.ts'
import type { Store } from '../store.ts'

const FADE_MS = 800
const MANUAL_FADE_MS = 150
const IDENTIFY_MS = 4000

const sameLook = (a: Look, b: Look) => a.altar === b.altar && a.par === b.par && a.publico === b.publico && a.fx === b.fx && a.speed === b.speed

export const initialLive = (): Live => ({
  auto: true, held: false, look: DEFAULT_LOOK, sceneId: NEUTRAL_SCENE, blackout: false, master: 85, levels: { altar: 100, par: 100, publico: 100 },
  overrides: {}, testing: false, song: null, block: -1, blockCount: 0, text: '', nextText: '', slideColors: [],
  holyrics: { ok: false, text: 'Conectando' }, output: { ok: false, text: 'Iniciando' },
})

export class LightDesk {
  private engine = new Engine(DEFAULT_LOOK)
  /** Last look chosen by the automatic mode, shown or not. */
  private automatic: { look: Look; sceneId: string | null } = { look: DEFAULT_LOOK, sceneId: NEUTRAL_SCENE }
  private identified: { id: string; until: number } | null = null
  private test: { owner: string; look: Look } | null = null
  private store: Store
  private live: Live

  constructor(store: Store, live: Live) {
    this.store = store
    this.live = live
  }

  render(now: number): Uint8Array {
    if (this.identified && now > this.identified.until) this.identified = null
    const { fixtures, settings } = this.store.db
    const { master, levels, blackout, overrides } = this.live
    return this.engine.render({
      fixtures, master, levels, maxIntensity: settings.maxIntensity, blackout, overrides, identify: this.identified?.id ?? null,
    }, now)
  }

  applyAutomatic(look: Look, sceneId: string | null): void {
    const changed = !sameLook(look, this.automatic.look)
    this.automatic = { look, sceneId }
    if (!this.live.held || changed) this.showAutomatic()
  }

  /** Ends a manual hold. */
  showAutomatic(): void {
    this.live.held = false
    this.show(this.automatic.look, this.automatic.sceneId, this.store.db.settings.fade === 'suave' ? FADE_MS : 0)
  }

  private show(look: Look, sceneId: string | null, fade: number): void {
    if (!sameLook(look, this.live.look)) {
      this.live.look = look
      if (!this.test) this.engine.setLook(look, fade, Date.now())
    }
    this.live.sceneId = sceneId
  }

  applyNeutral(): void {
    this.applyAutomatic(this.store.db.scenes.find((s) => s.id === NEUTRAL_SCENE)?.look ?? DEFAULT_LOOK, NEUTRAL_SCENE)
  }

  applyManual(look: Look, sceneId: string | null): void {
    this.live.held = this.live.auto && !sameLook(look, this.automatic.look)
    this.show(look, sceneId, MANUAL_FADE_MS)
  }

  /** Shows the new look of the active scene. */
  updateScene(scene: Scene): void {
    if (this.live.auto && !this.live.held) this.applyAutomatic(scene.look, scene.id)
    else this.applyManual(scene.look, scene.id)
  }

  identify(id: string): void { this.identified = { id, until: Date.now() + IDENTIFY_MS } }

  startTest(owner: string, look: Look): void { this.setTest({ owner, look }) }

  endTest(owner: string): boolean {
    if (this.test?.owner !== owner) return false
    this.setTest(null)
    return true
  }

  private setTest(test: LightDesk['test']): void {
    this.test = test
    this.live.testing = !!test
    this.engine.setLook(test?.look ?? this.live.look, MANUAL_FADE_MS, Date.now())
  }
}
