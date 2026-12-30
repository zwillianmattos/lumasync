import { useStore } from '../lib/state.ts'

const BOX = { x: 320, y: 372, width: 360, height: 176 }
const PADDING = 14
const MIN_FONT = 9
const MAX_FONT = 18
const LINE_HEIGHT = 1.25
/** Average glyph width, in em. */
const GLYPH = 0.6

/** Largest font size that fits the text in the screen. */
function fitFont(text: string): number {
  const lines = text.split('\n')
  for (let size = MAX_FONT; size > MIN_FONT; size--) {
    const perLine = Math.floor((BOX.width - 2 * PADDING) / (size * GLYPH))
    const rows = lines.reduce((n, l) => n + Math.max(1, Math.ceil(l.length / perLine)), 0)
    if (rows * size * LINE_HEIGHT <= BOX.height - 2 * PADDING) return size
  }
  return MIN_FONT
}

/** Viewport width of the embedded page, scaled down to the screen. */
const PAGE_WIDTH = 1280
const PAGE_SCALE = BOX.width / PAGE_WIDTH

/** Projection screen with the Holyrics slide page or the current slide text. */
export function StageScreen() {
  const text = useStore((s) => s.live?.text ?? '')
  const colors = useStore((s) => s.live?.slideColors)
  const followsSlide = useStore((s) => s.db?.settings.noCue === 'slide')
  const viewUrl = useStore((s) => (s.db?.settings.holyricsMode === 'real' && s.live?.holyrics.ok ? s.db.settings.holyricsViewUrl : ''))
  if (viewUrl) {
    return (
      <foreignObject {...BOX} pointerEvents="none">
        <iframe className="stage-page" title="Slide do Holyrics" src={viewUrl} tabIndex={-1} sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer"
          style={{ width: PAGE_WIDTH, height: BOX.height / PAGE_SCALE, transform: `scale(${PAGE_SCALE})` }} />
      </foreignObject>
    )
  }
  if (!text) return <text x="500" y="465" textAnchor="middle" fontSize="14" fill="#8a94a0">Telão</text>
  const background = followsSlide && colors?.length
    ? `linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.35)),linear-gradient(90deg,${[...colors, colors[0]].slice(0, Math.max(2, colors.length)).join()})`
    : '#05070a'
  return (
    <foreignObject {...BOX} pointerEvents="none">
      <div className="stage-screen" style={{ padding: PADDING, fontSize: fitFont(text), lineHeight: LINE_HEIGHT, background }}>{text}</div>
    </foreignObject>
  )
}
