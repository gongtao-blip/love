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
  loveLetter: [
    '我最亲爱的燕锦：',
    '遇见你以后，普通的日子都变成了节日。',
    '从 2026 年 8 月 30 日那天起，我的世界里多了一个想一直牵手的人。',
    '你笑起来的样子，是我每天最想看到的风景。',
    '希望你每一天都开开心心，被这个世界温柔以待。',
    '以后的每一个春夏秋冬，我都想陪在你身边。',
    '我爱你，不止今天，而是岁岁年年。',
  ],
  loveLetterSignature: '—— 爱你的 龚涛',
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
