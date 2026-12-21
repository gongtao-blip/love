'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

interface HeartItem {
  id: number
  x: number
  y: number
  size: number
  color: string
  drift: number
  rotate: number
  duration: number
  kind: 'burst' | 'rain'
  rainDelay: number
}

interface Ripple {
  id: number
  x: number
  y: number
}

const HEART_COLORS = ['#F0B6C5', '#E7A3B4', '#F2D9A6', '#E8C98A'] as const

interface Meteor {
  id: number
  x: number
  y: number
  mx: number
  my: number
}

export function HeartParticles() {
  const [hearts, setHearts] = useState<HeartItem[]>([])
  const [ripples, setRipples] = useState<Ripple[]>([])
  const [meteors, setMeteors] = useState<Meteor[]>([])
  const lastTapRef = useRef(0)
  const counter = useRef(0)

  const scheduleCleanup = useCallback((ids: readonly number[], delay: number) => {
    const idSet = new Set(ids)
    setTimeout(() => {
      setHearts(prev => prev.filter(h => !idSet.has(h.id)))
    }, delay)
  }, [])

  const spawnBurst = useCallback(
    (clientX: number, clientY: number) => {
      const items: HeartItem[] = Array.from({ length: 6 }, () => {
        counter.current += 1
        return {
          id: counter.current,
          x: clientX + (Math.random() - 0.5) * 26,
          y: clientY + (Math.random() - 0.5) * 22,
          size: 12 + Math.random() * 18,
          color: HEART_COLORS[counter.current % HEART_COLORS.length],
          drift: (Math.random() - 0.5) * 70,
          rotate: (Math.random() - 0.5) * 50,
          duration: 1.1 + Math.random() * 0.8,
          kind: 'burst',
          rainDelay: 0,
        }
      })
      setHearts(prev => [...prev, ...items])
      scheduleCleanup(items.map(i => i.id), 2300)

      counter.current += 1
      const ripple: Ripple = { id: counter.current, x: clientX, y: clientY }
      setRipples(prev => [...prev, ripple])
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== ripple.id))
      }, 700)

      counter.current += 1
      const meteor: Meteor = {
        id: counter.current,
        x: clientX,
        y: clientY,
        mx: 80 + Math.random() * 70,
        my: -(50 + Math.random() * 60),
      }
      setMeteors(prev => [...prev, meteor])
      setTimeout(() => {
        setMeteors(prev => prev.filter(m => m.id !== meteor.id))
      }, 900)
    },
    [scheduleCleanup]
  )

  const spawnRain = useCallback(() => {
    const items: HeartItem[] = Array.from({ length: 18 }, () => {
      counter.current += 1
      return {
        id: counter.current,
        x: 0,
        y: 0,
        size: 14 + Math.random() * 20,
        color: HEART_COLORS[counter.current % HEART_COLORS.length],
        drift: (Math.random() - 0.5) * 140,
        rotate: (Math.random() - 0.5) * 120,
        duration: 4.8 + Math.random() * 2.6,
        kind: 'rain',
        rainDelay: Math.random() * 1.2,
      }
    })
    setHearts(prev => [...prev, ...items])
    scheduleCleanup(items.map(i => i.id), 9200)
  }, [scheduleCleanup])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      spawnBurst(e.clientX, e.clientY)
    }
    const handleTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const now = Date.now()
        spawnBurst(e.touches[0].clientX, e.touches[0].clientY)
        if (now - lastTapRef.current < 320) spawnRain()
        lastTapRef.current = now
      }
    }
    const handleDouble = () => {
      spawnRain()
    }

    window.addEventListener('click', handleClick)
    window.addEventListener('touchstart', handleTouch, { passive: true })
    window.addEventListener('dblclick', handleDouble)

    return () => {
      window.removeEventListener('click', handleClick)
      window.removeEventListener('touchstart', handleTouch)
      window.removeEventListener('dblclick', handleDouble)
    }
  }, [spawnBurst, spawnRain])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 100 }}>
      {ripples.map(r => (
        <div
          key={`ripple-${r.id}`}
          style={{
            position: 'absolute',
            left: r.x,
            top: r.y,
            width: 14,
            height: 14,
            marginLeft: -7,
            marginTop: -7,
            borderRadius: '50%',
            border: '1.5px solid rgba(255,170,215,0.85)',
            boxShadow: '0 0 12px rgba(255,120,190,0.5)',
            animation: 'click-ripple 0.65s ease-out forwards',
          }}
        />
      ))}
      {meteors.map(m => (
        <div
          key={`meteor-${m.id}`}
          style={
            {
              position: 'absolute',
              left: m.x,
              top: m.y,
              width: '54px',
              height: '1.8px',
              borderRadius: '999px',
              background:
                'linear-gradient(90deg, rgba(255,247,225,0.95), rgba(232,201,138,0.55) 45%, transparent)',
              transformOrigin: 'left center',
              animation: 'meteor-fly 0.75s ease-out forwards',
              '--mx': `${m.mx}px`,
              '--my': `${m.my}px`,
            } as CSSProperties
          }
        />
      ))}
      {hearts.map(heart => {
        const gid = `hg-${heart.id}`
        const style: CSSProperties =
          heart.kind === 'burst'
            ? ({
                position: 'absolute',
                left: heart.x,
                top: heart.y,
                width: heart.size,
                height: heart.size,
                transform: 'translate(-50%, -50%)',
                animation: `heart-rise ${heart.duration}s cubic-bezier(0.22, 0.85, 0.3, 1) forwards`,
                '--hx': `${heart.drift}px`,
                '--hr': `${heart.rotate}deg`,
              } as CSSProperties)
            : ({
                position: 'absolute',
                left: `${(heart.id * 37) % 100}%`,
                top: '-8vh',
                width: heart.size,
                height: heart.size,
                animation: `heart-rain ${heart.duration}s linear ${heart.rainDelay}s forwards`,
                '--hx': `${heart.drift}px`,
                '--hr': `${heart.rotate}deg`,
              } as CSSProperties)
        return (
          <div
            key={heart.id}
            style={{
              ...style,
              filter: `drop-shadow(0 0 6px ${heart.color})`,
            }}
          >
            <svg viewBox="0 0 24 24" width="100%" height="100%">
              <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFE6F0" />
                  <stop offset="55%" stopColor={heart.color} />
                  <stop offset="100%" stopColor="#FF2E7E" />
                </linearGradient>
              </defs>
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill={`url(#${gid})`}
              />
            </svg>
          </div>
        )
      })}
    </div>
  )
}
