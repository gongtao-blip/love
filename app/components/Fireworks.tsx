'use client'

import { useEffect, useRef } from 'react'

type RGB = readonly [number, number, number]
type BurstKind = 'peony' | 'willow' | 'ring' | 'heart' | 'finale'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: RGB
  size: number
  gravity: number
  drag: number
  twinkle: boolean
}

interface Rocket {
  x: number
  y: number
  tx: number
  ty: number
  vx: number
  vy: number
  kind: BurstKind
  color: RGB
}

const PALETTE: readonly RGB[] = [
  [255, 105, 180],
  [255, 158, 196],
  [255, 233, 168],
  [255, 215, 100],
  [201, 160, 255],
  [255, 255, 255],
]

function rand(a: number, b: number): number {
  return a + Math.random() * (b - a)
}

function pick(arr: readonly RGB[]): RGB {
  return arr[(Math.random() * arr.length) | 0]
}

export function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const launchRef = useRef<(() => void) | null>(null)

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

    const particles: Particle[] = []
    const rockets: Rocket[] = []
    let raf: number | null = null
    let mounted = true
    const timers: number[] = []

    // ---- Fireworks audio (Web Audio synthesized: whoosh / boom / crackle) ----
    let audioCtx: AudioContext | null = null
    let noiseBuf: AudioBuffer | null = null

    const ensureAudio = (): AudioContext | null => {
      if (!audioCtx) {
        const AC =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!AC) return null
        audioCtx = new AC()
        const len = Math.floor(audioCtx.sampleRate * 1.2)
        noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate)
        const data = noiseBuf.getChannelData(0)
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
      }
      if (audioCtx.state === 'suspended') void audioCtx.resume()
      return audioCtx
    }

    const playWhoosh = (ac: AudioContext) => {
      const t = ac.currentTime
      const osc = ac.createOscillator()
      const g = ac.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(300, t)
      osc.frequency.exponentialRampToValueAtTime(1200, t + 0.5)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.028, t + 0.08)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55)
      osc.connect(g)
      g.connect(ac.destination)
      osc.start(t)
      osc.stop(t + 0.6)
    }

    const playBoom = (ac: AudioContext, big = false) => {
      const t = ac.currentTime
      const osc = ac.createOscillator()
      const g = ac.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(big ? 150 : 130, t)
      osc.frequency.exponentialRampToValueAtTime(big ? 34 : 44, t + 0.5)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(big ? 0.2 : 0.14, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + (big ? 0.8 : 0.6))
      osc.connect(g)
      g.connect(ac.destination)
      osc.start(t)
      osc.stop(t + 0.85)
      if (noiseBuf) {
        const src = ac.createBufferSource()
        src.buffer = noiseBuf
        const lp = ac.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = big ? 1200 : 1700
        const ng = ac.createGain()
        ng.gain.setValueAtTime(0.0001, t)
        ng.gain.exponentialRampToValueAtTime(big ? 0.16 : 0.1, t + 0.015)
        ng.gain.exponentialRampToValueAtTime(0.0001, t + (big ? 0.6 : 0.42))
        src.connect(lp)
        lp.connect(ng)
        ng.connect(ac.destination)
        src.start(t)
        src.stop(t + 0.65)
      }
      const count = (big ? 16 : 10) + Math.floor(Math.random() * 5)
      for (let i = 0; i < count; i++) {
        const ct = t + 0.12 + Math.random() * (big ? 1.0 : 0.75)
        const co = ac.createOscillator()
        const cg = ac.createGain()
        co.type = 'triangle'
        co.frequency.value = 1100 + Math.random() * 1900
        cg.gain.setValueAtTime(0.0001, ct)
        cg.gain.exponentialRampToValueAtTime(0.026, ct + 0.005)
        cg.gain.exponentialRampToValueAtTime(0.0001, ct + 0.06)
        co.connect(cg)
        cg.connect(ac.destination)
        co.start(ct)
        co.stop(ct + 0.08)
      }
    }

    const push = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      color: RGB,
      maxLife: number,
      size: number,
      gravity: number,
      drag: number,
      twinkle = false
    ) => {
      particles.push({
        x,
        y,
        vx,
        vy,
        life: 0,
        maxLife,
        color,
        size,
        gravity,
        drag,
        twinkle,
      })
    }

    const explode = (x: number, y: number, kind: BurstKind, color: RGB) => {
      // flash core
      push(x, y, 0, 0, [255, 255, 255], 12, 26, 0, 1, false)
      push(x, y, 0, 0, color, 16, 44, 0, 1, false)

      if (kind === 'peony' || kind === 'finale') {
        const n = kind === 'finale' ? 150 : 112
        for (let i = 0; i < n; i++) {
          const a = (Math.PI * 2 * i) / n + rand(-0.04, 0.04)
          const sp = rand(2.4, 4.6)
          const c = Math.random() < 0.22 ? pick(PALETTE) : color
          push(
            x,
            y,
            Math.cos(a) * sp,
            Math.sin(a) * sp,
            c,
            rand(46, 74),
            rand(1.1, 2.2),
            0.035,
            0.965,
            Math.random() < 0.35
          )
        }
        for (let i = 0; i < 26; i++) {
          const a = Math.random() * Math.PI * 2
          const sp = rand(0.4, 1.6)
          push(x, y, Math.cos(a) * sp, Math.sin(a) * sp, [255, 255, 255], rand(50, 90), rand(0.8, 1.4), 0.02, 0.98, true)
        }
        if (kind === 'finale') {
          for (let i = 0; i < 72; i++) {
            const a = (Math.PI * 2 * i) / 72
            push(x, y, Math.cos(a) * 3.6, Math.sin(a) * 3.6 * 0.66, pick(PALETTE), rand(50, 70), 1.6, 0.03, 0.96, false)
          }
        }
      } else if (kind === 'willow') {
        for (let i = 0; i < 92; i++) {
          const a = (Math.PI * 2 * i) / 92 + rand(-0.05, 0.05)
          const sp = rand(1.4, 3.0)
          const c: RGB = Math.random() < 0.4 ? [255, 215, 120] : color
          push(
            x,
            y,
            Math.cos(a) * sp,
            Math.sin(a) * sp - 0.4,
            c,
            rand(88, 132),
            rand(1.0, 1.9),
            0.05,
            0.982,
            Math.random() < 0.3
          )
        }
      } else if (kind === 'ring') {
        for (let i = 0; i < 76; i++) {
          const a = (Math.PI * 2 * i) / 76
          const sp = 3.8 + rand(-0.18, 0.18)
          push(x, y, Math.cos(a) * sp, Math.sin(a) * sp * 0.68, i % 6 === 0 ? [255, 255, 255] : color, rand(50, 66), rand(1.3, 2.1), 0.03, 0.955, true)
        }
        for (let i = 0; i < 22; i++) {
          const a = Math.random() * Math.PI * 2
          const sp = rand(0.3, 1.2)
          push(x, y, Math.cos(a) * sp, Math.sin(a) * sp, [255, 255, 255], rand(40, 80), 1.0, 0.015, 0.98, true)
        }
      } else {
        // heart shape firework
        for (let i = 0; i < 96; i++) {
          const t = (Math.PI * 2 * i) / 96
          const hx = 16 * Math.pow(Math.sin(t), 3)
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
          const k = 0.235 * rand(0.94, 1.06)
          const c: RGB = i % 9 === 0 ? [255, 255, 255] : i % 7 === 0 ? [255, 215, 100] : color
          push(x, y, hx * k, hy * k, c, rand(62, 88), rand(1.4, 2.3), 0.025, 0.958, Math.random() < 0.4)
        }
        for (let i = 0; i < 30; i++) {
          const a = Math.random() * Math.PI * 2
          const sp = rand(0.3, 1.5)
          push(x, y, Math.cos(a) * sp, Math.sin(a) * sp, pick(PALETTE), rand(50, 90), rand(0.9, 1.5), 0.02, 0.98, true)
        }
      }
    }

    const spawnRocket = (tx: number, ty: number, kind: BurstKind, color: RGB) => {
      const sx = tx + rand(-W * 0.15, W * 0.15)
      const sy = H + 8
      const frames = rand(40, 52)
      rockets.push({
        x: sx,
        y: sy,
        tx,
        ty,
        vx: (tx - sx) / frames,
        vy: (ty - sy) / frames,
        kind,
        color,
      })
      if (audioCtx) playWhoosh(audioCtx)
    }

    const loop = () => {
      if (!mounted) return
      // fade previous frame (keeps trails soft on transparent canvas)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.2)'
      ctx.fillRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'lighter'

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.x += r.vx
        r.y += r.vy
        // trail sparks
        push(r.x, r.y, rand(-0.4, 0.4), rand(0.1, 0.9), [255, 224, 180], rand(12, 20), rand(0.9, 1.6), 0.01, 0.94)
        // bright rocket head
        ctx.fillStyle = 'rgba(255,246,226,0.95)'
        ctx.beginPath()
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2)
        ctx.fill()
        if (r.y <= r.ty) {
          explode(r.tx, r.ty, r.kind, r.color)
          if (audioCtx) {
            if (audioCtx.state === 'suspended') void audioCtx.resume()
            playBoom(audioCtx, r.kind === 'finale')
          }
          rockets.splice(i, 1)
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.vy += p.gravity
        p.vx *= p.drag
        p.vy *= p.drag
        p.life += 1
        const remain = 1 - p.life / p.maxLife
        if (remain <= 0) {
          particles.splice(i, 1)
          continue
        }
        let alpha = remain * remain
        if (p.twinkle) alpha *= 0.65 + 0.35 * Math.sin(p.life * 0.7 + i)
        ctx.fillStyle = `rgba(${p.color[0]},${p.color[1]},${p.color[2]},${Math.max(0, alpha)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }

      if (rockets.length > 0 || particles.length > 0) {
        raf = requestAnimationFrame(loop)
      } else {
        raf = null
        ctx.globalCompositeOperation = 'source-over'
        ctx.clearRect(0, 0, W, H)
      }
    }

    const ensureLoop = () => {
      if (raf === null) {
        raf = requestAnimationFrame(loop)
      }
    }

    launchRef.current = () => {
      ensureAudio()
      const w = W
      const h = H
      spawnRocket(w * 0.24, h * 0.3, 'peony', PALETTE[0])
      spawnRocket(w * 0.76, h * 0.24, 'peony', PALETTE[2])
      ensureLoop()
      const schedule: readonly (readonly [number, () => void])[] = [
        [340, () => spawnRocket(w * 0.5, h * 0.3, 'ring', PALETTE[4])],
        [700, () => spawnRocket(w * 0.33, h * 0.4, 'willow', PALETTE[1])],
        [1000, () => spawnRocket(w * 0.67, h * 0.38, 'willow', PALETTE[3])],
        [1380, () => spawnRocket(w * 0.5, h * 0.44, 'heart', PALETTE[0])],
        [1780, () => spawnRocket(w * 0.5, h * 0.27, 'finale', PALETTE[0])],
      ]
      schedule.forEach(([delay, fn], idx) => {
        const id = window.setTimeout(() => {
          if (!mounted) return
          fn()
          ensureLoop()
          if (idx === schedule.length - 1) {
            // nothing else
          }
        }, delay)
        timers.push(id)
      })
    }

    return () => {
      mounted = false
      window.removeEventListener('resize', resize)
      if (raf !== null) cancelAnimationFrame(raf)
      timers.forEach(t => clearTimeout(t))
      if (audioCtx) {
        void audioCtx.close()
        audioCtx = null
      }
      launchRef.current = null
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 150 }} />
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
