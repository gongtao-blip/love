'use client'

import { useEffect, useState, useCallback } from 'react'

interface HeartParticle {
  id: number
  x: number
  y: number
  size: number
  color: string
  driftX: number
  duration: number
}

export function HeartParticles() {
  const [hearts, setHearts] = useState<HeartParticle[]>([])
  let counter = 0

  const spawnHearts = useCallback((clientX: number, clientY: number) => {
    const count = 5 + Math.floor(Math.random() * 4)
    const newHearts: HeartParticle[] = Array.from({ length: count }, () => {
      counter++
      return {
        id: counter,
        x: clientX + (Math.random() - 0.5) * 30,
        y: clientY + (Math.random() - 0.5) * 30,
        size: 16 + Math.random() * 16,
        color: Math.random() > 0.5 ? '#FF69B4' : '#FF1493',
        driftX: (Math.random() - 0.5) * 60,
        duration: 1.2 + Math.random() * 0.6,
      }
    })

    setHearts(prev => [...prev, ...newHearts])

    setTimeout(() => {
      setHearts(prev => prev.filter(h => !newHearts.find(nh => nh.id === h.id)))
    }, 2000)
  }, [])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      spawnHearts(e.clientX, e.clientY)
    }

    const handleTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        spawnHearts(e.touches[0].clientX, e.touches[0].clientY)
      }
    }

    window.addEventListener('click', handleClick)
    window.addEventListener('touchstart', handleTouch)

    return () => {
      window.removeEventListener('click', handleClick)
      window.removeEventListener('touchstart', handleTouch)
    }
  }, [spawnHearts])

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 100 }}>
      {hearts.map(heart => (
        <div
          key={heart.id}
          className="absolute"
          style={{
            left: `${heart.x}px`,
            top: `${heart.y}px`,
            width: `${heart.size}px`,
            height: `${heart.size}px`,
            animation: `heart-float ${heart.duration}s ease-out forwards`,
            ['--drift-x' as string]: `${heart.driftX}px`,
          }}
        >
          <svg viewBox="0 0 24 24" width="100%" height="100%">
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill={heart.color}
            />
          </svg>
        </div>
      ))}
    </div>
  )
}
