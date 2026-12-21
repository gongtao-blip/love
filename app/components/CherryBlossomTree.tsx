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

interface Blossom {
  readonly x: number
  readonly y: number
  readonly s: number
}

const PETAL_COLORS = ['#FF69B4', '#FF1493', '#FFB7C5', '#FFD1DC', '#FF85C2'] as const

const BLOSSOMS: readonly Blossom[] = [
  { x: 250, y: 135, s: 1.35 },
  { x: 210, y: 150, s: 1.15 },
  { x: 290, y: 150, s: 1.2 },
  { x: 170, y: 175, s: 1.05 },
  { x: 330, y: 175, s: 1.15 },
  { x: 240, y: 185, s: 1.3 },
  { x: 270, y: 205, s: 1.1 },
  { x: 130, y: 205, s: 1.2 },
  { x: 370, y: 205, s: 1.25 },
  { x: 195, y: 215, s: 1.0 },
  { x: 305, y: 215, s: 1.05 },
  { x: 90, y: 235, s: 1.05 },
  { x: 410, y: 235, s: 1.05 },
  { x: 150, y: 245, s: 1.1 },
  { x: 350, y: 245, s: 1.1 },
  { x: 250, y: 245, s: 1.15 },
  { x: 110, y: 270, s: 0.95 },
  { x: 390, y: 270, s: 0.95 },
  { x: 200, y: 275, s: 1.0 },
  { x: 300, y: 275, s: 1.0 },
  { x: 250, y: 295, s: 0.95 },
  { x: 160, y: 300, s: 0.9 },
  { x: 340, y: 300, s: 0.9 },
  { x: 85, y: 310, s: 0.85 },
  { x: 415, y: 310, s: 0.85 },
  { x: 120, y: 330, s: 0.85 },
  { x: 380, y: 330, s: 0.85 },
  { x: 220, y: 325, s: 0.85 },
  { x: 280, y: 325, s: 0.85 },
  { x: 250, y: 165, s: 1.15 },
  { x: 310, y: 135, s: 1.05 },
  { x: 190, y: 135, s: 1.0 },
  { x: 140, y: 150, s: 0.9 },
  { x: 360, y: 150, s: 0.9 },
] as const

function makeRng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

