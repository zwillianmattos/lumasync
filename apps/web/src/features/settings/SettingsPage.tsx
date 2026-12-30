import { useStore } from '../../lib/state.ts'
import { AutomaticSection } from './AutomaticSection.tsx'
import { ConnectionsSection } from './ConnectionsSection.tsx'
import { DataSection } from './DataSection.tsx'
import { PhoneAccessSection } from './PhoneAccessSection.tsx'
import { SafetySection } from './SafetySection.tsx'

export function SettingsPage() {
  const info = useStore((s) => s.info)
  return <>
    <h1 style={{ marginBottom: 16 }}>Configurações</h1>
    <main style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(420px,100%),1fr))', gap: 16, alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: 16 }}>
        <ConnectionsSection />
        <DataSection />
      </div>
      <div style={{ display: 'grid', gap: 16 }}>
        <PhoneAccessSection />
        <AutomaticSection />
        <SafetySection />
      </div>
    </main>
    <span className="small mute" style={{ marginTop: 16 }}>LumaSync {info!.version}</span>
  </>
}
