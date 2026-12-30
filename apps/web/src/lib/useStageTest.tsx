import { useEffect, useState } from 'react'
import type { Look } from '@lumasync/core/types.ts'
import { act, call } from './connection.ts'
import { useStore } from './state.ts'

export function useStageTest(look: Look | null) {
  const [on, setOn] = useState(false)
  const online = useStore((s) => s.online)
  const key = JSON.stringify(look)
  useEffect(() => { if (on && look && online) void act('preview', { look }) }, [on, key, online])
  useEffect(() => { if (!on) return; return () => { call('preview', { look: null }).catch(() => {}) } }, [on])
  return <button type="button" className={`btn ${on ? 'on' : ''}`} aria-pressed={on} disabled={!look} onClick={() => setOn(!on)}>{on ? 'Parar teste' : 'Testar no palco'}</button>
}
