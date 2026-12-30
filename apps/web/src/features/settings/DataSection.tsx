import { useRef, type ChangeEvent } from 'react'
import { ConfirmButton } from '../../components/ConfirmButton.tsx'
import { act, call } from '../../lib/connection.ts'
import { today } from '../../lib/date.ts'
import { toast } from '../../lib/state.ts'

async function exportBackup() {
  try {
    const blob = new Blob([JSON.stringify(await call('getBackup'))], { type: 'application/json' })
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `lumasync-backup-${today()}.json` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
  } catch (e) { toast((e as Error).message, true) }
}

async function importBackup(e: ChangeEvent<HTMLInputElement>) {
  const f = e.target.files?.[0]
  e.target.value = ''
  if (f) await act('importBackup', { text: await f.text() }, 'Backup importado')
}

export function DataSection() {
  const file = useRef<HTMLInputElement>(null)
  return (
    <section className="panel" style={{ gap: 16 }}>
      <h2>Dados</h2>
      <div className="row">
        <button className="btn" onClick={exportBackup}>Exportar backup</button>
        <ConfirmButton className="btn" ask="Trocar todos os dados?" onYes={() => file.current?.click()}>Importar backup</ConfirmButton>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={importBackup} />
      </div>
      <span className="small mute">Salva palco, cenas, músicas e eventos num arquivo só. O PIN e o token não vão no arquivo.</span>
    </section>
  )
}
