'use client'

import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { nextQuoteFromCursor } from '@/lib/quotes'

type BallColor = 'gold' | 'rose' | 'ivory' | 'red'

interface Tier {
  readonly top: number
  readonly bottom: number
  readonly halfW: number
}

interface Ball {
  readonly x: number
  readonly y: number
  readonly r: number
  readonly c: BallColor
}

interface Light {
  readonly x: number
  readonly y: number
  readonly d: number
}

interface SnowDot {
  readonly x: number
  readonly y: number
  readonly r: number
  readonly o: number
}

const TIERS: readonly Tier[] = [
  { top: 305, bottom: 548, halfW: 236 },
  { top: 252, bottom: 496, halfW: 198 },
  { top: 200, bottom: 444, halfW: 162 },
  { top: 152, bottom: 392, halfW: 128 },
  { top: 106, bottom: 344, halfW: 96 },
  { top: 66, bottom: 300, halfW: 64 },
]

const ORNAMENTS: readonly Ball[] = [
  { x: 214, y: 514, r: 10, c: 'gold' },
  { x: 300, y: 528, r: 11, c: 'rose' },
  { x: 386, y: 512, r: 10, c: 'gold' },
  { x: 172, y: 462, r: 9, c: 'ivory' },
  { x: 256, y: 470, r: 9, c: 'red' },
  { x: 340, y: 466, r: 9, c: 'gold' },
  { x: 424, y: 458, r: 9, c: 'rose' },
  { x: 216, y: 408, r: 8, c: 'gold' },
  { x: 290, y: 414, r: 8, c: 'ivory' },
  { x: 372, y: 404, r: 8, c: 'gold' },
  { x: 238, y: 350, r: 7, c: 'rose' },
  { x: 310, y: 356, r: 7, c: 'red' },
  { x: 372, y: 346, r: 7, c: 'ivory' },
  { x: 268, y: 300, r: 6.5, c: 'gold' },
  { x: 336, y: 296, r: 6.5, c: 'rose' },
  { x: 280, y: 244, r: 6, c: 'ivory' },
  { x: 328, y: 238, r: 6, c: 'gold' },
  { x: 300, y: 182, r: 5.5, c: 'rose' },
]

const HEARTS: readonly { readonly x: number; readonly y: number; readonly s: number }[] = [
  { x: 236, y: 398, s: 0.8 },
  { x: 354, y: 428, s: 0.75 },
  { x: 300, y: 264, s: 0.7 },
]

const BALL_FILL: Record<BallColor, string> = {
  gold: 'url(#ballGold)',
  rose: 'url(#ballRose)',
  ivory: 'url(#ballIvory)',
  red: 'url(#ballRed)',
}

const BLESSINGS: readonly string[] = [
  '圣诞快乐，宝宝。',
  '这份礼物是：一直一直喜欢你。',
  '糖果归你，你归我。',
  '冬天很冷，有你就很暖。',
  '新的一年，也要在一起。',
  '平安夜快乐，我的宝贝。',
]

function makeRng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function skirtPath(tier: Tier): string {
  const { top, bottom, halfW } = tier
  const h = bottom - top
  const xL = 300 - halfW
  const xR = 300 + halfW
  const s = halfW / 3
  let d = `M300 ${top}`
  d += ` C ${300 - halfW * 0.34} ${top + h * 0.5} ${300 - halfW * 0.78} ${bottom - h * 0.14} ${xL} ${bottom}`
  d += ` Q ${xL + s * 0.5} ${bottom + 13} ${xL + s} ${bottom}`
  d += ` Q ${300 - s * 0.5} ${bottom + 14} ${300} ${bottom + 2}`
  d += ` Q ${300 + s * 0.5} ${bottom + 14} ${xR - s} ${bottom}`
  d += ` Q ${xR - s * 0.5} ${bottom + 13} ${xR} ${bottom}`
  d += ` C ${300 + halfW * 0.78} ${bottom - h * 0.14} ${300 + halfW * 0.34} ${top + h * 0.5} 300 ${top}`
  d += ' Z'
  return d
}

