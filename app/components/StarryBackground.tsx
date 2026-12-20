'use client'

import { useMemo } from 'react'

interface Star {
  readonly id: number
  readonly x: number
  readonly y: number
  readonly size: number
  readonly opacity: number
  readonly animDuration: number
  readonly animDelay: number
}

interface ShootingStar {
  readonly id: number
  readonly x: number
  readonly y: number
  readonly angle: number
  readonly delay: number
  readonly duration: number
}

export function StarryBackground() {
  const stars = useMemo<readonly Star[]>(() => {
    const seed = 42
    const result: Star[] = []
    let s = seed
    const rng = () => {
      s = (s * 16807 + 0) % 2147483647
      return s / 2147483647
    }
    for (let i = 0; i < 140; i++) {
      result.push({
        id: i,
        x: rng() * 100,
        y: rng() * 100,
        size: 0.5 + rng() * 2.5,
        opacity: 0.3 + rng() * 0.7,
        animDuration: 1 + rng() * 3,
        animDelay: rng() * 4,
      })
    }
    return result
  }, [])

  const shootingStars = useMemo<readonly ShootingStar[]>(() => {
    return Array.from({ length: 3 }, (_, i) => ({
      id: i,
      x: 10 + i * 30,
      y: 5 + i * 10,
      angle: 25 + i * 10,
      delay: i * 8 + 3,
      duration: 1.2 + i * 0.3,
    }))
  }, [])

  return (
    <div className="fixed inset-0" style={{ zIndex: 0 }}>
      {/* Night sky gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #0a0e27 0%, #120a2e 40%, #1a0533 100%)',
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
          background: 'radial-gradient(ellipse, rgba(120,40,180,0.08) 0%, rgba(80,20,140,0.04) 40%, transparent 70%)',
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
          background: 'radial-gradient(ellipse, rgba(180,60,120,0.06) 0%, rgba(140,30,80,0.03) 40%, transparent 70%)',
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
          background: 'radial-gradient(ellipse, rgba(60,40,160,0.06) 0%, transparent 60%)',
          filter: 'blur(70px)',
        }}
      />

      {/* Crescent moon */}
      <div
        className="absolute"
        style={{
          top: '8%',
          right: '15%',
          width: '50px',
          height: '50px',
        }}
      >
        <div
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 35%, #FFF8DC 0%, #FFE4B5 40%, #DEB887 80%)',
            boxShadow: '0 0 30px 10px rgba(255,248,220,0.3), 0 0 60px 20px rgba(255,228,181,0.15), 0 0 100px 40px rgba(255,228,181,0.08)',
          }}
        />
        <div
          className="absolute"
          style={{
            top: '-3px',
            left: '12px',
            width: '45px',
            height: '45px',
            borderRadius: '50%',
            background: '#0a0e27',
          }}
        />
      </div>

      {/* Stars */}
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {stars.map((star) => (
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

      {/* Shooting stars */}
      {shootingStars.map((s) => (
        <div
          key={s.id}
          className="shooting-star"
          style={{
            position: 'absolute',
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: '80px',
            height: '1px',
            background: 'linear-gradient(90deg, rgba(255,255,255,0.9), transparent)',
            transform: `rotate(${s.angle}deg)`,
            opacity: 0,
            animation: `shooting-star ${s.duration}s ease-in ${s.delay}s infinite`,
          }}
        />
      ))}
    </div>
  )
}
