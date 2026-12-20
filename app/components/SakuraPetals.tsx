'use client'

import { useEffect, useState } from 'react'

interface Petal {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  rotation: number
  drift: number
}

export function SakuraPetals() {
  const [petals, setPetals] = useState<Petal[]>([])

  useEffect(() => {
    const initial: Petal[] = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 15 + Math.random() * 10,
      duration: 6 + Math.random() * 8,
      delay: Math.random() * 8,
      rotation: Math.random() * 720,
      drift: -40 + Math.random() * 80,
    }))
    setPetals(initial)

    let counter = 18
    const interval = setInterval(() => {
      setPetals(prev => {
        const next = [...prev]
        const index = counter % next.length
        next[index] = {
          id: counter,
          left: Math.random() * 100,
          size: 15 + Math.random() * 10,
          duration: 6 + Math.random() * 8,
          delay: 0,
          rotation: Math.random() * 720,
          drift: -40 + Math.random() * 80,
        }
        return next
      })
      counter++
    }, 1200)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 50 }}>
      {petals.map(petal => (
        <div
          key={petal.id}
          className="absolute"
          style={{
            left: `${petal.left}%`,
            top: '-30px',
            width: `${petal.size}px`,
            height: `${petal.size}px`,
            animation: `petal-fall ${petal.duration}s ${petal.delay}s linear forwards`,
            opacity: 0.8,
          }}
        >
          <svg viewBox="0 0 24 24" width="100%" height="100%" style={{ transform: `rotate(${petal.rotation}deg)` }}>
            <path
              d="M12 2C10 2 8 4 8 6C8 8 10 10 12 12C14 10 16 8 16 6C16 4 14 2 12 2Z"
              fill="#FFB7C5"
              opacity="0.85"
            />
            <path
              d="M12 2C10 2 8 4 8 6C8 8 10 10 12 12C14 10 16 8 16 6C16 4 14 2 12 2Z"
              fill="none"
              stroke="#FF91A4"
              strokeWidth="0.5"
            />
          </svg>
        </div>
      ))}
      <style jsx global>{`
        @keyframes petal-fall {
          0% {
            opacity: 0;
            transform: translateY(0) translateX(0) rotate(0deg);
          }
          10% {
            opacity: 0.8;
          }
          90% {
            opacity: 0.6;
          }
          100% {
            opacity: 0;
            transform: translateY(105vh) translateX(${petals[0]?.drift ?? 40}px) rotate(720deg);
          }
        }
      `}</style>
    </div>
  )
}
