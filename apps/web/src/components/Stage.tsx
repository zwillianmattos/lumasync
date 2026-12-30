import { useEffect, useRef, useState, type RefObject } from 'react'
import { TYPE_NAMES, type LightState } from '@lumasync/core/light.ts'
import type { Fixture, FixtureType } from '@lumasync/core/types.ts'
import { LightShape } from './LightShape.tsx'
import { StageScreen } from './StageScreen.tsx'

const GLOW: Record<FixtureType, number> = { altar: 95, par: 55, publico: 110, outra: 60 }
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

interface StageProps {
  fixtures: Fixture[]
  /** Called at about 20 Hz. */
  read: (f: Fixture, t: number) => LightState
  /** Shows the current slide on the screen. */
  live?: boolean
  selected?: string
  onSelect?: (id: string) => void
  onMove?: (id: string, x: number, y: number) => Promise<unknown>
}

/** Paints directly on the SVG, bypassing React renders. */
function useStagePaint(svg: RefObject<SVGSVGElement | null>, fixtures: Fixture[], read: StageProps['read']) {
  const latest = useRef(read)
  latest.current = read
  useEffect(() => {
    let raf = 0
    let last = -Infinity
    const every = reduced() ? 500 : 45
    const nodes = new Map([...svg.current!.querySelectorAll<SVGGElement>('[data-light]')].map((g) => [g.dataset.light!, g]))
    const paint = (t: number) => {
      raf = requestAnimationFrame(paint)
      if (t - last < every) return
      last = t
      for (const f of fixtures) {
        const g = nodes.get(f.id)
        if (!g) continue
        const s = latest.current(f, Date.now())
        const c = `rgb(${s.r | 0},${s.g | 0},${s.b | 0})`
        const lamp = g.querySelector<SVGElement>('.lamp')!
        const halo = g.querySelector<SVGElement>('.halo')!
        lamp.setAttribute('fill', s.i > 0.01 ? c : '#2a3038')
        lamp.setAttribute('fill-opacity', String(s.i > 0.01 ? 0.25 + 0.75 * s.i : 1))
        halo.setAttribute('fill', c)
        halo.setAttribute('fill-opacity', String(0.34 * s.i))
      }
    }
    raf = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(raf)
  }, [fixtures])
}

export function Stage({ fixtures, read, live, selected, onSelect, onMove }: StageProps) {
  const svg = useRef<SVGSVGElement>(null)
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; moved: boolean } | null>(null)
  const [unsaved, setUnsaved] = useState<Record<string, { x: number; y: number }>>({})
  useStagePaint(svg, fixtures, read)

  const move = async (id: string, x: number, y: number) => {
    const target = { x, y }
    setUnsaved((all) => ({ ...all, [id]: target }))
    await onMove?.(id, x, y)
    setUnsaved((all) => {
      if (all[id] !== target) return all
      const { [id]: _, ...rest } = all
      return rest
    })
  }

  const point = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect()
    return { x: Math.max(20, Math.min(980, ((e.clientX - r.left) / r.width) * 1000)), y: Math.max(20, Math.min(580, ((e.clientY - r.top) / r.height) * 600)) }
  }
  return (
    <div className="stage">
      <svg ref={svg} viewBox="0 0 1000 600" role={onSelect ? 'group' : 'img'} aria-label="Mapa do palco">
        <filter id="blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="22" /></filter>
        <g fill="none" stroke="#2a313b" strokeWidth="1.2"><rect x="180" y="70" width="640" height="490" />
          <path d="M0 0L180 70M1000 0L820 70M0 600L180 560M1000 600L820 560M250 0L340 70M500 0V70M750 0L660 70" />
          <rect x="236" y="312" width="528" height="10" stroke="#3a4350" /><rect x="320" y="372" width="360" height="176" stroke="#3a4350" /></g>
        {live ? <StageScreen /> : <text x="500" y="465" textAnchor="middle" fontSize="14" fill="#8a94a0">Telão</text>}
        {fixtures.map((f, i) => {
          const at = unsaved[f.id] ?? f
          const p = drag?.id === f.id ? drag : at
          const on = selected === f.id
          return (
            <g key={f.id} data-light={f.id} transform={`translate(${p.x} ${p.y})`} style={{ cursor: onSelect ? 'pointer' : undefined, touchAction: onMove ? 'none' : undefined }}
              {...(onSelect ? {
                role: 'button', tabIndex: 0, 'aria-label': `${TYPE_NAMES[f.type]} ${i + 1}`, 'aria-pressed': on,
                onKeyDown: (e: React.KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(f.id) }
                  const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]
                  if (step && onMove) { e.preventDefault(); void move(f.id, Math.max(0, Math.min(1000, at.x + step[0])), Math.max(0, Math.min(600, at.y + step[1]))) }
                },
                onPointerDown: (e: React.PointerEvent) => { onSelect(f.id); if (onMove) { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ id: f.id, x: at.x, y: at.y, moved: false }) } },
                onPointerMove: (e: React.PointerEvent) => {
                  if (drag?.id !== f.id) return
                  const q = point(e)
                  if (drag.moved || Math.hypot(q.x - at.x, q.y - at.y) > 24) setDrag({ id: f.id, ...q, moved: true })
                },
                onPointerUp: () => { if (drag?.moved) void move(f.id, Math.round(drag.x), Math.round(drag.y)); setDrag(null) },
                onPointerCancel: () => setDrag(null),
              } : {})}>
              <circle className="halo" r={GLOW[f.type]} filter="url(#blur)" fillOpacity="0" pointerEvents="none" />
              {onSelect && <rect x="-27" y="-27" width="54" height="54" rx="14" fill={on ? 'rgba(200,255,30,.12)' : 'transparent'} stroke={on ? '#c8ff1e' : 'transparent'} strokeWidth="2" />}
              <g transform="translate(-22 -22)"><LightShape type={f.type} color="#2a3038" /></g>
              {onSelect && <g transform="translate(20 -22)"><circle r="11" fill={on ? '#ecffc4' : '#252b35'} /><text textAnchor="middle" y="4" fontSize="11" fontWeight="600" fill={on ? '#111418' : '#f2f5f3'}>{i + 1}</text></g>}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
