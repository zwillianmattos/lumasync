import qrcode from 'qrcode-generator'
import { useMemo } from 'react'

export function QrCode({ text }: { text: string }) {
  const { n, d } = useMemo(() => {
    const q = qrcode(0, 'M')
    q.addData(text)
    q.make()
    const n = q.getModuleCount()
    let d = ''
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`
    return { n, d }
  }, [text])
  return (
    <svg role="img" aria-label="QR code de acesso" viewBox={`-4 -4 ${n + 8} ${n + 8}`} width="160" height="160" style={{ background: '#fff', borderRadius: 14 }} shapeRendering="crispEdges">
      <path d={d} fill="#111418" />
    </svg>
  )
}