export function ChristmasTree() {
  const { lights, snow } = useMemo(() => {
    const rng = makeRng(1225)
    const lightsOut: Light[] = []
    const snowOut: SnowDot[] = []

    TIERS.slice(0, 5).forEach((tier, i) => {
      const x1 = 300 - tier.halfW * 0.8
      const x2 = 300 + tier.halfW * 0.8
      const y0 = tier.bottom - 30
      const sag = 14 + tier.halfW * 0.055
      const n = Math.max(6, Math.round(tier.halfW / 20))
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n
        const it = 1 - t
        const x = it * it * x1 + 2 * it * t * 300 + t * t * x2
        const y = it * it * y0 + 2 * it * t * (y0 + sag) + t * t * y0
        lightsOut.push({ x, y, d: (k * 0.21 + i * 0.33) % 2.2 })
      }
    })

    for (let i = 0; i < 22; i++) {
      const t = rng()
      const y = 140 + rng() * 380
      const halfW = Math.max(24, 236 * (1 - (y - 130) / 470))
      const x = 300 + (t - 0.5) * 2 * halfW * 0.86
      snowOut.push({ x, y, r: 1 + rng() * 1.4, o: 0.35 + rng() * 0.4 })
    }

    return { lights: lightsOut, snow: snowOut }
  }, [])

  const burst = (e: React.MouseEvent) => {
    window.dispatchEvent(new CustomEvent('tree-burst', { detail: { x: e.clientX, y: e.clientY } }))
  }

  const burstAndToast = (e: React.MouseEvent) => {
    e.stopPropagation()
    burst(e)
    const text = BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)]
    window.dispatchEvent(new CustomEvent('love-toast', { detail: { text } }))
  }

  const handleStarClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    burst(e)
    window.dispatchEvent(new CustomEvent('love-toast', { detail: { text: nextQuoteFromCursor() } }))
  }

  const gift = (k: string, x: number, y: number, w: number, h: number, fill: string, ribbon: string) => (
    <g key={k} onClick={burstAndToast} style={{ cursor: 'pointer' }}>
      <ellipse cx={x + w / 2} cy={y + h + 2} rx={w * 0.6} ry={4.5} fill="rgba(4,6,18,0.4)" />
      <rect x={x} y={y} width={w} height={h} rx={3} fill={fill} />
      <rect x={x - 1.5} y={y - 0.5} width={w + 3} height={Math.max(10, h * 0.24)} rx={3} fill={fill} />
      <rect x={x + w / 2 - 2.5} y={y - 0.5} width={5} height={h + 0.5} fill={ribbon} />
      <rect x={x} y={y + h * 0.46} width={w} height={3.5} fill={ribbon} />
      <path
        d={`M${x + w / 2} ${y} C ${x + w / 2 - w * 0.26} ${y - h * 0.3} ${x + w / 2 - w * 0.44} ${y - h * 0.04} ${x + w / 2} ${y} Z`}
        fill="none"
        stroke={ribbon}
        strokeWidth="2"
      />
      <path
        d={`M${x + w / 2} ${y} C ${x + w / 2 + w * 0.26} ${y - h * 0.3} ${x + w / 2 + w * 0.44} ${y - h * 0.04} ${x + w / 2} ${y} Z`}
        fill="none"
        stroke={ribbon}
        strokeWidth="2"
      />
      <circle cx={x + w / 2} cy={y} r={2.6} fill={ribbon} />
    </g>
  )

  const [wish, setWish] = useState(false)
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    setCompact(window.matchMedia('(max-width: 820px)').matches)
  }, [])
  const pressTimer = useRef<number | null>(null)
  const wishTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (pressTimer.current !== null) window.clearTimeout(pressTimer.current)
      if (wishTimer.current !== null) window.clearTimeout(wishTimer.current)
    }
  }, [])

  const handlePointerDown = (e: React.PointerEvent) => {
    const px = e.clientX
    const py = e.clientY
    if (pressTimer.current !== null) window.clearTimeout(pressTimer.current)
    pressTimer.current = window.setTimeout(() => {
      pressTimer.current = null
      setWish(true)
      window.dispatchEvent(new CustomEvent('tree-burst', { detail: { x: px, y: py } }))
      window.dispatchEvent(new CustomEvent('love-toast', { detail: { text: '✨ 愿望已被圣诞老人收到' } }))
      if (wishTimer.current !== null) window.clearTimeout(wishTimer.current)
      wishTimer.current = window.setTimeout(() => setWish(false), 3800)
    }, 520)
  }
  const cancelPress = () => {
    if (pressTimer.current !== null) {
      window.clearTimeout(pressTimer.current)
      pressTimer.current = null
    }
  }

  return (
    <div
      className={`absolute left-1/2 -translate-x-1/2 cursor-pointer ${wish ? 'xmas-wish' : ''}`}
      style={{
        bottom: 'calc(var(--bottom-h, 100px) + 6px)',
        width: 'var(--tree-h, min(88vmin, 48vh))',
        height: 'var(--tree-h, min(88vmin, 48vh))',
        zIndex: 10,
      }}
      onClick={burst}
      onPointerDown={handlePointerDown}
      onPointerUp={cancelPress}
      onPointerLeave={cancelPress}
      onPointerCancel={cancelPress}
    >
      <motion.div
        className="w-full h-full"
        animate={{ rotate: [-0.6, 0.6] }}
        transition={{ duration: 10, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        style={{ transformOrigin: 'bottom center', willChange: 'transform' }}
      >
        <svg viewBox="0 0 600 620" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="tierA" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2E7059" />
              <stop offset="55%" stopColor="#194B3A" />
              <stop offset="100%" stopColor="#0D2F24" />
            </linearGradient>
            <linearGradient id="tierB" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#28634E" />
              <stop offset="55%" stopColor="#154233" />
              <stop offset="100%" stopColor="#0A271E" />
            </linearGradient>
            <linearGradient id="tierLight" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BFE8D4" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#BFE8D4" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#BFE8D4" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="snowGround" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F1F3F9" />
              <stop offset="100%" stopColor="#C7D2E6" />
            </linearGradient>
            <radialGradient id="aura" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#F2D9A6" stopOpacity="0.16" />
              <stop offset="45%" stopColor="#E8C98A" stopOpacity="0.07" />
              <stop offset="100%" stopColor="#E8C98A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF6DA" stopOpacity="0.8" />
              <stop offset="40%" stopColor="#F2D9A6" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#F2D9A6" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="starFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFDF4" />
              <stop offset="45%" stopColor="#F4DFAE" />
              <stop offset="100%" stopColor="#CBA45F" />
            </linearGradient>
            <radialGradient id="ballGold" cx="34%" cy="30%" r="78%">
              <stop offset="0%" stopColor="#FFF8E6" />
              <stop offset="32%" stopColor="#E9CB92" />
              <stop offset="72%" stopColor="#C69B52" />
              <stop offset="100%" stopColor="#7A5A24" />
            </radialGradient>
            <radialGradient id="ballRose" cx="34%" cy="30%" r="78%">
              <stop offset="0%" stopColor="#FFEDF2" />
              <stop offset="34%" stopColor="#E7A3B4" />
              <stop offset="74%" stopColor="#C97A8E" />
              <stop offset="100%" stopColor="#7C4152" />
            </radialGradient>
            <radialGradient id="ballIvory" cx="34%" cy="30%" r="78%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="42%" stopColor="#EFE9DC" />
              <stop offset="78%" stopColor="#BEB5A2" />
              <stop offset="100%" stopColor="#7A7363" />
            </radialGradient>
            <radialGradient id="ballRed" cx="34%" cy="30%" r="78%">
              <stop offset="0%" stopColor="#F8CBD0" />
              <stop offset="38%" stopColor="#C4535E" />
              <stop offset="80%" stopColor="#98323D" />
              <stop offset="100%" stopColor="#5E1A22" />
            </radialGradient>
            <linearGradient id="giftIvory" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FAF7F0" />
              <stop offset="100%" stopColor="#D8CFBD" />
            </linearGradient>
            <linearGradient id="giftGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2F6E57" />
              <stop offset="100%" stopColor="#123a2d" />
            </linearGradient>
            <linearGradient id="giftRose" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EDB6C4" />
              <stop offset="100%" stopColor="#B46A7C" />
            </linearGradient>
            <linearGradient id="ribbonGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF4D4" />
              <stop offset="100%" stopColor="#D9B26A" />
            </linearGradient>
            <linearGradient id="ribbonIvory" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#DCE2EC" />
            </linearGradient>
          </defs>

          {/* Soft warm aura */}
          <ellipse cx="300" cy="300" rx="300" ry="290" fill="url(#aura)" />

          {/* Trunk */}
          <rect x="287" y="540" width="26" height="58" rx="3" fill="#3b2618" />
          <rect x="287" y="540" width="7" height="58" rx="3" fill="rgba(232,201,138,0.14)" />

          {/* Tree tiers */}
          {TIERS.map((tier, i) => (
            <g key={`tier-${i}`}>
              <path
                d={skirtPath(tier)}
                fill={i % 2 === 0 ? 'url(#tierA)' : 'url(#tierB)'}
                stroke="rgba(232,201,138,0.42)"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              <path d={skirtPath(tier)} fill="url(#tierLight)" />
            </g>
          ))}

          {/* Fine snow dusting */}
          {(compact ? snow.slice(0, 12) : snow).map((s, i) => (
            <circle key={`snowdot-${i}`} cx={s.x} cy={s.y} r={s.r} fill="#F4F7FF" opacity={s.o} />
          ))}

          {/* Delicate light strings */}
          {TIERS.slice(0, 5).map((tier, i) => {
            const x1 = 300 - tier.halfW * 0.8
            const x2 = 300 + tier.halfW * 0.8
            const y0 = tier.bottom - 30
            return (
              <path
                key={`garland-${i}`}
                d={`M ${x1} ${y0} Q 300 ${y0 + 14 + tier.halfW * 0.055} ${x2} ${y0}`}
                fill="none"
                stroke="rgba(232,201,138,0.2)"
                strokeWidth="0.9"
              />
            )
          })}
          {(compact ? lights.filter((_, i) => i % 2 === 0) : lights).map((l, i) => (
            <g key={`light-${i}`} className="xmas-light" style={{ animationDelay: `${l.d}s` }}>
              <circle cx={l.x} cy={l.y} r={4.6} fill="#FFE7B3" opacity="0.14" />
              <circle cx={l.x} cy={l.y} r={1.7} fill="#FFEDC4" />
            </g>
          ))}

          {/* Hanging hearts */}
          {HEARTS.map((h, i) => (
            <g key={`heart-${i}`}>
              <line
                x1={h.x}
                y1={h.y - 16}
                x2={h.x}
                y2={h.y - 3}
                stroke="rgba(232,201,138,0.35)"
                strokeWidth="0.8"
              />
              <g transform={`translate(${h.x - 12 * h.s} ${h.y - 2}) scale(${h.s})`}>
                <path
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  fill="url(#ballRose)"
                />
              </g>
            </g>
          ))}

          {/* Glossy ornaments */}
          {ORNAMENTS.map((o, i) => (
            <g key={`orn-${i}`} onClick={burst} style={{ cursor: 'pointer' }}>
              <line
                x1={o.x}
                y1={o.y - o.r - 10}
                x2={o.x}
                y2={o.y - o.r}
                stroke="rgba(232,201,138,0.32)"
                strokeWidth="0.8"
              />
              <circle cx={o.x} cy={o.y} r={o.r + 4} fill={BALL_FILL[o.c]} opacity="0.16" />
              <circle cx={o.x} cy={o.y} r={o.r} fill={BALL_FILL[o.c]} />
              <circle
                cx={o.x - o.r * 0.34}
                cy={o.y - o.r * 0.38}
                r={o.r * 0.26}
                fill="#FFFFFF"
                opacity="0.78"
              />
            </g>
          ))}

          {/* Ground: soft shadow + snow mounds */}
          <ellipse cx="300" cy="576" rx="248" ry="16" fill="rgba(4,8,20,0.45)" />
          <path
            d="M0 592 C 90 574, 180 580, 260 588 C 360 598, 470 596, 600 580 L 600 620 L 0 620 Z"
            fill="url(#snowGround)"
          />
          <path
            d="M0 604 C 140 594, 300 600, 460 604 C 520 606, 570 602, 600 600 L 600 620 L 0 620 Z"
            fill="#B9C5DC"
            opacity="0.5"
          />

          {/* Refined gifts */}
          {gift('g1', 162, 548, 62, 48, 'url(#giftIvory)', 'url(#ribbonGold)')}
          {gift('g2', 236, 566, 44, 32, 'url(#giftRose)', 'url(#ribbonIvory)')}
          {gift('g3', 352, 550, 58, 46, 'url(#giftGreen)', 'url(#ribbonGold)')}

          {/* Topper star: slender 4-point + soft glow */}
          <g className="xmas-star" onClick={handleStarClick} style={{ cursor: 'pointer' }}>
            <circle cx="300" cy="46" r="72" fill="url(#starGlow)" />
            <g transform="translate(300 46)">
              <path
                d="M0,-34 C 2,-11 6,-6 28,0 C 6,6 2,11 0,34 C -2,11 -6,6 -28,0 C -6,-6 -2,-11 0,-34 Z"
                fill="url(#starFill)"
                stroke="rgba(255,250,235,0.65)"
                strokeWidth="0.8"
              />
              <path
                d="M0,-15 C 1,-5 3,-3 12,0 C 3,3 1,5 0,15 C -1,5 -3,3 -12,0 C -3,-3 -1,-5 0,-15 Z"
                fill="url(#starFill)"
                opacity="0.75"
                transform="rotate(45)"
              />
            </g>
            <line x1="300" y1="0" x2="300" y2="-16" stroke="rgba(255,242,205,0.55)" strokeWidth="1.3" strokeLinecap="round" />
            <line x1="204" y1="46" x2="226" y2="46" stroke="rgba(255,242,205,0.4)" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="374" y1="46" x2="396" y2="46" stroke="rgba(255,242,205,0.4)" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </svg>
      </motion.div>
    </div>
  )
}
