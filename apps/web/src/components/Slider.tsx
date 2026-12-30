import { useRef, useState } from 'react'

const RELEASE_MS = 600

interface Props {
  value: number
  max?: number
  label: string
  /** Minimum time between updates, in ms. */
  interval?: number
  onSend: (v: number) => void
}

export function Slider({ value, max = 100, label, interval = 50, onSend }: Props) {
  const [own, setOwn] = useState<number | null>(null)
  const timer = useRef(0)
  const release = useRef(0)
  const next = useRef(value)
  return <input type="range" min="0" max={max} value={own ?? value} aria-label={label} onChange={(e) => {
    next.current = Number(e.target.value)
    setOwn(next.current)
    clearTimeout(release.current)
    release.current = window.setTimeout(() => setOwn(null), interval + RELEASE_MS)
    if (!timer.current) timer.current = window.setTimeout(() => { timer.current = 0; onSend(next.current) }, interval)
  }} />
}
