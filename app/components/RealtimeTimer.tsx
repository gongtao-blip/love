'use client'

import { useState, useEffect, useRef } from 'react'

interface RealtimeTimerProps {
  startDate: string
}

function getBeijingNow(): Date {
  const now = new Date()
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000
  return new Date(utcMs + 8 * 3_600_000)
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
  const [tick, setTick] = useState(0)
  const prevSeconds = useRef(time.seconds)

  useEffect(() => {
    const update = () => {
      const next = calcDiff(startDate)
      setTime(next)
      if (next.seconds !== prevSeconds.current) {
        setTick(t => t + 1)
        prevSeconds.current = next.seconds
      }
    }

    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [startDate])

  return (
    <div className="text-center select-none">
      <p className="timer-label">我们在一起已经</p>
      <div className="timer-days">
        {time.years > 0 && (
          <span className="timer-unit">
            <span className="timer-num">{time.years}</span>
            <span className="timer-suffix">年</span>
          </span>
        )}
        <span className="timer-unit">
          <span className="timer-num">{time.days}</span>
          <span className="timer-suffix">天</span>
        </span>
      </div>
      <div className="timer-clock">
        <span className="timer-clock-num">{pad(time.hours)}</span>
        <span className="timer-clock-unit">时</span>
        <span className="timer-clock-num">{pad(time.minutes)}</span>
        <span className="timer-clock-unit">分</span>
        <span
          key={tick}
          className="timer-clock-num"
          style={{ animation: 'pulse-number 0.45s ease-out' }}
        >
          {pad(time.seconds)}
        </span>
        <span className="timer-clock-unit">秒</span>
      </div>
    </div>
  )
}
