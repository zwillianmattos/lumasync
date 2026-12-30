import { useEffect, useState } from 'react'

/** Two-step confirmation state. Resets after 3 seconds. */
export function useArmed() {
  const [arm, setArm] = useState(false)
  useEffect(() => { if (!arm) return; const t = setTimeout(() => setArm(false), 3000); return () => clearTimeout(t) }, [arm])
  return [arm, setArm] as const
}
