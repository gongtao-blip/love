'use client'

import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

interface Petal {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  rotation: number
  drift: number
  sway: number
  opacity: number
  blur: number
}

const PETAL_COLORS = ['#FFB7C5', '#FFD1DC', '#FF8FB3', '#FFC2D4'] as const

function createPetal(id: number, layer: 0 | 1 | 2): Petal {
  const sizeRange = layer === 0 ? [8, 13] : layer === 1 ? [14, 20] : [22, 32]
  const durRange = layer === 0 ? [9, 14] : layer === 1 ? [6, 10] : [5, 8]
  const opacity = layer === 0 ? 0.45 : layer === 1 ? 0.78 : 0.7
  const blur = layer === 0 ? 0.5 : layer === 1 ? 0 : 1.6
  return {
    id,
    left: Math.random() * 100,
    size: sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]),
    duration: durRange[0] + Math.random() * (durRange[1] - durRange[0]),
    delay: Math.random() * 7,
    rotation: Math.random() * 720,
    drift: (Math.random() - 0.5) * 160,
    sway: 20 + Math.random() * 50,
    opacity,
    blur,
  }
}

export function SakuraPetals() {
  const [petals, setPetals] = useState<Petal[]>([])

  useEffect(() => {
    const initial: Petal[] = Array.from({ length: 26 }, (_, i) =>
      createPetal(i, (i % 3) as 0 | 1 | 2)
    )
    setPetals(initial)

    let counter = 26
    const interval = setInterval(() => {
      const layer = (counter % 3) as 0 | 1 | 2
      setPetals(prev => {
        const next = [...prev]
        const index = counter % next.length
        next[index] = createPetal(counter, layer)
        return next
      })
      counter++
    }, 1100)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 50 }}>
      {petals.map(petal => {
        const style = {
          left: `${petal.left}%`,
          top: '-8vh',
          width: `${petal.size}px`,
          height: `${petal.size}px`,
          animation: `sakura-fall ${petal.duration}s ${petal.delay}s linear both`,
          filter: petal.blur > 0 ? `blur(${petal.blur}px)` : 'none',
          '--sway': `${petal.sway}px`,
          '--drift': `${petal.drift}px`,
          '--po': `${petal.opacity}`,
        } as CSSProperties
        return (
          <div key={petal.id} className="absolute" style={style}>
            <svg
              viewBox="0 0 24 24"
              width="100%"
              height="100%"
              style={{ transform: `rotate(${petal.rotation}deg)` }}
            >
              <path
                d="M12 2C9 5 6 8 6 12C6 17 9 21 12 22C15 21 18 17 18 12C18 8 15 5 12 2Z"
                fill={PETAL_COLORS[petal.id % PETAL_COLORS.length]}
              />
              <path
                d="M12 5C10.55 7.59 9.05 10.05 9.5 12.5C10 15.5 12 19 12 19C12 19 14 15.5 14.5 12.5C14.95 10.05 13.45 7.59 12 5Z"
                fill="rgba(255,255,255,0.25)"
              />
            </svg>
          </div>
        )
      })}
    </div>
  )
}
