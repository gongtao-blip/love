export const QUOTES: readonly string[] = [
  '遇见你，是我最好的运气',
  '你笑起来，整个宇宙都亮了',
  '想把星星摘下来，放进你的手心里',
  '世界很大，幸好我们刚刚好',
  '和你在一起的每一天，都值得被纪念',
  '我喜欢你，像风走了八千里，不问归期',
  '你是我平淡生活里的所有浪漫',
  '余生很长，请多指教',
  '心之所向，皆是你',
  '想和你走过四季，也想和你度过每个平凡的日子',
  '你是我藏在心底最温柔的欢喜',
  '春风十里，不如你',
  '有你在的地方，就是我最想回去的家',
  '希望每个明天，都能和你一起醒来',
  '你是我所有美好期待的答案',
  '最好的爱情，是一起变老，还想牵着你的手',
  '愿得一心人，白首不相离',
  '你一笑，星河都黯淡了',
  '看遍人间烟火，依然觉得你最好',
  '遇见你之后，我开始期待每一个明天',
  '想把最好的都给你，却发现最好的就是你',
  '你是我写过最美的情书',
  '山海不可平，但我只想和你在一起',
  '月亮不会奔向你，但我会',
  '今天也想和你在一起',
  '一屋两人，三餐四季',
  '你是我心尖上的人',
  '执子之手，与子偕老',
  '你是我的全世界',
  '我爱你，从心动到古稀',
]

/** Deterministic daily quote based on Beijing date */
export function getDailyQuote(date = new Date()): string {
  const beijingMs = date.getTime() + (date.getTimezoneOffset() + 8 * 60) * 60_000
  const dayIndex = Math.floor(beijingMs / 86_400_000)
  return QUOTES[((dayIndex % QUOTES.length) + QUOTES.length) % QUOTES.length]
}
