'use client'

import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

interface Flake {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  sway: number
  opacity: number
}

function makeFlake(id: number): Flake {
  return {
    id,
    left: Math.random() * 100,
    size: 4 + Math.random() * 10,
    duration: 9 + Math.random() * 9,
    delay: Math.random() * 10,
    drift: (Math.random() - 0.5) * 140,
    sway: 14 + Math.random() * 34,
    opacity: 0.5 + Math.random() * 0.45,
  }
}

export function Snowfall() {
  const [flakes, setFlakes] = useState<Flake[]>([])

  useEffect(() => {
    setFlakes(Array.from({ length: 20 }, (_, i) => makeFlake(i)))
    let counter = 20
    const timer = setInterval(() => {
      setFlakes(prev => {
        const next = [...prev]
        next[counter % next.length] = makeFlake(counter)
        return next
      })
      counter++
    }, 1400)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 50 }}>
      {flakes.map(f => {
        const style = {
          position: 'absolute',
          left: `${f.left}%`,
          top: '-8vh',
          width: `${f.size}px`,
          height: `${f.size}px`,
          borderRadius: '50%',
          background:
            'radial-gradient(circle at 35% 35%, #ffffff 0%, #eef4ff 60%, rgba(210,225,255,0.55) 100%)',
          boxShadow: '0 0 6px rgba(255,255,255,0.55)',
          animation: `sakura-fall ${f.duration}s ${f.delay}s linear both`,
          '--sway': `${f.sway}px`,
          '--drift': `${f.drift}px`,
          '--po': `${f.opacity}`,
        } as CSSProperties
        return <div key={f.id} style={style} />
      })}
    </div>
  )
}
