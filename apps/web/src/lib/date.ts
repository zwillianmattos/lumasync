import { isoDate } from '@lumasync/core/seed.ts'

export const today = () => isoDate(new Date())

export const shortDay = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace(' de ', ' ').replace('.', '')
