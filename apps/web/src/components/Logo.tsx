import { LOGO_L, LOGO_S } from './logoPaths.ts'

export const Logo = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="300 218 424 424" aria-hidden="true"><path className="a" d={LOGO_L} fill="url(#lsA)" /><path className="b" d={LOGO_S} fill="url(#lsB)" /></svg>
)
