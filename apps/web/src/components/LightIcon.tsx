import type { FixtureType } from '@lumasync/core/types.ts'
import { LightShape } from './LightShape.tsx'

export const LightIcon = ({ type, color, size = 36 }: { type: FixtureType; color: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" style={{ flexShrink: 0 }}><LightShape type={type} color={color} /></svg>
)
