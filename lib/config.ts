export interface Anniversary {
  name: string
  date?: string
  type?: 'daysSince'
  days?: number
}

export const CONFIG = {
  partner1: '龚涛',
  partner2: '郭燕锦',
  startDate: '2026-08-30T20:00:00+08:00',
  sweetMessage: '遇见你，是我最好的运气',
  musicUrl: '',
  anniversaries: [
    { name: '情人节', date: '02-14' },
    { name: '七夕', date: '08-04' },
    { name: '在一起100天', type: 'daysSince' as const, days: 100 },
    { name: '在一起200天', type: 'daysSince' as const, days: 200 },
    { name: '在一起一周年', type: 'daysSince' as const, days: 365 },
    { name: '在一起两周年', type: 'daysSince' as const, days: 730 },
  ] satisfies Anniversary[],
  theme: {
    bgGradientStart: '#FFE4E1',
    bgGradientEnd: '#FFA07A',
    blossomColor: '#FFB7C5',
    trunkColor: '#4A2C17',
  },
} as const

export type AppConfig = typeof CONFIG
