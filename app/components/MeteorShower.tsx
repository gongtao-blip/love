'use client'

import { useEffect, useRef, useState } from 'react'
import { CONFIG } from '@/lib/config'

interface Meteor {
  x: number
  y: number
  vx: number
  vy: number
  len: number
  width: number
  life: number
  maxLife: number
  hue: number
  light: number
}

interface Sparkle {
  x: number
  y: number
  life: number
  maxLife: number
  size: number
  hue: number
}

function rand(a: number, b: number) {
  return a + Math.random() * (b - a)
}

export function MeteorShower() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const launchRef = useRef<(() => void) | null>(null)
  const timersRef = useRef<number[]>([])
  const textTimersRef = useRef<number[]>([])
  const [showText, setShowText] = useState(false)

  useEffect(() => {
    const onGreeting = (e: Event) => {
      const src = (e as CustomEvent<string>).detail
      if (src !== 'meteor') {
        textTimersRef.current.forEach(t => window.clearTimeout(t))
        textTimersRef.current = []
        setShowText(false)
      }
    }
    window.addEventListener('greeting-start', onGreeting)
    return () => {
      window.removeEventListener('greeting-start', onGreeting)
      timersRef.current.forEach(t => window.clearTimeout(t))
      textTimersRef.current.forEach(t => window.clearTimeout(t))
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let W = window.innerWidth
    let H = window.innerHeight
    const resize = () => {
      W = window.innerWidth
      H = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = W * dpr
      canvas.height = H * dpr
      canvas.style.width = `${W}px`
      canvas.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const meteors: Meteor[] = []
    const sparkles: Sparkle[] = []
    let raf: number | null = null
    let mounted = true
    let audioCtx: AudioContext | null = null

    const ensureAudio = () => {
      if (!audioCtx) {
        const AC =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!AC) return
        audioCtx = new AC()
      }
      if (audioCtx.state === 'suspended') void audioCtx.resume()
    }

    const playShimmer = () => {
      if (!audioCtx) return
      const ac = audioCtx
      const notes = [1046.5, 1318.5, 1568.0, 1975.5, 2349.3, 1975.5]
      notes.forEach((f, i) => {
        const t = ac.currentTime + i * 0.12
        const o = ac.createOscillator()
        const g = ac.createGain()
        o.type = 'sine'
        o.frequency.value = f
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.03, t + 0.02)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
        o.connect(g)
        g.connect(ac.destination)
        o.start(t)
        o.stop(t + 0.55)
      })
    }

    const spawnMeteor = () => {
      const S = Math.max(0.7, Math.min(W, H) / 600)
      const startX = rand(W * 0.1, W * 1.08)
      const startY = rand(-H * 0.12, H * 0.32)
      const angle = Math.PI * (0.72 + rand(-0.04, 0.04))
      const speed = rand(9, 16) * S
      const hues = [45, 30, 340, 200, 48]
      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: rand(90, 180) * S,
        width: rand(1.2, 2.4),
        life: 0,
        maxLife: rand(45, 75),
        hue: hues[(Math.random() * hues.length) | 0],
        light: rand(78, 95),
      })
    }

    const loop = () => {
      if (!mounted) return
      ctx.clearRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]
        m.x += m.vx
        m.y += m.vy
        m.life += 1
        const remain = 1 - m.life / m.maxLife
        if (remain <= 0 || m.x < -240 || m.y > H + 240) {
          meteors.splice(i, 1)
          continue
        }
        const fadeIn = Math.min(1, m.life / 6)
        const alpha = remain * fadeIn
        const dist = Math.hypot(m.vx, m.vy) || 1
        const tx = m.x - (m.vx / dist) * m.len
        const ty = m.y - (m.vy / dist) * m.len
        const grd = ctx.createLinearGradient(m.x, m.y, tx, ty)
        grd.addColorStop(0, `hsla(${m.hue},100%,${m.light}%,${alpha})`)
        grd.addColorStop(0.25, `hsla(${m.hue},100%,78%,${alpha * 0.7})`)
        grd.addColorStop(1, `hsla(${m.hue},100%,70%,0)`)
        ctx.strokeStyle = grd
        ctx.lineWidth = m.width * 1.2
        ctx.beginPath()
        ctx.moveTo(m.x, m.y)
        ctx.lineTo(tx, ty)
        ctx.stroke()

        ctx.fillStyle = `hsla(${m.hue},100%,90%,${alpha * 0.35})`
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.width * 4.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = `rgba(255,252,240,${alpha})`
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.width, 0, Math.PI * 2)
        ctx.fill()

        if (m.life % 4 === 0 && sparkles.length < 90) {
          sparkles.push({
            x: m.x + rand(-6, 6),
            y: m.y + rand(-6, 6),
            life: 0,
            maxLife: rand(25, 50),
            size: rand(0.8, 1.8),
            hue: m.hue,
          })
        }
      }

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i]
        s.life += 1
        const remain = 1 - s.life / s.maxLife
        if (remain <= 0) {
          sparkles.splice(i, 1)
          continue
        }
        const a = remain * (0.55 + 0.45 * Math.sin(s.life * 0.9 + i))
        ctx.fillStyle = `hsla(${s.hue},100%,88%,${Math.max(0, a)})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
        ctx.fill()
      }

      if (meteors.length > 0 || sparkles.length > 0) {
        raf = requestAnimationFrame(loop)
      } else {
        raf = null
        ctx.globalCompositeOperation = 'source-over'
        ctx.clearRect(0, 0, W, H)
      }
    }

    const ensureLoop = () => {
      if (raf === null) raf = requestAnimationFrame(loop)
    }

    launchRef.current = () => {
      ensureAudio()
      playShimmer()
      const compact = window.matchMedia('(max-width: 820px)').matches
      const total = compact ? 26 : 42
      for (let i = 0; i < total; i++) {
        const delay = i * (compact ? 150 : 95) + Math.random() * 60
        const id = window.setTimeout(() => {
          if (!mounted) return
          spawnMeteor()
          ensureLoop()
        }, delay)
        timersRef.current.push(id)
      }
      ensureLoop()
    }

    return () => {
      mounted = false
      window.removeEventListener('resize', resize)
      if (raf !== null) cancelAnimationFrame(raf)
      if (audioCtx) {
        void audioCtx.close()
        audioCtx = null
      }
    }
  }, [])

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    window.dispatchEvent(new CustomEvent('greeting-start', { detail: 'meteor' }))
    timersRef.current.forEach(t => window.clearTimeout(t))
    timersRef.current = []
    textTimersRef.current.forEach(t => window.clearTimeout(t))
    textTimersRef.current = []
    setShowText(false)
    launchRef.current?.()
    textTimersRef.current = [
      window.setTimeout(() => setShowText(true), 900),
      window.setTimeout(() => setShowText(false), 7200),
    ]
  }

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 148 }} />
      <button
        type="button"
        onClick={handleClick}
        className="glass-btn fixed top-4 left-4"
        style={{ zIndex: 200 }}
        aria-label="下流星雨"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 3l1 2.8 2.8 1-2.8 1L14 10.6l-1-2.8-2.8-1 2.8-1z" />
          <path d="M4.5 19.5l6-6M9.5 20l4.2-4.2M3.8 13.8l2.4-2.4" />
        </svg>
      </button>

      {showText && (
        <div
          className="fixed inset-0 flex items-center justify-center pointer-events-none"
          style={{ zIndex: 165 }}
        >
          <div className="meteor-greeting">
            <p className="font-hand meteor-greeting-main">我爱你</p>
            <p className="meteor-greeting-sub">
              {CONFIG.partner1} ❤ {CONFIG.partner2}
            </p>
          </div>
        </div>
      )}
    </>
  )
}
