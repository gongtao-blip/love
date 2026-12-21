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

interface Blade {
  readonly id: number
  readonly x: number
  readonly h: number
  readonly bend: number
  readonly opacity: number
}

interface Bloom {
  readonly x: number
  readonly y: number
  readonly s: number
  readonly o: number
}

const PETAL_COLORS = ['#FF69B4', '#FF1493', '#FFB7C5', '#FFD1DC', '#FF85C2'] as const

const TENDRILS = [
  { x: 118, y: 300, len: 112, lean: -16 },
  { x: 180, y: 338, len: 92, lean: 12 },
  { x: 242, y: 362, len: 74, lean: -10 },
  { x: 332, y: 366, len: 82, lean: 14 },
  { x: 396, y: 342, len: 100, lean: -12 },
  { x: 462, y: 302, len: 120, lean: 16 },
  { x: 88, y: 262, len: 82, lean: 10 },
  { x: 506, y: 268, len: 88, lean: -14 },
] as const

function makeRng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

export function CherryBlossomTree() {
  const blooms = useMemo<readonly Bloom[]>(() => {
    const rng = makeRng(9527)
    const list: Bloom[] = []
    for (let i = 0; i < 112; i++) {
      // sample inside canopy ellipse centered (300, 205), rx 275, ry 185
      const angle = rng() * Math.PI * 2
      const rad = Math.sqrt(rng())
      const x = 300 + Math.cos(angle) * rad * 268
      const y = 200 + Math.sin(angle) * rad * 178
      const depth = rng() // 0 = far (small, dim), 1 = near (big, bright)
      list.push({
        x,
        y,
        s: 0.62 + depth * 0.95,
        o: 0.55 + depth * 0.42,
      })
    }
    return list.sort((a, b) => a.y - b.y)
  }, [])

  const fireflies = useMemo<readonly Firefly[]>(() => {
    const rng = makeRng(77)
    return Array.from({ length: 24 }, (_, i) => ({
      id: i,
      cx: 60 + rng() * 480,
      cy: 60 + rng() * 330,
      r: 1 + rng() * 2,
      duration: 3.5 + rng() * 4.5,
      delay: rng() * 5,
    }))
  }, [])

  const fallingPetals = useMemo<readonly FallingPetal[]>(() => {
    const rng = makeRng(123)
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      startX: 90 + rng() * 420,
      startY: 170 + rng() * 140,
      driftX: -80 + rng() * 160,
      duration: 6 + rng() * 5,
      delay: i * 0.9 + rng() * 2,
      size: 2.2 + rng() * 3.2,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
    }))
  }, [])

  const blades = useMemo<readonly Blade[]>(() => {
    const rng = makeRng(211)
    return Array.from({ length: 54 }, (_, i) => ({
      id: i,
      x: 4 + rng() * 592,
      h: 14 + rng() * 28,
      bend: (rng() - 0.5) * 18,
      opacity: 0.22 + rng() * 0.35,
    }))
  }, [])

  const blossomCluster = (
    k: string,
    cx: number,
    cy: number,
    scale: number,
    opacity: number,
    rot: number
  ) => (
    <g key={k} transform={`translate(${cx},${cy}) rotate(${rot}) scale(${scale})`} opacity={opacity}>
      {[0, 72, 144, 216, 288].map((angle, j) => (
        <path
          key={j}
          d="M0,-2 C4,-7 8,-11 0,-17 C-8,-11 -4,-7 0,-2"
          fill="url(#petalGrad)"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="0.4"
          transform={`rotate(${angle})`}
          opacity={0.94}
        />
      ))}
      <circle cx="0" cy="0" r="3" fill="#FFE9A8" />
      <circle cx="0" cy="0" r="1.3" fill="#FFFDF5" opacity="0.85" />
    </g>
  )

  const handleTreeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    window.dispatchEvent(
      new CustomEvent('tree-burst', { detail: { x: e.clientX, y: e.clientY } })
    )
  }

  return (
    <div
      className="absolute left-1/2 bottom-[1%] -translate-x-1/2 cursor-pointer"
      style={{
        width: 'var(--tree-h, min(84vmin, 62vh))',
        height: 'var(--tree-h, min(84vmin, 62vh))',
        zIndex: 10,
      }}
      onClick={handleTreeClick}
    >
      <motion.div
        className="w-full h-full"
        animate={{ rotate: [-1.2, 1.2] }}
        transition={{ duration: 8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        style={{ transformOrigin: 'bottom center' }}
      >
        <svg viewBox="0 0 600 620" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="blossom-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="moonlight" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.6" result="blur" />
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
            <filter id="ray-blur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <radialGradient id="petalGrad" cx="50%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFE6EE" />
              <stop offset="38%" stopColor="#FF9ABD" />
              <stop offset="78%" stopColor="#FF548F" />
              <stop offset="100%" stopColor="#FF69B4" />
            </radialGradient>
            <radialGradient id="blossomFill1" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFB7C5" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#FF69B4" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#FF1493" stopOpacity="0.32" />
            </radialGradient>
            <radialGradient id="blossomFill2" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#FFD1DC" stopOpacity="0.78" />
              <stop offset="60%" stopColor="#FFB7C5" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FF85C2" stopOpacity="0.24" />
            </radialGradient>
            <radialGradient id="canopyAura" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FF7FB2" stopOpacity="0.3" />
              <stop offset="55%" stopColor="#C86BFF" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#C86BFF" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="canopyLight" cx="55%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFF3E0" stopOpacity="0.16" />
              <stop offset="55%" stopColor="#FFD9EC" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#FFD9EC" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="trunkGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2A1510" />
              <stop offset="25%" stopColor="#4A2C17" />
              <stop offset="50%" stopColor="#61392a" />
              <stop offset="75%" stopColor="#4A2C17" />
              <stop offset="100%" stopColor="#2A1510" />
            </linearGradient>
            <linearGradient id="branchGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5C3A24" />
              <stop offset="100%" stopColor="#3D2314" />
            </linearGradient>
            <linearGradient id="wingGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE6EE" />
              <stop offset="55%" stopColor="#FF9ABD" />
              <stop offset="100%" stopColor="#FF4D8D" />
            </linearGradient>
            <linearGradient id="beamGrad" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF0D8" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#FFF0D8" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Aura behind canopy */}
          <ellipse cx="300" cy="210" rx="300" ry="215" fill="url(#canopyAura)" />

          {/* Moon beams */}
          <g filter="url(#ray-blur)" opacity="0.55">
            <polygon points="600,0 480,0 120,470 250,520" fill="url(#beamGrad)" />
            <polygon points="600,40 540,0 300,520 420,540" fill="url(#beamGrad)" />
            <polygon points="600,0 600,60 60,400 60,460" fill="url(#beamGrad)" opacity="0.7" />
          </g>

          {/* Ground silhouette + grass */}
          <g>
            <path d="M0 600 Q150 578 300 590 Q450 602 600 582 L600 620 L0 620 Z" fill="#160b30" />
            <path d="M0 608 Q150 594 300 602 Q450 610 600 598 L600 620 L0 620 Z" fill="#0e0722" opacity="0.85" />
            {blades.map(b => (
              <path
                key={`blade-${b.id}`}
                d={`M${b.x} 616 Q${b.x + b.bend * 0.4} ${616 - b.h * 0.6} ${b.x + b.bend} ${616 - b.h}`}
                stroke="#FFB7C5"
                strokeOpacity={b.opacity}
                strokeWidth="1.3"
                fill="none"
                strokeLinecap="round"
              />
            ))}
            {[80, 150, 210, 260, 345, 400, 460, 520].map((x, i) => (
              <circle
                key={`gf-${i}`}
                cx={x}
                cy={606 - (i % 3) * 7}
                r={1.7}
                fill={i % 2 === 0 ? '#FFD1DC' : '#FFF3B0'}
                opacity="0.85"
              />
            ))}
          </g>

          {/* Trunk */}
          <g filter="url(#bark-texture)">
            <path
              d="M272 612 C276 560 280 515 284 475 C287 440 292 405 297 372 L311 372 C316 405 321 440 324 475 C328 515 332 560 336 612 Z"
              fill="url(#trunkGrad)"
            />
            <path d="M252 614 Q270 594 286 614 Z" fill="#3D2314" opacity="0.9" />
            <path d="M356 614 Q338 594 322 614 Z" fill="#3D2314" opacity="0.9" />
          </g>
          {/* Moon rim light on trunk */}
          <path
            d="M309 610 C314 560 318 515 321 475 C325 440 322 408 312 376"
            stroke="rgba(255,228,200,0.4)"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
            filter="url(#moonlight)"
          />

          {/* Main branches */}
          <g opacity="0.96">
            <path d="M300 396 C250 362 204 342 160 322 C120 304 88 286 62 254" stroke="url(#branchGrad)" strokeWidth="13" fill="none" strokeLinecap="round" />
            <path d="M300 396 C350 362 396 342 440 322 C480 304 512 286 538 254" stroke="url(#branchGrad)" strokeWidth="13" fill="none" strokeLinecap="round" />
            <path d="M300 388 C266 342 236 302 206 262 C186 234 168 208 148 182" stroke="url(#branchGrad)" strokeWidth="10" fill="none" strokeLinecap="round" />
            <path d="M300 388 C334 342 364 302 394 262 C414 234 432 208 452 182" stroke="url(#branchGrad)" strokeWidth="10" fill="none" strokeLinecap="round" />
            <path d="M300 384 C297 322 300 264 300 200 C300 168 298 142 296 112" stroke="url(#branchGrad)" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M300 402 C252 394 206 388 162 380 C126 374 96 360 68 334" stroke="url(#branchGrad)" strokeWidth="7.5" fill="none" strokeLinecap="round" />
            <path d="M300 402 C348 394 394 388 438 380 C474 374 504 360 532 334" stroke="url(#branchGrad)" strokeWidth="7.5" fill="none" strokeLinecap="round" />
            {/* branch rim highlight */}
            <path d="M300 396 C350 362 396 342 440 322 C480 304 512 286 538 254" stroke="rgba(255,226,196,0.16)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M300 388 C334 342 364 302 394 262" stroke="rgba(255,226,196,0.14)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </g>

          {/* Twigs */}
          <g opacity="0.76">
            <path d="M96 300 C84 272 74 250 62 226" stroke="#5C3A24" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M504 300 C516 272 526 250 538 226" stroke="#5C3A24" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M170 330 C158 304 148 278 146 250" stroke="#5C3A24" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M430 330 C442 304 452 278 454 250" stroke="#5C3A24" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M300 250 C286 222 274 196 266 168" stroke="#5C3A24" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M300 250 C314 222 326 196 334 168" stroke="#5C3A24" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M206 262 C194 236 186 210 184 180" stroke="#5C3A24" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M394 262 C406 236 414 210 416 180" stroke="#5C3A24" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M162 380 C144 358 132 336 124 310" stroke="#5C3A24" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M438 380 C456 358 468 336 476 310" stroke="#5C3A24" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M68 334 C56 310 50 286 46 262" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M532 334 C544 310 550 286 554 262" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M62 226 C50 204 42 184 38 162" stroke="#6B4226" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M538 226 C550 204 558 184 562 162" stroke="#6B4226" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M296 112 C288 92 284 74 284 56" stroke="#6B4226" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M300 130 C312 108 322 90 330 70" stroke="#6B4226" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M148 182 C140 162 134 144 132 124" stroke="#6B4226" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M452 182 C460 162 466 144 468 124" stroke="#6B4226" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </g>

          {/* Hanging blossom tendrils */}
          <g>
            {TENDRILS.map((t, i) => {
              const ex = t.x + t.lean
              const ey = t.y + t.len
              const cxp = t.x + t.lean * 0.5
              const cyp = t.y + t.len * 0.6
              return (
                <g key={`tendril-${i}`}>
                  <path
                    d={`M${t.x} ${t.y} Q${cxp} ${cyp} ${ex} ${ey}`}
                    stroke="rgba(255,150,185,0.5)"
                    strokeWidth="1.4"
                    fill="none"
                    strokeLinecap="round"
                  />
                  {blossomCluster(
                    `td-a-${i}`,
                    cxp,
                    cyp,
                    0.62,
                    0.82,
                    (i * 53) % 360
                  )}
                  {blossomCluster(
                    `td-b-${i}`,
                    ex,
                    ey,
                    0.74,
                    0.88,
                    (i * 97) % 360
                  )}
                </g>
              )
            })}
          </g>

          {/* Soft blossom cloud layers */}
          <g filter="url(#blossom-glow)">
            <ellipse cx="300" cy="150" rx="110" ry="88" fill="url(#blossomFill1)" opacity="0.46" />
            <ellipse cx="200" cy="180" rx="92" ry="76" fill="url(#blossomFill2)" opacity="0.42" />
            <ellipse cx="400" cy="180" rx="92" ry="76" fill="url(#blossomFill2)" opacity="0.42" />
            <ellipse cx="300" cy="230" rx="136" ry="88" fill="url(#blossomFill1)" opacity="0.42" />
            <ellipse cx="120" cy="240" rx="84" ry="74" fill="url(#blossomFill1)" opacity="0.42" />
            <ellipse cx="480" cy="240" rx="84" ry="74" fill="url(#blossomFill1)" opacity="0.42" />
            <ellipse cx="70" cy="290" rx="56" ry="50" fill="url(#blossomFill2)" opacity="0.36" />
            <ellipse cx="530" cy="290" rx="56" ry="50" fill="url(#blossomFill2)" opacity="0.36" />
            <ellipse cx="190" cy="315" rx="72" ry="54" fill="url(#blossomFill2)" opacity="0.36" />
            <ellipse cx="410" cy="315" rx="72" ry="54" fill="url(#blossomFill2)" opacity="0.36" />
            <ellipse cx="300" cy="320" rx="86" ry="52" fill="url(#blossomFill1)" opacity="0.34" />
            <ellipse cx="300" cy="96" rx="64" ry="44" fill="url(#blossomFill2)" opacity="0.36" />
            <ellipse cx="160" cy="130" rx="50" ry="40" fill="url(#blossomFill1)" opacity="0.34" />
            <ellipse cx="440" cy="130" rx="50" ry="40" fill="url(#blossomFill1)" opacity="0.34" />
            <ellipse cx="300" cy="360" rx="70" ry="34" fill="url(#blossomFill2)" opacity="0.3" />
            <ellipse cx="40" cy="320" rx="34" ry="30" fill="url(#blossomFill1)" opacity="0.3" />
            <ellipse cx="560" cy="320" rx="34" ry="30" fill="url(#blossomFill1)" opacity="0.3" />
          </g>

          {/* Moonlight wash */}
          <ellipse cx="320" cy="190" rx="250" ry="180" fill="url(#canopyLight)" filter="url(#moonlight)" />

          {/* Layered 5-petal blossoms */}
          <g filter="url(#moonlight)">
            {blooms.map((b, i) =>
              blossomCluster(
                `bloom-${i}`,
                b.x,
                b.y,
                b.s,
                b.o,
                ((i * 47) % 360) - 20
              )
            )}
          </g>

          {/* Pollen sparkles */}
          <g opacity="0.8">
            {Array.from({ length: 46 }, (_, i) => {
              const angle = (i / 46) * Math.PI * 2
              const r = 120 + Math.sin(i * 2.7) * 118
              const cx = 300 + Math.cos(angle) * r
              const cy = 215 + Math.sin(angle) * r * 0.68
              return (
                <circle
                  key={`dot-${i}`}
                  cx={cx}
                  cy={cy}
                  r={1.3 + (i % 4) * 0.7}
                  fill={i % 3 === 0 ? '#FFE9A8' : i % 3 === 1 ? '#FFD1DC' : '#FFFFFF'}
                  opacity={0.4 + (i % 5) * 0.1}
                />
              )
            })}
          </g>

          {/* Fireflies */}
          {fireflies.map(f => (
            <motion.circle
              key={`firefly-${f.id}`}
              cx={f.cx}
              cy={f.cy}
              r={f.r}
              fill="#FFE87C"
              filter="url(#firefly-glow)"
              animate={{
                opacity: [0, 0.85, 0.9, 0.4, 0],
                cx: [f.cx, f.cx + 12, f.cx - 7, f.cx + 4, f.cx],
                cy: [f.cy, f.cy - 14, f.cy - 7, f.cy + 7, f.cy],
              }}
              transition={{ duration: f.duration, delay: f.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}

          {/* Butterflies */}
          <motion.g
            animate={{ x: [0, 38, 18, -20, 0], y: [0, -24, -44, -16, 0], rotate: [-8, 6, -4, 8, -8] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          >
            <g transform="translate(190 175)">
              <motion.path
                d="M0,0 C-16,-16 -26,-8 -22,2 C-19,10 -8,10 0,2 Z"
                fill="url(#wingGrad)"
                opacity={0.95}
                animate={{ scaleY: [1, 0.5, 1] }}
                transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '0px 0px' }}
              />
              <motion.path
                d="M0,0 C16,-16 26,-8 22,2 C19,10 8,10 0,2 Z"
                fill="url(#wingGrad)"
                opacity={0.95}
                animate={{ scaleY: [1, 0.5, 1] }}
                transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '0px 0px' }}
              />
              <motion.path
                d="M0,2 C-11,4 -17,12 -13,17 C-9,20 -3,14 0,5 Z"
                fill="url(#wingGrad)"
                opacity={0.82}
                animate={{ scaleY: [1, 0.5, 1] }}
                transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '0px 2px' }}
              />
              <motion.path
                d="M0,2 C11,4 17,12 13,17 C9,20 3,14 0,5 Z"
                fill="url(#wingGrad)"
                opacity={0.82}
                animate={{ scaleY: [1, 0.5, 1] }}
                transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '0px 2px' }}
              />
              <ellipse cx={0} cy={0} rx={1.3} ry={4.4} fill="#FFE9A8" />
              <path d="M0,-4 Q-2,-9 -5,-11" stroke="#FFE9A8" strokeWidth="0.8" fill="none" />
              <path d="M0,-4 Q2,-9 5,-11" stroke="#FFE9A8" strokeWidth="0.8" fill="none" />
            </g>
          </motion.g>
          <motion.g
            animate={{ x: [0, -32, -12, 22, 0], y: [0, -16, -36, -12, 0], rotate: [6, -6, 4, -8, 6] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          >
            <g transform="translate(420 150) scale(0.86)">
              <motion.path
                d="M0,0 C-16,-16 -26,-8 -22,2 C-19,10 -8,10 0,2 Z"
                fill="url(#wingGrad)"
                opacity={0.92}
                animate={{ scaleY: [1, 0.5, 1] }}
                transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '0px 0px' }}
              />
              <motion.path
                d="M0,0 C16,-16 26,-8 22,2 C19,10 8,10 0,2 Z"
                fill="url(#wingGrad)"
                opacity={0.92}
                animate={{ scaleY: [1, 0.5, 1] }}
                transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '0px 0px' }}
              />
              <motion.path
                d="M0,2 C-11,4 -17,12 -13,17 C-9,20 -3,14 0,5 Z"
                fill="url(#wingGrad)"
                opacity={0.8}
                animate={{ scaleY: [1, 0.5, 1] }}
                transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '0px 2px' }}
              />
              <motion.path
                d="M0,2 C11,4 17,12 13,17 C9,20 3,14 0,5 Z"
                fill="url(#wingGrad)"
                opacity={0.8}
                animate={{ scaleY: [1, 0.5, 1] }}
                transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '0px 2px' }}
              />
              <ellipse cx={0} cy={0} rx={1.2} ry={4} fill="#FFE9A8" />
              <path d="M0,-4 Q-2,-8 -4,-10" stroke="#FFE9A8" strokeWidth="0.8" fill="none" />
              <path d="M0,-4 Q2,-8 4,-10" stroke="#FFE9A8" strokeWidth="0.8" fill="none" />
            </g>
          </motion.g>

          {/* Falling petals from the tree */}
          {fallingPetals.map(p => (
            <motion.ellipse
              key={`petal-${p.id}`}
              cx={p.startX}
              cy={p.startY}
              rx={p.size}
              ry={p.size * 0.6}
              fill={p.color}
              opacity={0.85}
              animate={{
                cy: [p.startY, 620],
                cx: [p.startX, p.startX + p.driftX],
                opacity: [0.85, 0.7, 0],
                rotate: [0, 360, 720],
              }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeIn' }}
            />
          ))}
        </svg>
      </motion.div>
    </div>
  )
}
