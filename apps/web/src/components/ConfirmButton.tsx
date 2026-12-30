import type { ReactNode } from 'react'
import { useArmed } from '../lib/useArmed.ts'

export function ConfirmButton({ children, ask, onYes, className = 'btn danger' }: { children: ReactNode; ask: string; onYes: () => void; className?: string }) {
  const [arm, setArm] = useArmed()
  return <button type="button" className={className} onClick={() => { if (arm) onYes(); setArm(!arm) }}>{arm ? ask : children}</button>
}
