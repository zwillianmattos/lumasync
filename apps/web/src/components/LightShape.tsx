import type { FixtureType } from '@lumasync/core/types.ts'

/** 44 x 44 box. */
export function LightShape({ type, color }: { type: FixtureType; color: string }) {
  if (type === 'altar') return <>
    <rect x="9" y="3" width="26" height="8" rx="2.5" fill="url(#gm)" /><path d="M12 11V27M32 11V27" stroke="#6b7480" strokeWidth="3" strokeLinecap="round" />
    <rect x="14" y="16" width="16" height="23" rx="7" fill="url(#gm)" /><circle className="lamp" cx="22" cy="32.5" r="5" fill={color} /><circle cx="20.4" cy="31" r="1.6" fill="#fff" opacity=".7" /></>
  if (type === 'par') return <>
    <path d="M6 19Q22 1 38 19" stroke="#6b7480" strokeWidth="2.5" fill="none" /><rect x="8" y="10" width="28" height="28" rx="9" fill="url(#gm)" />
    <circle cx="22" cy="24" r="10" fill="#0d1014" /><circle className="lamp" cx="22" cy="24" r="8" fill={color} /><circle cx="19" cy="21" r="2.4" fill="#fff" opacity=".6" /></>
  if (type === 'publico') return <>
    <path d="M4 22Q22 0 40 22" stroke="#6b7480" strokeWidth="2.5" fill="none" /><circle cx="22" cy="25" r="17" fill="url(#gm)" />
    <circle cx="22" cy="25" r="13" fill="#0d1014" /><circle className="lamp" cx="22" cy="25" r="11" fill={color} /><circle cx="18" cy="21" r="3" fill="#fff" opacity=".55" /></>
  return <><rect x="4" y="11" width="36" height="22" rx="5" fill="url(#gm)" /><rect className="lamp" x="9" y="16" width="26" height="12" rx="3" fill={color} /></>
}
