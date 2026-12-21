'use client'

import { useEffect, useRef } from 'react'

interface FireworkParticle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

const COLORS = ['#FF69B4', '#FFD1DC', '#FFE9A8', '#C9A0FF', '#FFFFFF', '#FF1493', '#FFD700'] as const

export function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const particlesRef = useRef<FireworkParticle[]>([])
  const rafRef = useRef<number | null>(null)
  const launchRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      const ps = particlesRef.current
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.035
        p.vx *= 0.985
        p.vy *= 0.985
        p.life += 1
        const alpha = Math.max(0, 1 - p.life / p.maxLife)
        if (alpha <= 0) {
          ps.splice(i, 1)
          continue
        }
        ctx.globalAlpha = alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      if (ps.length > 0) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      }
    }

    const burst = (cx: number, cy: number) => {
      const count = 70
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.25
        const speed = 1.6 + Math.random() * 3.4
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 46 + Math.random() * 26,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          size: 1.2 + Math.random() * 1.8,
        })
      }
      if (rafRef.current === null) rafRef.current = requestAnimationFrame(tick)
    }

    launchRef.current = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      const pts: readonly (readonly [number, number])[] = [
        [w * 0.25, h * 0.28],
        [w * 0.72, h * 0.22],
        [w * 0.5, h * 0.34],
        [w * 0.38, h * 0.18],
        [w * 0.62, h * 0.3],
      ]
      pts.forEach((p, idx) => {
        setTimeout(() => burst(p[0], p[1]), idx * 350)
      })
    }

    return () => {
      window.removeEventListener('resize', resize)
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      launchRef.current = null
    }
  }, [])

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex: 150 }}
      />
      <button
        type="button"
        onClick={e => {
          e.stopPropagation()
          launchRef.current?.()
        }}
        className="fixed bottom-6 left-6 w-14 h-14 rounded-full flex items-center justify-center text-2xl"
        style={{
          zIndex: 200,
          background: 'rgba(255, 255, 255, 0.16)',
          border: '1px solid rgba(255, 183, 197, 0.6)',
          boxShadow: '0 0 18px rgba(255, 105, 180, 0.35)',
          backdropFilter: 'blur(6px)',
        }}
        aria-label="放烟花"
      >
        🎆
      </button>
    </>
  )
}
