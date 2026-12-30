import type { SongTag } from '@lumasync/core/types.ts'

export const tagColor = (t: SongTag) => (t === 'Personalizada' ? '#4cc759' : t === 'Automática' ? '#9aa5b1' : '#ffc65c')
