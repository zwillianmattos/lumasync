import { useEffect, useRef, useState } from 'react'
import type { Cues, Song } from '@lumasync/core/types.ts'
import { act, call } from '../../lib/connection.ts'
import { useUnsavedGuard } from '../../lib/router.ts'
import { toast } from '../../lib/state.ts'

export function useSongProfile(id: string) {
  const [song, setSong] = useState<Song | null>(null)
  const [cues, setCues] = useState<Cues>({})
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState('')
  const latest = useRef(cues)

  useEffect(() => { call('getSong', { id }).then((s) => { latest.current = s.cues; setSong(s); setCues(s.cues) }, (e: Error) => setError(e.message)) }, [id])
  useUnsavedGuard(dirty)

  const change = (next: Cues) => { latest.current = next; setCues(next); setDirty(true) }
  const save = async () => {
    if (!song || !(await act('saveSong', { id, cues }, 'Perfil salvo. Vai valer no próximo evento.'))) return
    if (latest.current === cues) setDirty(false)
    setSong({ ...song, changed: false })
  }
  const copyFrom = async (from: string) => {
    if (!song || !from) return
    try {
      const other = await call('getSong', { id: from })
      change(Object.fromEntries(Object.entries(other.cues).filter(([i]) => Number(i) < song.blocks.length)))
      toast('Luzes copiadas. Confira e salve.')
    } catch (e) { toast((e as Error).message, true) }
  }
  return { song, cues, dirty, error, change, save, copyFrom }
}