export function CherryBlossomTree() {
  const fireflies = useMemo<readonly Firefly[]>(() => {
    const rng = makeRng(77)
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      cx: 70 + rng() * 360,
      cy: 70 + rng() * 280,
      r: 1 + rng() * 1.8,
      duration: 3.5 + rng() * 4,
      delay: rng() * 5,
    }))
  }, [])

  const fallingPetals = useMemo<readonly FallingPetal[]>(() => {
    const rng = makeRng(123)
    return Array.from({ length: 16 }, (_, i) => ({
      id: i,
      startX: 110 + rng() * 280,
      startY: 170 + rng() * 90,
      driftX: -60 + rng() * 120,
      duration: 6 + rng() * 5,
      delay: i * 1.1 + rng() * 2,
      size: 2.2 + rng() * 3,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
    }))
  }, [])

  const blades = useMemo<readonly Blade[]>(() => {
    const rng = makeRng(211)
    return Array.from({ length: 46 }, (_, i) => ({
      id: i,
      x: 6 + rng() * 488,
      h: 14 + rng() * 26,
      bend: (rng() - 0.5) * 16,
      opacity: 0.22 + rng() * 0.35,
    }))
  }, [])

  const blossomCluster = (k: number, cx: number, cy: number, scale: number, opacity: number, rot: number) => (
    <g key={k} transform={`translate(${cx},${cy}) rotate(${rot}) scale(${scale})`} opacity={opacity}>
      {[0, 72, 144, 216, 288].map((angle, j) => (
        <path
          key={j}
          d="M0,-2 C4,-7 8,-11 0,-17 C-8,-11 -4,-7 0,-2"
          fill="url(#petalGrad)"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="0.4"
          transform={`rotate(${angle})`}
          opacity={0.92}
        />
      ))}
      <circle cx="0" cy="0" r="2.8" fill="#FFE9A8" />
      <circle cx="0" cy="0" r="1.2" fill="#FFFDF5" opacity="0.8" />
    </g>
  )

  return (
    <div
      className="absolute left-1/2 bottom-[1%] -translate-x-1/2"
      style={{ width: 'var(--tree-h, min(84vmin, 62vh))', height: 'var(--tree-h, min(84vmin, 62vh))', zIndex: 10 }}
    >
      <motion.div
        className="w-full h-full"
        animate={{ rotate: [-1.2, 1.2] }}
        transition={{ duration: 8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        style={{ transformOrigin: 'bottom center' }}
      >
        <svg viewBox="0 0 500 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="blossom-glow" x="-30%" y="-30%" width="160%" height="160%">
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
              <stop offset="0%" stopColor="#FFE1EA" />
              <stop offset="40%" stopColor="#FF8BB0" />
              <stop offset="80%" stopColor="#FF4D8D" />
              <stop offset="100%" stopColor="#FF69B4" />
            </radialGradient>
            <radialGradient id="blossomFill1" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFB7C5" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#FF69B4" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#FF1493" stopOpacity="0.42" />
            </radialGradient>
            <radialGradient id="blossomFill2" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#FFD1DC" stopOpacity="0.82" />
              <stop offset="60%" stopColor="#FFB7C5" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#FF85C2" stopOpacity="0.3" />
            </radialGradient>
            <radialGradient id="canopyLight" cx="55%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFF3E0" stopOpacity="0.16" />
              <stop offset="55%" stopColor="#FFD9EC" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#FFD9EC" stopOpacity="0" />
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
            <linearGradient id="wingGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE1EA" />
              <stop offset="60%" stopColor="#FF8BB0" />
              <stop offset="100%" stopColor="#FF4D8D" />
            </linearGradient>
          </defs>

          {/* Ground silhouette + grass */}
          <g>
            <path d="M0 585 Q125 562 250 576 Q375 590 500 568 L500 600 L0 600 Z" fill="#160b30" />
            <path d="M0 592 Q125 578 250 587 Q375 596 500 582 L500 600 L0 600 Z" fill="#0e0722" opacity="0.8" />
            {blades.map(b => (
              <path
                key={`blade-${b.id}`}
                d={`M${b.x} 598 Q${b.x + b.bend * 0.4} ${598 - b.h * 0.6} ${b.x + b.bend} ${598 - b.h}`}
                stroke="#FFB7C5"
                strokeOpacity={b.opacity}
                strokeWidth="1.3"
                fill="none"
                strokeLinecap="round"
              />
            ))}
            {/* tiny grass flowers */}
            {[70, 120, 165, 205, 330, 380, 420, 455].map((x, i) => (
              <circle key={`gf-${i}`} cx={x} cy={590 - (i % 3) * 6} r={1.6} fill={i % 2 === 0 ? '#FFD1DC' : '#FFF3B0'} opacity="0.85" />
            ))}
          </g>

          {/* Tree trunk */}
          <g filter="url(#bark-texture)">
            <path
              d="M230 590 C234 545 236 505 240 470 C243 440 247 412 251 388 L259 388 C263 412 267 440 270 470 C274 505 276 545 280 590 Z"
              fill="url(#trunkGrad)"
            />
            {/* Root flares */}
            <path d="M214 592 Q226 578 238 592 Z" fill="#3D2314" opacity="0.85" />
            <path d="M286 592 Q274 578 262 592 Z" fill="#3D2314" opacity="0.85" />
          </g>
          {/* Moonlight rim light on trunk */}
          <path
            d="M257 588 C261 545 264 505 267 470 C270 440 266 414 260 390"
            stroke="rgba(255,228,200,0.35)"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
            filter="url(#moonlight)"
          />

          {/* Main branches */}
          <g opacity="0.95">
            <path d="M250 392 C215 360 175 340 135 322 C105 308 80 292 60 268" stroke="url(#branchGrad)" strokeWidth="10" fill="none" strokeLinecap="round" />
            <path d="M250 392 C285 360 325 340 365 322 C395 308 420 292 440 268" stroke="url(#branchGrad)" strokeWidth="10" fill="none" strokeLinecap="round" />
            <path d="M250 384 C222 342 196 300 170 262 C150 232 130 206 108 178" stroke="url(#branchGrad)" strokeWidth="8" fill="none" strokeLinecap="round" />
            <path d="M250 384 C278 342 304 300 330 262 C350 232 370 206 392 178" stroke="url(#branchGrad)" strokeWidth="8" fill="none" strokeLinecap="round" />
            <path d="M250 380 C250 330 250 275 250 225 C250 195 248 165 246 135" stroke="url(#branchGrad)" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M250 398 C205 388 160 382 118 372 C86 364 60 350 38 330" stroke="url(#branchGrad)" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M250 398 C295 388 340 382 382 372 C414 364 440 350 462 330" stroke="url(#branchGrad)" strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>

          {/* Sub branches / twigs */}
          <g opacity="0.78">
            <path d="M100 296 C90 270 80 248 68 225" stroke="#5C3A24" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M160 335 C150 310 140 285 138 258" stroke="#5C3A24" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M340 335 C350 310 360 285 362 258" stroke="#5C3A24" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M400 296 C410 270 420 248 432 225" stroke="#5C3A24" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M250 225 C235 200 222 175 215 148" stroke="#5C3A24" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M250 225 C265 200 278 175 285 148" stroke="#5C3A24" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M118 372 C100 352 88 330 80 305" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M382 372 C400 352 412 330 420 305" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M170 262 C158 236 150 210 148 182" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M330 262 C342 236 350 210 352 182" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M250 260 C260 225 268 195 275 165" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M250 260 C240 225 232 195 225 165" stroke="#5C3A24" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M68 225 C55 200 48 180 44 160" stroke="#6B4226" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M432 225 C445 200 452 180 456 160" stroke="#6B4226" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M215 148 C205 125 200 105 198 88" stroke="#6B4226" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M285 148 C295 125 300 105 302 88" stroke="#6B4226" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </g>

          {/* Soft blossom clusters (watercolor cloud) */}
          <g filter="url(#blossom-glow)">
            <ellipse cx="250" cy="140" rx="78" ry="60" fill="url(#blossomFill1)" opacity="0.62" />
            <ellipse cx="185" cy="165" rx="64" ry="52" fill="url(#blossomFill2)" opacity="0.58" />
            <ellipse cx="315" cy="165" rx="64" ry="52" fill="url(#blossomFill2)" opacity="0.58" />
            <ellipse cx="250" cy="205" rx="92" ry="62" fill="url(#blossomFill1)" opacity="0.55" />
            <ellipse cx="120" cy="215" rx="58" ry="52" fill="url(#blossomFill1)" opacity="0.56" />
            <ellipse cx="380" cy="215" rx="58" ry="52" fill="url(#blossomFill1)" opacity="0.56" />
            <ellipse cx="90" cy="262" rx="42" ry="38" fill="url(#blossomFill2)" opacity="0.5" />
            <ellipse cx="410" cy="262" rx="42" ry="38" fill="url(#blossomFill2)" opacity="0.5" />
            <ellipse cx="170" cy="280" rx="52" ry="40" fill="url(#blossomFill2)" opacity="0.5" />
            <ellipse cx="330" cy="280" rx="52" ry="40" fill="url(#blossomFill2)" opacity="0.5" />
            <ellipse cx="250" cy="285" rx="66" ry="42" fill="url(#blossomFill1)" opacity="0.46" />
            <ellipse cx="250" cy="110" rx="46" ry="32" fill="url(#blossomFill2)" opacity="0.5" />
            <ellipse cx="145" cy="140" rx="36" ry="30" fill="url(#blossomFill1)" opacity="0.48" />
            <ellipse cx="355" cy="140" rx="36" ry="30" fill="url(#blossomFill1)" opacity="0.48" />
            <ellipse cx="250" cy="320" rx="56" ry="30" fill="url(#blossomFill2)" opacity="0.42" />
            <ellipse cx="75" cy="300" rx="28" ry="24" fill="url(#blossomFill1)" opacity="0.42" />
            <ellipse cx="425" cy="300" rx="28" ry="24" fill="url(#blossomFill1)" opacity="0.42" />
          </g>

          {/* Moonlight wash on canopy */}
          <ellipse cx="265" cy="185" rx="185" ry="135" fill="url(#canopyLight)" filter="url(#moonlight)" />

          {/* Individual 5-petal blossoms */}
          <g filter="url(#moonlight)">
            {BLOSSOMS.map((b, i) => blossomCluster(i, b.x, b.y, b.s, 0.9, ((i * 47) % 360) - 20))}
          </g>

          {/* Scattered pollen sparkles */}
          <g opacity="0.75">
            {Array.from({ length: 30 }, (_, i) => {
              const angle = (i / 30) * Math.PI * 2
              const r = 95 + Math.sin(i * 2.7) * 62
              const cx = 250 + Math.cos(angle) * r
              const cy = 205 + Math.sin(angle) * r * 0.72
              return (
                <circle
                  key={`dot-${i}`}
                  cx={cx}
                  cy={cy}
                  r={1.4 + (i % 4) * 0.6}
                  fill={i % 3 === 0 ? '#FFE9A8' : i % 3 === 1 ? '#FFD1DC' : '#FFFFFF'}
                  opacity={0.45 + (i % 5) * 0.1}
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
                cx: [f.cx, f.cx + 10, f.cx - 6, f.cx + 4, f.cx],
                cy: [f.cy, f.cy - 12, f.cy - 6, f.cy + 6, f.cy],
              }}
              transition={{ duration: f.duration, delay: f.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}

          {/* Butterflies */}
          <motion.g
            animate={{ x: [0, 30, 14, -16, 0], y: [0, -20, -36, -14, 0], rotate: [-8, 6, -4, 8, -8] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          >
            <g transform="translate(150 165)">
              <motion.ellipse
                cx={-5}
                cy={0}
                rx={6.5}
                ry={4.2}
                fill="url(#wingGrad)"
                transform="rotate(-25)"
                opacity={0.95}
                animate={{ scaleY: [1, 0.55, 1] }}
                transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.ellipse
                cx={5}
                cy={0}
                rx={6.5}
                ry={4.2}
                fill="url(#wingGrad)"
                transform="rotate(25)"
                opacity={0.95}
                animate={{ scaleY: [1, 0.55, 1] }}
                transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <ellipse cx={0} cy={0} rx={1.3} ry={4} fill="#FFE9A8" />
            </g>
          </motion.g>
          <motion.g
            animate={{ x: [0, -26, -10, 18, 0], y: [0, -14, -30, -10, 0], rotate: [6, -6, 4, -8, 6] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          >
            <g transform="translate(340 135)">
              <motion.ellipse
                cx={-5}
                cy={0}
                rx={5.5}
                ry={3.6}
                fill="url(#wingGrad)"
                transform="rotate(-25)"
                opacity={0.9}
                animate={{ scaleY: [1, 0.55, 1] }}
                transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.ellipse
                cx={5}
                cy={0}
                rx={5.5}
                ry={3.6}
                fill="url(#wingGrad)"
                transform="rotate(25)"
                opacity={0.9}
                animate={{ scaleY: [1, 0.55, 1] }}
                transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
              />
              <ellipse cx={0} cy={0} rx={1.1} ry={3.4} fill="#FFE9A8" />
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
                cy: [p.startY, 600],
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
