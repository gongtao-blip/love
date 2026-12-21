'use client'

import { useEffect, useRef, useState } from 'react'

type BurstKind = 'peony' | 'willow' | 'ring' | 'heart' | 'finale'

interface Spark {
  x: number
  y: number
  px: number
  py: number
  vx: number
  vy: number
  life: number
  maxLife: number
  hue: number
  sat: number
  light: number
  size: number
  gravity: number
  drag: number
  twinkle: boolean
}

interface Flash {
  x: number
  y: number
  hue: number
  life: number
  maxLife: number
  maxR: number
}

interface Rocket {
  x: number
  y: number
  px: number
  py: number
  tx: number
  ty: number
  vx: number
  vy: number
  kind: BurstKind
  hue: number
}

function rand(a: number, b: number): number {
  return a + Math.random() * (b - a)
}

export function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const launchRef = useRef<(() => void) | null>(null)
  const [greetShow, setGreetShow] = useState(false)
  const greetTimers = useRef<number[]>([])

  useEffect(() => {
    const onGreeting = (e: Event) => {
      const src = (e as CustomEvent<string>).detail
      if (src !== 'fireworks') {
        greetTimers.current.forEach(t => window.clearTimeout(t))
        greetTimers.current = []
        setGreetShow(false)
      }
    }
    window.addEventListener('greeting-start', onGreeting)
    return () => {
      window.removeEventListener('greeting-start', onGreeting)
      greetTimers.current.forEach(t => window.clearTimeout(t))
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

    const sparks: Spark[] = []
    const flashes: Flash[] = []
    const rockets: Rocket[] = []
    let raf: number | null = null
    let mounted = true
    let frame = 0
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
      g.gain.exponentialRampToValueAtTime(0.026, t + 0.08)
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
        cg.gain.exponentialRampToValueAtTime(0.024, ct + 0.005)
        cg.gain.exponentialRampToValueAtTime(0.0001, ct + 0.06)
        co.connect(cg)
        cg.connect(ac.destination)
        co.start(ct)
        co.stop(ct + 0.08)
      }
    }

    const scale = () => Math.max(0.55, Math.min(W, H) / 600)

    const addSpark = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      hue: number,
      sat: number,
      light: number,
      maxLife: number,
      size: number,
      gravity: number,
      drag: number,
      twinkle = false
    ) => {
      if (sparks.length >= 800) return
      sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx,
        vy,
        life: 0,
        maxLife,
        hue,
        sat,
        light,
        size,
        gravity,
        drag,
        twinkle,
      })
    }

    const explode = (x: number, y: number, kind: BurstKind, hue: number) => {
      const S = scale()
      flashes.push({
        x,
        y,
        hue,
        life: 0,
        maxLife: kind === 'finale' ? 12 : 9,
        maxR: (kind === 'finale' ? 150 : 86) * S,
      })

      if (kind === 'peony' || kind === 'finale') {
        const n = kind === 'finale' ? 140 : 100
        for (let i = 0; i < n; i++) {
          const a = (Math.PI * 2 * i) / n + rand(-0.035, 0.035)
          const sp = rand(0.72, 1.05) * (kind === 'finale' ? 5.8 : 5.4) * S
          const roll = Math.random()
          const h = roll < 0.14 ? 44 : hue + rand(-10, 10)
          addSpark(
            x,
            y,
            Math.cos(a) * sp,
            Math.sin(a) * sp,
            h,
            100,
            roll < 0.14 ? 64 : rand(58, 70),
            rand(46, 78),
            rand(1.1, 2.0),
            0.03,
            0.962,
            Math.random() < 0.3
          )
        }
        for (let i = 0; i < 30; i++) {
          const a = Math.random() * Math.PI * 2
          const sp = rand(0.25, 0.62) * 5.2 * S
          addSpark(
            x,
            y,
            Math.cos(a) * sp,
            Math.sin(a) * sp,
            46,
            90,
            78,
            rand(40, 66),
            rand(0.9, 1.5),
            0.02,
            0.97,
            Math.random() < 0.5
          )
        }
        if (kind === 'finale') {
          for (let i = 0; i < 64; i++) {
            const a = (Math.PI * 2 * i) / 64
            addSpark(
              x,
              y,
              Math.cos(a) * 5.0 * S,
              Math.sin(a) * 5.0 * S * 0.7,
              48,
              100,
              66,
              rand(56, 80),
              1.6,
              0.028,
              0.958,
              true
            )
          }
          for (let i = 0; i < 12; i++) {
            const a = Math.random() * Math.PI * 2
            const sp = rand(1.0, 2.6) * S
            addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, 44, 95, 72, rand(80, 120), 1.2, 0.05, 0.985, true)
          }
        }
      } else if (kind === 'willow') {
        for (let i = 0; i < 92; i++) {
          const a = (Math.PI * 2 * i) / 92 + rand(-0.05, 0.05)
          const sp = rand(0.5, 1.0) * 4.6 * S
          const h = i % 3 === 0 ? 44 : hue
          addSpark(
            x,
            y,
            Math.cos(a) * sp,
            Math.sin(a) * sp - 0.3 * S,
            h,
            100,
            66,
            rand(92, 140),
            rand(1.0, 1.7),
            0.052,
            0.981,
            Math.random() < 0.35
          )
        }
      } else if (kind === 'ring') {
        for (let i = 0; i < 84; i++) {
          const a = (Math.PI * 2 * i) / 84
          const sp = (4.9 + rand(-0.12, 0.12)) * S
          const h = i % 6 === 0 ? 48 : hue
          addSpark(
            x,
            y,
            Math.cos(a) * sp,
            Math.sin(a) * sp * 0.68,
            h,
            100,
            i % 6 === 0 ? 72 : 64,
            rand(50, 68),
            rand(1.3, 1.9),
            0.028,
            0.953,
            true
          )
        }
        for (let i = 0; i < 26; i++) {
          const a = Math.random() * Math.PI * 2
          const sp = rand(0.3, 1.3) * S
          addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, 48, 60, 85, rand(40, 80), 1.0, 0.015, 0.98, true)
        }
      } else {
        // heart-shaped firework
        const k = Math.min(W, H) * 0.00055
        for (let i = 0; i < 120; i++) {
          const t = (Math.PI * 2 * i) / 120
          const hx = 16 * Math.pow(Math.sin(t), 3)
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          )
          const jitter = rand(0.95, 1.05)
          const isGold = i % 11 === 0
          const isWhite = i % 7 === 0 && !isGold
          addSpark(
            x,
            y,
            hx * k * jitter,
            hy * k * jitter,
            isGold ? 48 : hue,
            isWhite ? 0 : 100,
            isGold ? 70 : 66,
            rand(66, 96),
            rand(1.5, 2.3),
            0.018,
            0.958,
            Math.random() < 0.4
          )
        }
        for (let i = 0; i < 34; i++) {
          const a = Math.random() * Math.PI * 2
          const sp = rand(0.3, 1.4) * S
          addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, 340, 100, 78, rand(50, 90), rand(0.9, 1.5), 0.018, 0.98, true)
        }
      }

      // lingering glitter dust
      const glitN = kind === 'finale' ? 18 : 12
      for (let i = 0; i < glitN; i++) {
        const a = Math.random() * Math.PI * 2
        const sp = rand(0.25, 1.3) * S
        const gh = Math.random() < 0.3 ? 48 : Math.random() < 0.5 ? 0 : hue
        addSpark(
          x,
          y,
          Math.cos(a) * sp,
          Math.sin(a) * sp,
          gh,
          gh === 0 ? 20 : 100,
          82,
          rand(90, 150),
          rand(0.8, 1.5),
          0.012,
          0.985,
          true
        )
      }
    }

    const spawnRocket = (tx: number, ty: number, kind: BurstKind, hue: number) => {
      const sx = tx + rand(-W * 0.12, W * 0.12)
      const sy = H + 8
      const frames = rand(46, 58)
      rockets.push({
        x: sx,
        y: sy,
        px: sx,
        py: sy,
        tx,
        ty,
        vx: (tx - sx) / frames,
        vy: (ty - sy) / frames,
        kind,
        hue,
      })
      if (audioCtx) playWhoosh(audioCtx)
    }

    const loop = () => {
      if (!mounted) return
      frame += 1
      // soft trail fade on the transparent overlay canvas
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.17)'
      ctx.fillRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'

      // rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.px = r.x
        r.py = r.y
        r.x += r.vx
        r.y += r.vy
        addSpark(
          r.x + rand(-1.2, 1.2),
          r.y,
          rand(-0.25, 0.25),
          rand(0.2, 0.8),
          44,
          80,
          76,
          rand(10, 18),
          rand(0.9, 1.4),
          0.008,
          0.95
        )
        const g = ctx.createLinearGradient(r.px, r.py, r.x, r.y)
        g.addColorStop(0, 'rgba(255,200,150,0)')
        g.addColorStop(1, 'rgba(255,240,210,0.95)')
        ctx.strokeStyle = g
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(r.px, r.py)
        ctx.lineTo(r.x, r.y)
        ctx.stroke()
        ctx.fillStyle = 'rgba(255,220,170,0.28)'
        ctx.beginPath()
        ctx.arc(r.x, r.y, 5.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,250,235,0.95)'
        ctx.beginPath()
        ctx.arc(r.x, r.y, 1.9, 0, Math.PI * 2)
        ctx.fill()

        if (r.y <= r.ty) {
          explode(r.tx, r.ty, r.kind, r.hue)
          if (audioCtx) {
            if (audioCtx.state === 'suspended') void audioCtx.resume()
            playBoom(audioCtx, r.kind === 'finale')
          }
          rockets.splice(i, 1)
        }
      }

      // flash cores
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]
        f.life += 1
        const p = f.life / f.maxLife
        if (p >= 1) {
          flashes.splice(i, 1)
          continue
        }
        const r = f.maxR * (0.25 + 0.75 * p)
        const alpha = (1 - p) * (1 - p) * 0.55
        const grd = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r)
        grd.addColorStop(0, `hsla(${f.hue},100%,88%,${alpha})`)
        grd.addColorStop(0.45, `hsla(${f.hue},100%,72%,${alpha * 0.4})`)
        grd.addColorStop(1, `hsla(${f.hue},100%,60%,0)`)
        ctx.fillStyle = grd
        ctx.beginPath()
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2)
        ctx.fill()
        // shockwave ring
        ctx.strokeStyle = `hsla(${f.hue},100%,80%,${(1 - p) * 0.35})`
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.maxR * (0.35 + 0.9 * p), 0, Math.PI * 2)
        ctx.stroke()
      }

      // sparks (glow pass + bright core pass, drawn as streaks)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.px = s.x
        s.py = s.y
        s.x += s.vx
        s.y += s.vy
        s.vy += s.gravity
        s.vx *= s.drag
        s.vy *= s.drag
        s.life += 1
        const remain = 1 - s.life / s.maxLife
        if (remain <= 0) {
          sparks.splice(i, 1)
          continue
        }
        let alpha = Math.pow(remain, 1.5)
        if (s.twinkle) alpha *= 0.55 + 0.45 * Math.abs(Math.sin(s.life * 0.55 + i))
        if (alpha <= 0.01) continue

        if (s.size >= 1.25 && (sparks.length < 240 || (frame & 1) === 0)) {
          ctx.strokeStyle = `hsla(${s.hue},${s.sat}%,${Math.min(90, s.light + 12)}%,${alpha * 0.22})`
          ctx.lineWidth = s.size * 3.2
          ctx.beginPath()
          ctx.moveTo(s.px, s.py)
          ctx.lineTo(s.x, s.y)
          ctx.stroke()
        }

        const lightCore = Math.min(96, s.light + 18 + remain * 12)
        ctx.strokeStyle = `hsla(${s.hue},${s.sat}%,${lightCore}%,${alpha})`
        ctx.lineWidth = s.size
        ctx.beginPath()
        ctx.moveTo(s.px, s.py)
        ctx.lineTo(s.x, s.y)
        ctx.stroke()
      }

      if (rockets.length > 0 || sparks.length > 0 || flashes.length > 0) {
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
      spawnRocket(w * 0.24, h * 0.3, 'peony', 332)
      spawnRocket(w * 0.76, h * 0.24, 'peony', 268)
      ensureLoop()
      const schedule: readonly (readonly [number, () => void])[] = [
        [560, () => spawnRocket(w * 0.5, h * 0.26, 'ring', 44)],
        [900, () => spawnRocket(w * 0.32, h * 0.4, 'willow', 344)],
        [1180, () => spawnRocket(w * 0.68, h * 0.38, 'willow', 46)],
        [1480, () => spawnRocket(w * 0.5, h * 0.44, 'heart', 332)],
        [1840, () => spawnRocket(w * 0.22, h * 0.22, 'peony', 268)],
        [2080, () => spawnRocket(w * 0.78, h * 0.2, 'peony', 332)],
        [2400, () => spawnRocket(w * 0.5, h * 0.27, 'finale', 332)],
        [2750, () => spawnRocket(w * 0.5, h * 0.36, 'heart', 340)],
      ]
      schedule.forEach(([delay, fn]) => {
        const id = window.setTimeout(() => {
          if (!mounted) return
          fn()
          ensureLoop()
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
          window.dispatchEvent(new CustomEvent('greeting-start', { detail: 'fireworks' }))
          launchRef.current?.()
          greetTimers.current.forEach(t => window.clearTimeout(t))
          setGreetShow(false)
          greetTimers.current = [
            window.setTimeout(() => setGreetShow(true), 3700),
            window.setTimeout(() => setGreetShow(false), 10500),
          ]
        }}
        className="glass-btn fixed top-4 left-4"
        style={{ zIndex: 200 }}
        aria-label="放烟花"
      >
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v3.6M12 17.4V21M3 12h3.6M17.4 12H21M5.6 5.6l2.5 2.5M15.9 15.9l2.5 2.5M18.4 5.6l-2.5 2.5M8.1 15.9l-2.5 2.5" />
          <circle cx="12" cy="12" r="1.8" />
        </svg>
      </button>
      {greetShow && (
        <div
          className="fixed inset-0 flex items-center justify-center pointer-events-none"
          style={{ zIndex: 160 }}
        >
          <div className="xmas-greeting">
            <p className="font-hand xmas-greeting-main">宝宝 圣诞快乐</p>
            <p className="xmas-greeting-sub">MERRY CHRISTMAS</p>
          </div>
        </div>
      )}
    </>
  )
}
