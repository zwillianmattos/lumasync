import type { LumaEvent } from '@lumasync/core/types.ts'
import { today } from './date.ts'

export const upcomingEvents = (events: LumaEvent[]): LumaEvent[] =>
  events.filter((e) => !e.model && e.date >= today()).sort((a, b) => a.date.localeCompare(b.date))
