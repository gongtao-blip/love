'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

interface RealtimeTimerProps {
  startDate: string
}

function getBeijingNow(): Date {
  const now = new Date()
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000
  const beijingOffsetMs = 8 * 3_600_000
  return new Date(utcMs + beijingOffsetMs)
}

function parseStartDate(dateStr: string): Date {
  const d = new Date(dateStr)
  if (!isNaN(d.getTime())) return d
  return new Date('2024-01-01T00:00:00')
}

function calcDiff(startDate: string) {
  const beijingNow = getBeijingNow()
  const start = parseStartDate(startDate)
  const diffMs = Math.max(0, beijingNow.getTime() - start.getTime())

  const totalSeconds = Math.floor(diffMs / 1000)
  const seconds = totalSeconds % 60
  const totalMinutes = Math.floor(totalSeconds / 60)
  const minutes = totalMinutes % 60
  const totalHours = Math.floor(totalMinutes / 60)
  const hours = totalHours % 24
  const totalDays = Math.floor(totalHours / 24)
  const years = Math.floor(totalDays / 365)
  const days = totalDays % 365

  return { years, days, hours, minutes, seconds }
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

export function RealtimeTimer({ startDate }: RealtimeTimerProps) {
  const [time, setTime] = useState(() => calcDiff(startDate))
  const [secondsKey, setSecondsKey] = useState(0)
  const prevSeconds = useRef(time.seconds)

  useEffect(() => {
    const tick = () => {
      const next = calcDiff(startDate)
      setTime(next)
      if (next.seconds !== prevSeconds.current) {
        setSecondsKey(k => k + 1)
        prevSeconds.current = next.seconds
      }
    }

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [startDate])

  return (
    <div className="text-center" style={{ zIndex: 30 }}>
      <p className="text-sm opacity-80 mb-1" style={{ textShadow: '0 0 8px rgba(200,180,255,0.4)' }}>我们在一起已经</p>
      <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-lg text-white font-medium" style={{ textShadow: '0 0 10px rgba(200,180,255,0.3), 0 2px 6px rgba(0,0,0,0.4)' }}>
        {time.years > 0 && (
          <span>
            <span className="tabular-nums font-bold">{time.years}</span>
            <span className="text-xs ml-0.5 opacity-80">年</span>
          </span>
        )}
        <span>
          <span className="tabular-nums font-bold">{time.days}</span>
          <span className="text-xs ml-0.5 opacity-80">天</span>
        </span>
        <span>
          <span className="tabular-nums font-bold">{time.hours}</span>
          <span className="text-xs ml-0.5 opacity-80">小时</span>
        </span>
        <span>
          <span className="tabular-nums font-bold">{time.minutes}</span>
          <span className="text-xs ml-0.5 opacity-80">分</span>
        </span>
        <span
          key={secondsKey}
          style={{
            animation: 'pulse-number 0.4s ease-out',
            display: 'inline-flex',
            alignItems: 'baseline',
          }}
        >
          <span className="tabular-nums font-bold">{time.seconds}</span>
          <span className="text-xs ml-0.5 opacity-80">秒</span>
        </span>
      </div>
    </div>
  )
}
