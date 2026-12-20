'use client'

import { motion } from 'framer-motion'
import { useMemo } from 'react'

interface Firefly {
  readonly id: number
  readonly cx: number
  readonly cy: number
  readonly r: number
  readonly duration: number
  readonly delay: number
}

interface FallingPetal {
  readonly id: number
  readonly startX: number
  readonly startY: number
  readonly driftX: number
  readonly duration: number
  readonly delay: number
  readonly size: number
  readonly color: string
}

const PETAL_COLORS = ['#FF69B4', '#FF1493', '#FFB7C5', '#FFD1DC', '#FF85C2'] as const

export function CherryBlossomTree() {
  const fireflies = useMemo<readonly Firefly[]>(() => {
    const seed = 77
    let s = seed
    const rng = () => {
      s = (s * 16807 + 0) % 2147483647
      return s / 2147483647
    }
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      cx: 80 + rng() * 240,
      cy: 60 + rng() * 260,
      r: 1 + rng() * 2,
      duration: 3 + rng() * 4,
      delay: rng() * 5,
    }))
  }, [])

  const fallingPetals = useMemo<readonly FallingPetal[]>(() => {
    const seed = 123
    let s = seed
    const rng = () => {
      s = (s * 16807 + 0) % 2147483647
      return s / 2147483647
    }
    return Array.from({ length: 14 }, (_, i) => ({
      id: i,
      startX: 120 + rng() * 160,
      startY: 180 + rng() * 60,
      driftX: -40 + rng() * 80,
      duration: 5 + rng() * 4,
      delay: i * 1.2 + rng() * 2,
      size: 2 + rng() * 3,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
    }))
  }, [])

  const blossomCluster = (cx: number, cy: number, scale: number, opacity: number) => (
    <g transform={`translate(${cx},${cy}) scale(${scale})`} opacity={opacity}>
      {/* 5-petal flower */}
      {[0, 72, 144, 216, 288].map((angle, j) => (
        <path
          key={j}
          d={`M0,-2 C4,-8 8,-10 0,-16 C-8,-10 -4,-8 0,-2`}
          fill="url(#petalGrad)"
          transform={`rotate(${angle})`}
          opacity={0.85}
        />
      ))}
      {/* Center */}
      <circle cx="0" cy="0" r="2.5" fill="#FFE4E1" opacity="0.9" />
      <circle cx="0" cy="0" r="1.2" fill="#FFD700" opacity="0.7" />
    </g>
  )

  return (
    <div
      className="absolute left-1/2 bottom-[6%] -translate-x-1/2"
      style={{ width: '85vmin', height: '85vmin', zIndex: 10 }}
    >
      <motion.div
        className="w-full h-full"
        animate={{ rotate: [-1.5, 1.5] }}
        transition={{ duration: 7, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        style={{ transformOrigin: 'bottom center' }}
      >
        <svg viewBox="0 0 400 500" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="blossom-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="moonlight" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="firefly-glow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <filter id="bark-texture">
              <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="5" result="noise" />
              <feDiffuseLighting in="noise" lightingColor="#5C3A24" surfaceScale="1.5" result="lit">
                <feDistantLight azimuth="45" elevation="55" />
              </feDiffuseLighting>
              <feComposite in="SourceGraphic" in2="lit" operator="arithmetic" k1="1" k2="0.3" k3="0" k4="0" />
            </filter>
            <radialGradient id="petalGrad" cx="50%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFD1DC" />
              <stop offset="40%" stopColor="#FF69B4" />
              <stop offset="80%" stopColor="#FF1493" />
              <stop offset="100%" stopColor="#FF69B4" />
            </radialGradient>
            <radialGradient id="blossomFill1" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFB7C5" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#FF69B4" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#FF1493" stopOpacity="0.4" />
            </radialGradient>
            <radialGradient id="blossomFill2" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#FFD1DC" stopOpacity="0.8" />
              <stop offset="60%" stopColor="#FFB7C5" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#FF85C2" stopOpacity="0.3" />
            </radialGradient>
            <linearGradient id="trunkGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2D1810" />
              <stop offset="25%" stopColor="#4A2C17" />
              <stop offset="50%" stopColor="#5C3A24" />
              <stop offset="75%" stopColor="#4A2C17" />
              <stop offset="100%" stopColor="#2D1810" />
            </linearGradient>
            <linearGradient id="branchGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5C3A24" />
              <stop offset="100%" stopColor="#3D2314" />
            </linearGradient>
          </defs>

          {/* Tree trunk with bark texture */}
          <g filter="url(#bark-texture)">
            <path
              d="M188 500 L186 410 Q184 380 186 350 Q188 320 192 300 Q196 280 200 265 Q204 280 208 300 Q212 320 214 350 Q216 380 214 410 L212 500 Z"
              fill="url(#trunkGrad)"
            />
            {/* Root flares */}
            <path d="M180 500 Q175 490 170 500" fill="#3D2314" opacity="0.7" />
            <path d="M220 500 Q225 490 230 500" fill="#3D2314" opacity="0.7" />
            <path d="M185 500 Q182 492 178 500" fill="#4A2C17" opacity="0.5" />
            <path d="M215 500 Q218 492 222 500" fill="#4A2C17" opacity="0.5" />
          </g>

          {/* Main branches */}
          <g opacity="0.9">
            <path d="M200 280 Q170 250 130 225" stroke="url(#branchGrad)" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M200 280 Q230 250 270 225" stroke="url(#branchGrad)" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M200 268 Q165 230 135 195" stroke="url(#branchGrad)" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M200 268 Q235 230 265 195" stroke="url(#branchGrad)" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M200 270 Q195 230 185 195" stroke="url(#branchGrad)" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M200 270 Q205 230 215 195" stroke="url(#branchGrad)" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M200 260 Q200 220 200 175" stroke="url(#branchGrad)" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M200 275 Q155 255 110 240" stroke="url(#branchGrad)" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M200 275 Q245 255 290 240" stroke="url(#branchGrad)" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>

          {/* Sub branches */}
          <g opacity="0.75">
            <path d="M130 225 Q110 200 95 175" stroke="#5C3A24" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M270 225 Q290 200 305 175" stroke="#5C3A24" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M135 195 Q115 170 100 145" stroke="#5C3A24" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M265 195 Q285 170 300 145" stroke="#5C3A24" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M185 195 Q170 170 155 145" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M215 195 Q230 170 245 145" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M200 175 Q185 150 170 125" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M200 175 Q215 150 230 125" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M110 240 Q90 225 75 205" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M290 240 Q310 225 325 205" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            {/* Tiny twigs */}
            <path d="M95 175 Q80 155 70 140" stroke="#6B4226" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M305 175 Q320 155 330 140" stroke="#6B4226" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M100 145 Q85 125 75 110" stroke="#6B4226" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M300 145 Q315 125 325 110" stroke="#6B4226" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>

          {/* Blossom layer - soft clusters */}
          <g filter="url(#blossom-glow)">
            {/* Top canopy */}
            <circle cx="200" cy="120" r="40" fill="url(#blossomFill1)" opacity="0.6" />
            <circle cx="180" cy="110" r="32" fill="url(#blossomFill2)" opacity="0.5" />
            <circle cx="220" cy="115" r="30" fill="url(#blossomFill1)" opacity="0.5" />
            <circle cx="200" cy="100" r="28" fill="url(#blossomFill2)" opacity="0.45" />

            {/* Left canopy */}
            <circle cx="110" cy="165" r="35" fill="url(#blossomFill1)" opacity="0.6" />
            <circle cx="95" cy="155" r="28" fill="url(#blossomFill2)" opacity="0.5" />
            <circle cx="125" cy="180" r="25" fill="#FFB7C5" opacity="0.4" />
            <circle cx="80" cy="185" r="30" fill="url(#blossomFill1)" opacity="0.55" />
            <circle cx="70" cy="170" r="22" fill="url(#blossomFill2)" opacity="0.45" />

            {/* Right canopy */}
            <circle cx="290" cy="165" r="35" fill="url(#blossomFill1)" opacity="0.6" />
            <circle cx="305" cy="155" r="28" fill="url(#blossomFill2)" opacity="0.5" />
            <circle cx="275" cy="180" r="25" fill="#FFB7C5" opacity="0.4" />
            <circle cx="320" cy="185" r="30" fill="url(#blossomFill1)" opacity="0.55" />
            <circle cx="330" cy="170" r="22" fill="url(#blossomFill2)" opacity="0.45" />

            {/* Mid left */}
            <circle cx="140" cy="200" r="28" fill="url(#blossomFill1)" opacity="0.55" />
            <circle cx="155" cy="215" r="22" fill="url(#blossomFill2)" opacity="0.45" />
            <circle cx="120" cy="210" r="20" fill="#FFD1DC" opacity="0.4" />

            {/* Mid right */}
            <circle cx="260" cy="200" r="28" fill="url(#blossomFill1)" opacity="0.55" />
            <circle cx="245" cy="215" r="22" fill="url(#blossomFill2)" opacity="0.45" />
            <circle cx="280" cy="210" r="20" fill="#FFD1DC" opacity="0.4" />

            {/* Center fill */}
            <circle cx="170" cy="155" r="25" fill="url(#blossomFill1)" opacity="0.5" />
            <circle cx="230" cy="155" r="25" fill="url(#blossomFill1)" opacity="0.5" />
            <circle cx="200" cy="170" r="30" fill="url(#blossomFill2)" opacity="0.45" />
            <circle cx="200" cy="145" r="22" fill="url(#blossomFill1)" opacity="0.4" />

            {/* Lower branches */}
            <circle cx="160" cy="230" r="20" fill="url(#blossomFill1)" opacity="0.5" />
            <circle cx="240" cy="230" r="20" fill="url(#blossomFill1)" opacity="0.5" />
            <circle cx="110" cy="235" r="22" fill="url(#blossomFill2)" opacity="0.45" />
            <circle cx="290" cy="235" r="22" fill="url(#blossomFill2)" opacity="0.45" />

            {/* Far edges */}
            <circle cx="75" cy="205" r="22" fill="url(#blossomFill1)" opacity="0.45" />
            <circle cx="325" cy="205" r="22" fill="url(#blossomFill1)" opacity="0.45" />
          </g>

          {/* Individual 5-petal flowers */}
          <g filter="url(#moonlight)">
            {blossomCluster(200, 105, 1.2, 0.9)}
            {blossomCluster(180, 120, 1.0, 0.85)}
            {blossomCluster(220, 118, 1.1, 0.85)}
            {blossomCluster(160, 140, 1.0, 0.8)}
            {blossomCluster(240, 140, 1.0, 0.8)}
            {blossomCluster(200, 145, 0.9, 0.85)}
            {blossomCluster(110, 160, 1.1, 0.8)}
            {blossomCluster(95, 150, 0.9, 0.75)}
            {blossomCluster(130, 175, 0.85, 0.8)}
            {blossomCluster(290, 160, 1.1, 0.8)}
            {blossomCluster(305, 150, 0.9, 0.75)}
            {blossomCluster(270, 175, 0.85, 0.8)}
            {blossomCluster(145, 200, 0.9, 0.75)}
            {blossomCluster(255, 200, 0.9, 0.75)}
            {blossomCluster(80, 180, 0.8, 0.7)}
            {blossomCluster(320, 180, 0.8, 0.7)}
            {blossomCluster(170, 165, 0.85, 0.75)}
            {blossomCluster(230, 165, 0.85, 0.75)}
            {blossomCluster(200, 175, 0.8, 0.7)}
            {blossomCluster(75, 200, 0.75, 0.7)}
            {blossomCluster(325, 200, 0.75, 0.7)}
            {blossomCluster(115, 225, 0.8, 0.7)}
            {blossomCluster(285, 225, 0.8, 0.7)}
            {blossomCluster(160, 225, 0.75, 0.7)}
            {blossomCluster(240, 225, 0.75, 0.7)}
            {blossomCluster(195, 200, 0.7, 0.65)}
            {blossomCluster(100, 140, 0.8, 0.7)}
            {blossomCluster(300, 140, 0.8, 0.7)}
          </g>

          {/* Scattered small blossom dots */}
          <g opacity="0.7">
            {Array.from({ length: 35 }, (_, i) => {
              const angle = (i / 35) * Math.PI * 2
              const r = 70 + Math.sin(i * 2.7) * 50
              const cx = 200 + Math.cos(angle) * r
              const cy = 175 + Math.sin(angle) * r * 0.65
              const size = 2 + (i % 4) * 0.8
              return (
                <circle
                  key={`dot-${i}`}
                  cx={cx}
                  cy={cy}
                  r={size}
                  fill={i % 3 === 0 ? '#FFD1DC' : i % 3 === 1 ? '#FFB7C5' : '#FFFFFF'}
                  opacity={0.5 + (i % 5) * 0.1}
                />
              )
            })}
          </g>

          {/* Moonlight shimmer on tree */}
          <ellipse cx="200" cy="180" rx="100" ry="80" fill="rgba(255,255,255,0.04)" filter="url(#moonlight)" />

          {/* Firefly particles */}
          {fireflies.map((f) => (
            <motion.circle
              key={`firefly-${f.id}`}
              cx={f.cx}
              cy={f.cy}
              r={f.r}
              fill="#FFE87C"
              filter="url(#firefly-glow)"
              animate={{
                opacity: [0, 0.8, 0.9, 0.4, 0],
                cx: [f.cx, f.cx + 8, f.cx - 5, f.cx + 3, f.cx],
                cy: [f.cy, f.cy - 10, f.cy - 5, f.cy + 5, f.cy],
              }}
              transition={{
                duration: f.duration,
                delay: f.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}

          {/* Falling petals */}
          {fallingPetals.map((p) => (
            <motion.ellipse
              key={`petal-${p.id}`}
              cx={p.startX}
              cy={p.startY}
              rx={p.size}
              ry={p.size * 0.6}
              fill={p.color}
              opacity={0.8}
              animate={{
                cy: [p.startY, 500],
                cx: [p.startX, p.startX + p.driftX],
                opacity: [0.8, 0.6, 0],
                rotate: [0, 360, 720],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: 'easeIn',
              }}
            />
          ))}
        </svg>
      </motion.div>
    </div>
  )
}
