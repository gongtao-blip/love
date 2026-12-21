export function getBeijingDate(date = new Date()): Date {
  return new Date(date.getTime() + (date.getTimezoneOffset() + 8 * 60) * 60_000)
}

/** Christmas season: Dec 1 - Jan 6 (Beijing time) */
export function isChristmasSeason(date = new Date()): boolean {
  const bj = getBeijingDate(date)
  const m = bj.getMonth() + 1
  const d = bj.getDate()
  return m === 12 || (m === 1 && d <= 6)
}
