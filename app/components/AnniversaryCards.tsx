'use client'

import { useState, useEffect } from 'react'
import type { Anniversary } from '@/lib/config'

interface AnniversaryCardsProps {
  anniversaries: readonly Anniversary[]
  startDate: string
}

function isToday(monthDay: string): boolean {
  const now = new Date(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Shanghai' }).format(new Date())
  )
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  return `${mm}-${dd}` === monthDay
}

function isUpcoming(monthDay: string, daysThreshold: number): boolean {
  const now = new Date(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Shanghai' }).format(new Date())
  )
  const year = now.getFullYear()
  const target = new Date(`${year}-${monthDay}T00:00:00+08:00`)
  const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  return diffDays > 0 && diffDays <= daysThreshold
}

function getDayMilestone(startDate: string, targetDays: number): boolean {
  const now = new Date(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Shanghai' }).format(new Date())
  )
  const start = new Date(startDate)
  const totalDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return totalDays === targetDays
}

export function AnniversaryCards({ anniversaries, startDate }: AnniversaryCardsProps) {
  const [activeAnniversary, setActiveAnniversary] = useState<string | null>(null)
  const [showNotification, setShowNotification] = useState(false)
  const [upcoming, setUpcoming] = useState<Anniversary | null>(null)

  useEffect(() => {
    for (const ann of anniversaries) {
      if (ann.date && isToday(ann.date)) {
        setActiveAnniversary(ann.name)
        setShowNotification(true)
        break
      }
      if (ann.type === 'daysSince' && ann.days && getDayMilestone(startDate, ann.days)) {
        setActiveAnniversary(ann.name)
        setShowNotification(true)
        break
      }
    }

    for (const ann of anniversaries) {
      if (ann.date && isUpcoming(ann.date, 7)) {
        setUpcoming(ann)
        break
      }
    }
  }, [anniversaries, startDate])

  useEffect(() => {
    if (showNotification) {
      const timer = setTimeout(() => setShowNotification(false), 10000)
      return () => clearTimeout(timer)
    }
  }, [showNotification])

  if (!activeAnniversary && !upcoming) return null

  return (
    <>
      {showNotification && activeAnniversary && (
        <div
          className="fixed inset-0 flex items-center justify-center"
          style={{ zIndex: 300, pointerEvents: 'none' }}
        >
          <div
            className="text-center px-8 py-6 rounded-2xl backdrop-blur-md"
            style={{
              background: 'rgba(255, 255, 255, 0.85)',
              border: '1px solid rgba(255, 183, 197, 0.5)',
              boxShadow: '0 8px 32px rgba(255, 105, 180, 0.2)',
              animation: 'fade-in 0.5s ease-out',
            }}
          >
            <p className="text-2xl mb-2">🎉</p>
            <p className="text-lg font-medium" style={{ color: '#FF69B4' }}>
              今天是 {activeAnniversary}！
            </p>
            <p className="text-sm opacity-70 mt-1">❤️ 一起度过的美好时光 ❤️</p>
          </div>
        </div>
      )}

      {upcoming && !showNotification && (
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full backdrop-blur-sm text-sm"
          style={{
            zIndex: 200,
            background: 'rgba(255, 255, 255, 0.4)',
            border: '1px solid rgba(255, 183, 197, 0.4)',
            color: '#FF69B4',
          }}
        >
          💕 {upcoming.name} 即将到来
        </div>
      )}
    </>
  )
}
