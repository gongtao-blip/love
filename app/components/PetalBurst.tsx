'use client'

import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

interface BurstPetal {
  id: number
  x: number
  y: number
  tx: number
  ty: number
  rot: number
  dur: number
  size: number
  color: string
  blur: number
  delay: number
}

const COLORS = ['#FFB7C5', '#FFD1DC', '#FF8FB3', '#FF69B4', '#FFE0A3'] as const

export function PetalBurst({ palette }: { palette?: readonly string[] }) {
  const [petals, setPetals] = useState<BurstPetal[]>([])

  useEffect(() => {
    let id = 0
    const handler = (e: Event) => {
      const colors = palette && palette.length > 0 ? palette : COLORS
      const detail = (e as CustomEvent<{ x?: number; y?: number }>).detail ?? {}
      const cx = detail.x ?? window.innerWidth / 2
      const cy = detail.y ?? window.innerHeight / 2
      const items: BurstPetal[] = Array.from({ length: 26 }, () => {
        id += 1
        const angle = Math.random() * Math.PI * 2
        const dist = 70 + Math.random() * 180
        return {
          id,
          x: cx,
          y: cy,
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist * 0.8 - 40,
          rot: (Math.random() - 0.5) * 720,
          dur: 1.2 + Math.random() * 1.2,
          size: 9 + Math.random() * 15,
          color: colors[id % colors.length],
          blur: Math.random() < 0.3 ? 1.6 : 0,
          delay: Math.random() * 0.08,
        }
      })
      setPetals(prev => [...prev, ...items])
      const ids = new Set(items.map(i => i.id))
      setTimeout(() => {
        setPetals(prev => prev.filter(p => !ids.has(p.id)))
      }, 2800)
    }

    window.addEventListener('tree-burst', handler)
    return () => window.removeEventListener('tree-burst', handler)
  }, [palette])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 60 }}>
      {petals.map(p => {
        const style = {
          position: 'absolute',
          left: p.x - p.size / 2,
          top: p.y - p.size / 2,
          width: p.size,
          height: p.size,
          animation: `petal-burst ${p.dur}s cubic-bezier(0.16, 0.8, 0.3, 1) ${p.delay}s forwards`,
          filter: p.blur > 0 ? `blur(${p.blur}px)` : 'none',
          '--tx': `${p.tx}px`,
          '--ty': `${p.ty}px`,
          '--rot': `${p.rot}deg`,
        } as CSSProperties
        return (
          <div key={p.id} style={style}>
            <svg viewBox="0 0 24 24" width="100%" height="100%">
              <path
                d="M12 2C9 5 6 8 6 12C6 17 9 21 12 22C15 21 18 17 18 12C18 8 15 5 12 2Z"
                fill={p.color}
              />
              <path
                d="M12 5C10.55 7.59 9.05 10.05 9.5 12.5C10 15.5 12 19 12 19C12 19 14 15.5 14.5 12.5C14.95 10.05 13.45 7.59 12 5Z"
                fill="rgba(255,255,255,0.3)"
              />
            </svg>
          </div>
        )
      })}
    </div>
  )
}
