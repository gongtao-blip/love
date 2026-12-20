export interface Anniversary {
  name: string
  date?: string
  type?: 'daysSince'
  days?: number
}

export const CONFIG = {
  partner1: '小明',
  partner2: '小红',
  startDate: '2024-01-01T00:00:00+08:00',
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
