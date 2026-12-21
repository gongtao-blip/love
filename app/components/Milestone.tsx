'use client'

import type { Anniversary } from '@/lib/config'

interface MilestoneProps {
  anniversaries: readonly Anniversary[]
  startDate: string
}

function getBeijingNow(): Date {
  const now = new Date()
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000
  return new Date(utcMs + 8 * 3_600_000)
}

export function Milestone({ anniversaries, startDate }: MilestoneProps) {
  const now = getBeijingNow()
  const start = new Date(startDate)
  const totalDays = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 86_400_000))

  const dayMilestones = anniversaries
    .filter(
      (a): a is Anniversary & { days: number } => a.type === 'daysSince' && typeof a.days === 'number'
    )
    .map(a => a.days)
    .sort((a, b) => a - b)

  const next = dayMilestones.find(d => d > totalDays)
  if (next === undefined) return null

  const nextAnn = anniversaries.find(a => a.type === 'daysSince' && a.days === next)
  const prev = [...dayMilestones].reverse().find(d => d <= totalDays) ?? 0
  const remain = next - totalDays
  const span = Math.max(1, next - prev)
  const progress = Math.min(100, Math.max(0, ((totalDays - prev) / span) * 100))

  return (
    <div className="milestone">
      <p className="milestone-text">
        距离 {nextAnn?.name ?? `${next}天`} 还有 <b>{remain}</b> 天
      </p>
      <div className="milestone-bar">
        <div className="milestone-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}
