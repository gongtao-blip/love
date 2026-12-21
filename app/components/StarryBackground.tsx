'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

interface Star {
  readonly id: number
  readonly x: number
  readonly y: number
  readonly size: number
  readonly opacity: number
  readonly animDuration: number
  readonly animDelay: number
  readonly glint: boolean
}

interface StarDust {
  readonly id: number
  readonly x: number
  readonly y: number
  readonly size: number
  readonly opacity: number
  readonly dur: number
  readonly delay: number
}

interface ShootingStar {
  readonly id: number
  readonly x: number
  readonly y: number
  readonly delay: number
  readonly duration: number
}

interface HeroStar {
  readonly id: number
  readonly x: number
  readonly y: number
  readonly size: number
  readonly dur: number
  readonly delay: number
  readonly hue: string
}

interface Bokeh {
  readonly id: number
  readonly left: number
  readonly size: number
  readonly dur: number
  readonly delay: number
  readonly dx: number
}

export function StarryBackground() {
  const layerRef = useRef<HTMLDivElement | null>(null)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    setCompact(window.matchMedia('(max-width: 820px)').matches)
  }, [])

  const stars = useMemo<readonly Star[]>(() => {
    const result: Star[] = []
    let s = 42
    const rng = () => {
      s = (s * 16807) % 2147483647
      return s / 2147483647
    }
    for (let i = 0; i < 96; i++) {
      result.push({
        id: i,
        x: rng() * 100,
        y: rng() * 100,
        size: 0.5 + rng() * 2.0,
        opacity: 0.28 + rng() * 0.72,
        animDuration: 1.4 + rng() * 3.2,
        animDelay: rng() * 4,
        glint: i % 14 === 0,
      })
    }
    return result
  }, [])

  const starDust = useMemo<readonly StarDust[]>(() => {
    const result: StarDust[] = []
    let s = 777
    const rng = () => {
      s = (s * 16807) % 2147483647
      return s / 2147483647
    }
    for (let i = 0; i < 36; i++) {
      const t = rng()
      const x = t * 100
      const baseY = 62 - 28 * t
      const y = baseY + (rng() - 0.5) * 14
      result.push({
        id: i,
        x,
        y,
        size: 0.8 + rng() * 1.4,
        opacity: 0.25 + rng() * 0.55,
        dur: 1.8 + rng() * 2.6,
        delay: rng() * 4,
      })
    }
    return result
  }, [])

  const heroStars = useMemo<readonly HeroStar[]>(
    () => [
      { id: 0, x: 16, y: 12, size: 3.2, dur: 3.4, delay: 0.4, hue: '255, 240, 220' },
      { id: 1, x: 84, y: 9, size: 2.8, dur: 4.1, delay: 1.7, hue: '255, 220, 240' },
      { id: 2, x: 68, y: 34, size: 2.4, dur: 2.9, delay: 2.6, hue: '220, 220, 255' },
      { id: 3, x: 32, y: 42, size: 2.6, dur: 3.7, delay: 0.9, hue: '255, 235, 210' },
      { id: 4, x: 52, y: 8, size: 2.2, dur: 2.6, delay: 3.3, hue: '255, 225, 245' },
    ],
    []
  )

  const shootingStars = useMemo<readonly ShootingStar[]>(
    () => [
      { id: 0, x: 8, y: 4, delay: 3, duration: 1.4 },
      { id: 1, x: 34, y: 10, delay: 10, duration: 1.8 },
      { id: 2, x: 62, y: 16, delay: 18, duration: 1.5 },
      { id: 3, x: 18, y: 24, delay: 26, duration: 2.0 },
    ],
    []
  )

  const bokeh = useMemo<readonly Bokeh[]>(() => {
    const result: Bokeh[] = []
    let s = 313
    const rng = () => {
      s = (s * 16807) % 2147483647
      return s / 2147483647
    }
    for (let i = 0; i < 8; i++) {
      result.push({
        id: i,
        left: rng() * 100,
        size: 4 + rng() * 6,
        dur: 16 + rng() * 14,
        delay: rng() * 16,
        dx: (rng() - 0.5) * 60,
      })
    }
    return result
  }, [])

  useEffect(() => {
    let raf = 0
    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2
      const y = (e.clientY / window.innerHeight - 0.5) * 2
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (layerRef.current) {
          layerRef.current.style.transform = `translate3d(${x * -16}px, ${y * -10}px, 0)`
        }
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ zIndex: 0 }}>
      {/* Night sky gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #04060f 0%, #0a0c20 42%, #120e28 74%, #170f30 100%)',
        }}
      />

      {/* Horizon glow behind tree (soft radial gradient, no blur filter) */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: '50%',
          bottom: '-22%',
          width: '130vw',
          height: '62vh',
          transform: 'translateX(-50%)',
          background:
            'radial-gradient(ellipse at center, rgba(255,105,180,0.22) 0%, rgba(160,80,255,0.13) 34%, rgba(120,60,220,0.05) 55%, transparent 72%)',
        }}
      />

      <div
        ref={layerRef}
        className="absolute"
        style={{ inset: '-24px', transition: 'transform 0.5s ease-out', willChange: 'transform' }}
      >
        {/* Aurora ribbons (radial gradients, animated transforms only) */}
        <div
          className="absolute pointer-events-none"
          style={{
            left: '-14%',
            top: '2%',
            width: '56vw',
            height: '26vh',
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at 40% 50%, rgba(120,90,255,0.14) 0%, rgba(255,120,210,0.09) 38%, rgba(120,90,255,0.03) 62%, transparent 78%)',
            animation: 'aurora-drift 30s ease-in-out infinite alternate',
            willChange: 'transform',
          }}
        />
        <div
          className="absolute pointer-events-none"
          style={{
            display: compact ? 'none' : undefined,
            right: '-16%',
            top: '10%',
            width: '52vw',
            height: '24vh',
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at 60% 50%, rgba(255,140,190,0.11) 0%, rgba(120,200,255,0.08) 40%, rgba(255,140,190,0.03) 65%, transparent 78%)',
            animation: 'aurora-drift 38s ease-in-out -8s infinite alternate-reverse',
            willChange: 'transform',
          }}
        />

        {/* Milky Way band (soft linear gradient, no blur filter) */}
        <div
          className="absolute pointer-events-none"
          style={{
            left: '-20%',
            top: '0%',
            width: '140%',
            height: '46%',
            transform: 'rotate(-17deg)',
            background:
              'linear-gradient(180deg, transparent 0%, rgba(110,80,225,0.07) 22%, rgba(255,170,225,0.14) 44%, rgba(225,205,255,0.16) 50%, rgba(255,170,225,0.14) 56%, rgba(110,80,225,0.07) 78%, transparent 100%)',
          }}
        />
        <div
          className="absolute pointer-events-none"
          style={{
            left: '-10%',
            top: '12%',
            width: '120%',
            height: '9%',
            transform: 'rotate(-17deg)',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,225,240,0.10) 28%, rgba(225,200,255,0.16) 50%, rgba(255,225,240,0.10) 72%, transparent 100%)',
          }}
        />

        {/* nebula glows */}
        <div
          className="absolute pointer-events-none"
          style={{
            width: '62vw',
            height: '58vh',
            top: '8%',
            left: '16%',
            background:
              'radial-gradient(ellipse, rgba(130,45,195,0.16) 0%, rgba(80,20,140,0.07) 40%, transparent 70%)',
          }}
        />
        <div
          className="absolute pointer-events-none"
          style={{
            width: '50vw',
            height: '50vh',
            top: '30%',
            right: '8%',
            background:
              'radial-gradient(ellipse, rgba(210,70,150,0.12) 0%, rgba(140,30,80,0.06) 40%, transparent 70%)',
          }}
        />

        {/* Moon halo + crescent */}
        <div
          className="absolute"
          style={{
            top: '7%',
            right: '12%',
            width: '76px',
            height: '76px',
            animation: 'glow-pulse 4.5s ease-in-out infinite',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '-26px',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255,236,180,0.34) 0%, rgba(255,228,181,0.13) 42%, transparent 70%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background:
                'radial-gradient(circle at 35% 35%, #FFF8DC 0%, #FFE4B5 40%, #DEB887 80%)',
              boxShadow:
                '0 0 34px 12px rgba(255,248,220,0.34), 0 0 70px 24px rgba(255,228,181,0.17)',
            }}
          />
          <div
            className="absolute"
            style={{
              top: '-4px',
              left: '17px',
              width: '66px',
              height: '66px',
              borderRadius: '50%',
              background: '#0a0d28',
            }}
          />
        </div>

        {/* Soft clouds drifting near moon (radial gradients) */}
        <div
          className="absolute pointer-events-none"
          style={{
            display: compact ? 'none' : undefined,
            top: '16%',
            left: '50%',
            width: '44vw',
            maxWidth: '420px',
            height: '70px',
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at center, rgba(190,180,255,0.16) 0%, rgba(190,180,255,0.06) 45%, transparent 72%)',
            animation: 'cloud-drift 70s ease-in-out infinite alternate',
            willChange: 'transform',
          }}
        />

        {/* Star dust along milky way */}
        {(compact ? starDust.slice(0, 12) : starDust).map(d => (
          <div
            key={`duststar-${d.id}`}
            className="star-twinkle"
            style={{
              position: 'absolute',
              left: `${d.x}%`,
              top: `${d.y}%`,
              width: `${d.size}px`,
              height: `${d.size}px`,
              borderRadius: '50%',
              background: 'rgba(255,245,250,0.9)',
              opacity: d.opacity,
              animationDuration: `${d.dur}s`,
              animationDelay: `${d.delay}s`,
            }}
          />
        ))}

        {/* Stars */}
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {(compact ? stars.slice(0, 40) : stars).map(star => (
            <circle
              key={star.id}
              cx={`${star.x}%`}
              cy={`${star.y}%`}
              r={star.size}
              fill="white"
              opacity={star.opacity}
              className={compact && star.id % 3 !== 0 ? undefined : 'star-twinkle'}
              style={{
                animationDuration: `${star.animDuration}s`,
                animationDelay: `${star.animDelay}s`,
              }}
            />
          ))}
        </svg>

        {/* Hero stars with soft glow */}
        {(compact ? heroStars.slice(0, 4) : heroStars).map(h => (
          <div
            key={`hero-${h.id}`}
            className="star-twinkle"
            style={{
              position: 'absolute',
              left: `${h.x}%`,
              top: `${h.y}%`,
              width: `${h.size}px`,
              height: `${h.size}px`,
              marginLeft: `${-h.size / 2}px`,
              marginTop: `${-h.size / 2}px`,
              borderRadius: '50%',
              background: `rgb(${h.hue})`,
              boxShadow: `0 0 8px 2px rgba(${h.hue},0.9), 0 0 22px 6px rgba(${h.hue},0.4)`,
              animationDuration: `${h.dur}s`,
              animationDelay: `${h.delay}s`,
            }}
          />
        ))}

        {/* Star glints (cross sparkles) */}
        {stars
          .filter(star => star.glint)
          .slice(0, compact ? 4 : 20)
          .map(star => (
            <div
              key={`glint-${star.id}`}
              className="star-glint"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                animationDuration: `${star.animDuration + 1}s`,
                animationDelay: `${star.animDelay}s`,
              }}
            />
          ))}

        {/* Shooting stars */}
        {(compact ? shootingStars.slice(0, 2) : shootingStars).map(s => (
          <div
            key={s.id}
            className="shooting-star"
            style={{
              position: 'absolute',
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: '170px',
              height: '1.6px',
              borderRadius: '999px',
              background:
                'linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.6) 35%, transparent 100%)',
              transform: 'rotate(28deg)',
              transformOrigin: 'left center',
              opacity: 0,
              animation: `shooting-star ${s.duration}s ease-in ${s.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Floating bokeh dust */}
      {(compact ? bokeh.slice(0, 4) : bokeh).map(b => (
        <div
          key={`bokeh-${b.id}`}
          className="pointer-events-none"
          style={
            {
              position: 'absolute',
              left: `${b.left}%`,
              bottom: '-4vh',
              width: `${b.size}px`,
              height: `${b.size}px`,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255,215,235,0.9) 0%, rgba(255,170,220,0.35) 50%, transparent 78%)',
              opacity: 0,
              animation: `dust-rise ${b.dur}s linear ${b.delay}s infinite`,
              '--dx': `${b.dx}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
