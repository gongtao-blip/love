'use client'

import { useEffect, useMemo, useState } from 'react'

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
  const stars = useMemo<readonly Star[]>(() => {
    const result: Star[] = []
    let s = 42
    const rng = () => {
      s = (s * 16807) % 2147483647
      return s / 2147483647
    }
    for (let i = 0; i < 210; i++) {
      result.push({
        id: i,
        x: rng() * 100,
        y: rng() * 100,
        size: 0.5 + rng() * 2.1,
        opacity: 0.28 + rng() * 0.72,
        animDuration: 1.2 + rng() * 3.4,
        animDelay: rng() * 4,
        glint: i % 12 === 0,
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
    for (let i = 0; i < 90; i++) {
      const t = rng()
      const x = t * 100
      const baseY = 62 - 28 * t
      const y = baseY + (rng() - 0.5) * 14
      result.push({
        id: i,
        x,
        y,
        size: 0.6 + rng() * 1.3,
        opacity: 0.25 + rng() * 0.55,
        dur: 1.6 + rng() * 2.6,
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
      { id: 5, x: 10, y: 33, size: 2.0, dur: 4.4, delay: 2.0, hue: '230, 220, 255' },
    ],
    []
  )

  const shootingStars = useMemo<readonly ShootingStar[]>(
    () => [
      { id: 0, x: 8, y: 4, delay: 3, duration: 1.4 },
      { id: 1, x: 34, y: 10, delay: 9, duration: 1.8 },
      { id: 2, x: 62, y: 16, delay: 16, duration: 1.5 },
      { id: 3, x: 18, y: 24, delay: 24, duration: 2.0 },
      { id: 4, x: 46, y: 6, delay: 31, duration: 1.3 },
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
    for (let i = 0; i < 14; i++) {
      result.push({
        id: i,
        left: rng() * 100,
        size: 3 + rng() * 6,
        dur: 14 + rng() * 14,
        delay: rng() * 16,
        dx: (rng() - 0.5) * 60,
      })
    }
    return result
  }, [])

  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  useEffect(() => {
    let raf = 0
    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2
      const y = (e.clientY / window.innerHeight - 0.5) * 2
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setParallax({ x, y }))
    }
    window.addEventListener('pointermove', onMove)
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
            'linear-gradient(180deg, #050818 0%, #0d0a2c 38%, #190a3a 72%, #220b45 100%)',
        }}
      />

      {/* Horizon glow behind tree */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: '50%',
          bottom: '-18%',
          width: '120vw',
          height: '55vh',
          transform: 'translateX(-50%)',
          background:
            'radial-gradient(ellipse at center, rgba(255,105,180,0.20) 0%, rgba(160,80,255,0.12) 42%, transparent 72%)',
          filter: 'blur(30px)',
        }}
      />

      <div
        className="absolute"
        style={{
          inset: '-24px',
          transform: `translate3d(${parallax.x * -18}px, ${parallax.y * -12}px, 0)`,
          transition: 'transform 0.5s ease-out',
        }}
      >
        {/* Aurora ribbons */}
        <div
          className="absolute pointer-events-none"
          style={{
            left: '-12%',
            top: '6%',
            width: '64vw',
            height: '30vh',
            borderRadius: '50%',
            background:
              'linear-gradient(100deg, rgba(90,70,255,0) 0%, rgba(120,90,255,0.20) 35%, rgba(255,120,210,0.22) 60%, rgba(90,70,255,0) 100%)',
            filter: 'blur(46px)',
            animation: 'aurora-drift 30s ease-in-out infinite alternate',
          }}
        />
        <div
          className="absolute pointer-events-none"
          style={{
            right: '-14%',
            top: '14%',
            width: '58vw',
            height: '26vh',
            borderRadius: '50%',
            background:
              'linear-gradient(260deg, rgba(255,140,190,0) 0%, rgba(255,140,190,0.18) 40%, rgba(120,200,255,0.16) 65%, rgba(120,200,255,0) 100%)',
            filter: 'blur(52px)',
            animation: 'aurora-drift 38s ease-in-out -8s infinite alternate-reverse',
          }}
        />
        <div
          className="absolute pointer-events-none"
          style={{
            left: '10%',
            top: '30%',
            width: '50vw',
            height: '24vh',
            borderRadius: '50%',
            background:
              'linear-gradient(80deg, rgba(180,120,255,0) 0%, rgba(180,120,255,0.14) 45%, rgba(255,160,220,0.14) 70%, rgba(180,120,255,0) 100%)',
            filter: 'blur(60px)',
            animation: 'aurora-drift 44s ease-in-out -16s infinite alternate',
          }}
        />

        {/* Milky Way band */}
        <div
          className="absolute pointer-events-none"
          style={{
            left: '-20%',
            top: '2%',
            width: '140%',
            height: '44%',
            transform: 'rotate(-17deg)',
            background:
              'linear-gradient(180deg, transparent 0%, rgba(110,80,225,0.10) 30%, rgba(255,170,225,0.16) 50%, rgba(110,80,225,0.10) 70%, transparent 100%)',
            filter: 'blur(26px)',
          }}
        />
        <div
          className="absolute pointer-events-none"
          style={{
            left: '-10%',
            top: '12%',
            width: '120%',
            height: '11%',
            transform: 'rotate(-17deg)',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,225,240,0.12) 30%, rgba(225,200,255,0.2) 50%, rgba(255,225,240,0.12) 70%, transparent 100%)',
            filter: 'blur(18px)',
          }}
        />

        {/* Nebula glow effects */}
        <div
          className="absolute"
          style={{
            width: '60vw',
            height: '60vh',
            top: '8%',
            left: '18%',
            background:
              'radial-gradient(ellipse, rgba(130,45,195,0.16) 0%, rgba(80,20,140,0.07) 40%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        <div
          className="absolute"
          style={{
            width: '50vw',
            height: '50vh',
            top: '30%',
            right: '8%',
            background:
              'radial-gradient(ellipse, rgba(210,70,150,0.12) 0%, rgba(140,30,80,0.06) 40%, transparent 70%)',
            filter: 'blur(80px)',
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
            animation: 'glow-pulse 4s ease-in-out infinite',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '-22px',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255,236,180,0.32) 0%, rgba(255,228,181,0.12) 45%, transparent 70%)',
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
                '0 0 34px 12px rgba(255,248,220,0.34), 0 0 70px 24px rgba(255,228,181,0.17), 0 0 120px 46px rgba(255,228,181,0.08)',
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

        {/* Soft clouds drifting near moon */}
        <div
          className="absolute pointer-events-none"
          style={{
            top: '16%',
            left: '52%',
            width: '44vw',
            maxWidth: '420px',
            height: '56px',
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse, rgba(190,180,255,0.16) 0%, rgba(190,180,255,0.06) 55%, transparent 75%)',
            filter: 'blur(18px)',
            animation: 'cloud-drift 70s ease-in-out infinite alternate',
          }}
        />
        <div
          className="absolute pointer-events-none"
          style={{
            top: '26%',
            left: '8%',
            width: '38vw',
            maxWidth: '360px',
            height: '48px',
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse, rgba(255,190,230,0.14) 0%, rgba(190,160,255,0.06) 55%, transparent 75%)',
            filter: 'blur(16px)',
            animation: 'cloud-drift 90s ease-in-out -20s infinite alternate-reverse',
          }}
        />

        {/* Star dust along milky way */}
        {starDust.map(d => (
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
          {stars.map(star => (
            <circle
              key={star.id}
              cx={`${star.x}%`}
              cy={`${star.y}%`}
              r={star.size}
              fill="white"
              opacity={star.opacity}
              className="star-twinkle"
              style={{
                animationDuration: `${star.animDuration}s`,
                animationDelay: `${star.animDelay}s`,
              }}
            />
          ))}
        </svg>

        {/* Hero stars with soft glow */}
        {heroStars.map(h => (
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
        {shootingStars.map(s => (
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

      {/* Floating bokeh dust (above parallax layers) */}
      {bokeh.map(b => (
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
              filter: 'blur(1px)',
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
