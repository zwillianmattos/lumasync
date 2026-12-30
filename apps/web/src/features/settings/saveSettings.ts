import type { Settings } from '@lumasync/core/types.ts'
import { act } from '../../lib/connection.ts'

export const saveSettings = (patch: Partial<Settings>, done?: string) => act('setSettings', { patch }, done)
