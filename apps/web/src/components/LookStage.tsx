import { evalLook, groupIndexes } from '@lumasync/core/light.ts'
import type { Look } from '@lumasync/core/types.ts'
import { useStore } from '../lib/state.ts'
import { Stage } from './Stage.tsx'

export function LookStage({ look }: { look: Look }) {
  const db = useStore((s) => s.db)
  const index = groupIndexes(db!.fixtures)
  return <Stage fixtures={db!.fixtures} read={(f, t) => evalLook(f.type, index.get(f.id) ?? 0, look, t)} />
}
