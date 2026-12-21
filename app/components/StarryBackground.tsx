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

interface ShootingStar {
  readonly id: number
  readonly x: number
  readonly y: number
  readonly delay: number
  readonly duration: number
}

export function StarryBackground() {
  const stars = useMemo<readonly Star[]>(() => {
    const result: Star[] = []
    let s = 42
    const rng = () => {
      s = (s * 16807 + 0) % 2147483647
      return s / 2147483647
    }
    for (let i = 0; i < 170; i++) {
      result.push({
        id: i,
        x: rng() * 100,
        y: rng() * 100,
        size: 0.5 + rng() * 2.2,
        opacity: 0.3 + rng() * 0.7,
        animDuration: 1 + rng() * 3,
        animDelay: rng() * 4,
        glint: i % 11 === 0,
      })
    }
    return result
  }, [])

  const shootingStars = useMemo<readonly ShootingStar[]>(
    () => [
      { id: 0, x: 8, y: 4, delay: 3, duration: 1.4 },
      { id: 1, x: 36, y: 10, delay: 11, duration: 1.8 },
      { id: 2, x: 64, y: 18, delay: 19, duration: 1.5 },
      { id: 3, x: 20, y: 26, delay: 27, duration: 2.0 },
    ],
    []
  )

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
    <div className="fixed inset-0" style={{ zIndex: 0 }}>
      {/* Night sky gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #070b22 0%, #120a2e 40%, #1a0533 100%)',
        }}
      />

      <div
        className="absolute"
        style={{
          inset: '-24px',
          transform: `translate3d(${parallax.x * -16}px, ${parallax.y * -12}px, 0)` ,
          transition: 'transform 0.45s ease-out',
        }}
      >

      {/* Milky Way band */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: '-20%',
          top: '4%',
          width: '140%',
          height: '42%',
          transform: 'rotate(-17deg)',
          background:
            'linear-gradient(180deg, transparent 0%, rgba(120,80,220,0.08) 30%, rgba(255,170,220,0.13) 50%, rgba(120,80,220,0.08) 70%, transparent 100%)',
          filter: 'blur(24px)',
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          left: '-10%',
          top: '12%',
          width: '120%',
          height: '12%',
          transform: 'rotate(-17deg)',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,225,240,0.10) 30%, rgba(230,200,255,0.16) 50%, rgba(255,225,240,0.10) 70%, transparent 100%)',
          filter: 'blur(16px)',
        }}
      />

      {/* Nebula glow effects */}
      <div
        className="absolute"
        style={{
          width: '60vw',
          height: '60vh',
          top: '10%',
          left: '20%',
          background:
            'radial-gradient(ellipse, rgba(130,45,195,0.14) 0%, rgba(80,20,140,0.06) 40%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute"
        style={{
          width: '50vw',
          height: '50vh',
          top: '30%',
          right: '10%',
          background:
            'radial-gradient(ellipse, rgba(200,70,140,0.10) 0%, rgba(140,30,80,0.05) 40%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
      <div
        className="absolute"
        style={{
          width: '40vw',
          height: '40vh',
          bottom: '20%',
          left: '30%',
          background:
            'radial-gradient(ellipse, rgba(70,50,180,0.10) 0%, transparent 60%)',
          filter: 'blur(70px)',
        }}
      />

      {/* Moon halo + crescent */}
      <div
        className="absolute"
        style={{ top: '7%', right: '13%', width: '64px', height: '64px', animation: 'glow-pulse 4s ease-in-out infinite' }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '-16px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,236,180,0.28) 0%, rgba(255,228,181,0.10) 45%, transparent 70%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '-8px',
            top: '-8px',
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 35%, #FFF8DC 0%, #FFE4B5 40%, #DEB887 80%)',
            boxShadow:
              '0 0 30px 10px rgba(255,248,220,0.32), 0 0 60px 20px rgba(255,228,181,0.16), 0 0 100px 40px rgba(255,228,181,0.08)',
          }}
        />
        <div
          className="absolute"
          style={{
            top: '-11px',
            left: '4px',
            width: '58px',
            height: '58px',
            borderRadius: '50%',
            background: '#0a0e27',
          }}
        />
      </div>

      {/* Stars */}
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        {stars.map((star) =>
          star.glint ? (
            <circle
              key={star.id}
              cx={`${star.x}%`}
              cy={`${star.y}%`}
              r={star.size * 1.6}
              fill="#fff"
              opacity={star.opacity}
              className="star-twinkle"
              style={{ animationDuration: `${star.animDuration}s`, animationDelay: `${star.animDelay}s` }}
            />
          ) : (
            <circle
              key={star.id}
              cx={`${star.x}%`}
              cy={`${star.y}%`}
              r={star.size}
              fill="white"
              opacity={star.opacity}
              className="star-twinkle"
              style={{ animationDuration: `${star.animDuration}s`, animationDelay: `${star.animDelay}s` }}
            />
          )
        )}
      </svg>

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
            width: '150px',
            height: '1.5px',
            borderRadius: '999px',
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.55) 35%, transparent 100%)',
            transform: 'rotate(28deg)',
            transformOrigin: 'left center',
            opacity: 0,
            animation: `shooting-star ${s.duration}s ease-in ${s.delay}s infinite`,
          }}
        />
      ))}
      </div>
    </div>
  )
}
