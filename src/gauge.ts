export const DAYS = 7
export const DAILY_BUDGET = 14
export const STORAGE_KEY = 'token-gauge.accounts.v1'

export interface Account {
  id: string
  name: string
  day: number
}

export function remaining(day: number): number {
  return 100 - DAILY_BUDGET * day
}

export function nextDay(day: number): number {
  return day % DAYS + 1
}

export function readAccounts(value: string | null): Account[] {
  if (!value) return []
  const parsed: unknown = JSON.parse(value)
  if (!Array.isArray(parsed)) return []
  return parsed.filter((item): item is Account =>
    item && typeof item.id === 'string' && typeof item.name === 'string'
    && item.name.trim().length > 0 && Number.isInteger(item.day)
    && item.day >= 1 && item.day <= DAYS
  )
}
