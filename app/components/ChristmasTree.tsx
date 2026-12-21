'use client'

import { motion } from 'framer-motion'
import { useMemo } from 'react'

type BallColor = 'red' | 'gold' | 'pink' | 'silver'

interface Tier {
  readonly top: number
  readonly bottom: number
  readonly halfW: number
}

interface Bough {
  readonly x: number
  readonly y: number
  readonly rx: number
  readonly ry: number
  readonly rot: number
  readonly fill: string
  readonly snow: boolean
}

interface Ball {
  readonly x: number
  readonly y: number
  readonly r: number
  readonly c: BallColor
}

interface LightDot {
  readonly x: number
  readonly y: number
  readonly c: string
  readonly d: number
}

const TIERS: readonly Tier[] = [
  { top: 300, bottom: 560, halfW: 245 },
  { top: 245, bottom: 500, halfW: 210 },
  { top: 195, bottom: 445, halfW: 176 },
  { top: 150, bottom: 392, halfW: 144 },
  { top: 110, bottom: 342, halfW: 112 },
  { top: 74, bottom: 292, halfW: 80 },
]

const BOUGH_FILLS = ['url(#boughGrad1)', 'url(#boughGrad2)', 'url(#boughGrad3)'] as const
const LIGHT_COLORS = ['#FFE9A0', '#FF6B7A', '#8FEAFF', '#FFFFFF'] as const
const BALL_ORDER: readonly BallColor[] = ['red', 'gold', 'pink', 'silver']
const BALL_FILL: Record<BallColor, string> = {
  red: 'url(#ballRed)',
  gold: 'url(#ballGold)',
  pink: 'url(#ballPink)',
  silver: 'url(#ballSilver)',
}

const BLESSINGS: readonly string[] = [
  '🎄 圣诞快乐，宝宝！',
  '🎁 这份礼物是：一直一直喜欢你',
  '🍬 糖果归你，你归我',
  '⛄ 冬天很冷，但有你就很暖',
  '🌟 新的一年，也要在一起',
  '❤️ 平安夜快乐，我的宝贝',
]

function makeRng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

export function ChristmasTree() {
  const { boughs, balls, lights } = useMemo(() => {
    const rng = makeRng(20241225)
    const boughsOut: Bough[] = []
    const ballsOut: Ball[] = []
    const lightsOut: LightDot[] = []
    const ballCounts = [5, 5, 4, 4, 3, 2]

    TIERS.forEach((tier, i) => {
      const n = Math.max(5, Math.round(tier.halfW / 15))
      const step = (2 * tier.halfW) / n
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n
        const x = 300 - tier.halfW + t * 2 * tier.halfW
        const u = (x - 300) / tier.halfW
        const yEdge = tier.bottom + 12 * (1 - u * u)
        const rx = step * 0.68
        const ry = rx * 0.55
        let shade = (k + i) % 3
        if (u > 0.35 && shade > 0) shade -= 1
        const snow = i >= 4 ? rng() < 0.85 : rng() < 0.5
        boughsOut.push({ x, y: yEdge, rx, ry, rot: u * 22, fill: BOUGH_FILLS[shade], snow })
      }

      if (i < 5) {
        const x1 = 300 - tier.halfW * 0.8
        const x2 = 300 + tier.halfW * 0.8
        const y0 = tier.bottom - 34
        const sag = 18 + tier.halfW * 0.07
        const ln = Math.round(tier.halfW / 19)
        for (let k = 0; k < ln; k++) {
          const t = (k + 0.5) / ln
          const it = 1 - t
          const x = it * it * x1 + 2 * it * t * 300 + t * t * x2
          const y = it * it * y0 + 2 * it * t * (y0 + sag) + t * t * y0
          lightsOut.push({ x, y, c: LIGHT_COLORS[(k + i) % LIGHT_COLORS.length], d: (k * 0.18 + i * 0.27) % 2 })
        }
      }

      const cnt = ballCounts[i]
      for (let j = 0; j < cnt; j++) {
        const t = (j + 0.5) / cnt + (rng() - 0.5) * 0.06
        const x = 300 - tier.halfW * 0.84 + t * 1.68 * tier.halfW
        const u = (x - 300) / tier.halfW
        const yEdge = tier.bottom + 12 * (1 - u * u)
        const r = Math.max(5.5, (11 - i * 0.9) * (0.85 + rng() * 0.35))
        ballsOut.push({ x, y: yEdge + 15 + rng() * 7, r, c: BALL_ORDER[(j + i) % BALL_ORDER.length] })
      }
    })

    return { boughs: boughsOut, balls: ballsOut, lights: lightsOut }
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

  const gift = (k: string, x: number, y: number, w: number, h: number, fill: string, ribbon: string) => (
    <g key={k} onClick={burstAndToast} style={{ cursor: 'pointer' }}>
      <ellipse cx={x + w / 2} cy={y + h + 2} rx={w * 0.62} ry={5.5} fill="rgba(10,12,40,0.35)" />
      <rect x={x} y={y} width={w} height={h} rx={5} fill={fill} />
      <rect x={x - 2} y={y - 1} width={w + 4} height={Math.max(12, h * 0.26)} rx={5} fill={fill} />
      <rect
        x={x + w / 2 - Math.max(3.5, w * 0.07)}
        y={y - 1}
        width={Math.max(7, w * 0.14)}
        height={h + 1}
        fill={ribbon}
      />
      <rect x={x} y={y + h * 0.45} width={w} height={Math.max(6, h * 0.12)} fill={ribbon} />
      <path
        d={`M${x + w / 2} ${y} C ${x + w / 2 - w * 0.3} ${y - h * 0.34} ${x + w / 2 - w * 0.5} ${y - h * 0.04} ${x + w / 2} ${y} Z`}
        fill={ribbon}
      />
      <path
        d={`M${x + w / 2} ${y} C ${x + w / 2 + w * 0.3} ${y - h * 0.34} ${x + w / 2 + w * 0.5} ${y - h * 0.04} ${x + w / 2} ${y} Z`}
        fill={ribbon}
      />
      <circle
        cx={x + w / 2}
        cy={y}
        r={Math.max(4, w * 0.07)}
        fill={ribbon}
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="0.8"
      />
    </g>
  )

  return (
    <div
      className="absolute left-1/2 bottom-[1%] -translate-x-1/2 cursor-pointer"
      style={{
        width: 'var(--tree-h, min(84vmin, 60vh))',
        height: 'var(--tree-h, min(84vmin, 60vh))',
        zIndex: 10,
      }}
      onClick={burst}
    >
      <motion.div
        className="w-full h-full"
        animate={{ rotate: [-0.7, 0.7] }}
        transition={{ duration: 9, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        style={{ transformOrigin: 'bottom center', willChange: 'transform' }}
      >
        <svg viewBox="0 0 600 620" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="boughGrad1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#43b585" />
              <stop offset="55%" stopColor="#1f7d58" />
              <stop offset="100%" stopColor="#12523b" />
            </linearGradient>
            <linearGradient id="boughGrad2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2f9a6e" />
              <stop offset="55%" stopColor="#176349" />
              <stop offset="100%" stopColor="#0c3f2d" />
            </linearGradient>
            <linearGradient id="boughGrad3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#23815e" />
              <stop offset="55%" stopColor="#114e39" />
              <stop offset="100%" stopColor="#082e20" />
            </linearGradient>
            <linearGradient id="tierGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#124d38" />
              <stop offset="100%" stopColor="#0a3324" />
            </linearGradient>
            <linearGradient id="snowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F4F8FF" />
              <stop offset="100%" stopColor="#C4D7F4" />
            </linearGradient>
            <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF6CC" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#FFD85E" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#FFD85E" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="starFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFBE3" />
              <stop offset="50%" stopColor="#FFDD66" />
              <stop offset="100%" stopColor="#F5A623" />
            </linearGradient>
            <radialGradient id="ballRed" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#FFD9DE" />
              <stop offset="35%" stopColor="#F2334E" />
              <stop offset="100%" stopColor="#7A0E1D" />
            </radialGradient>
            <radialGradient id="ballGold" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#FFFCE8" />
              <stop offset="38%" stopColor="#FFCF4D" />
              <stop offset="100%" stopColor="#9A6A0B" />
            </radialGradient>
            <radialGradient id="ballPink" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#FFE6F0" />
              <stop offset="38%" stopColor="#FF6FA8" />
              <stop offset="100%" stopColor="#9E2654" />
            </radialGradient>
            <radialGradient id="ballSilver" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="42%" stopColor="#CFE0FF" />
              <stop offset="100%" stopColor="#5F78A8" />
            </radialGradient>
            <linearGradient id="giftRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF6B7A" />
              <stop offset="100%" stopColor="#C01C30" />
            </linearGradient>
            <linearGradient id="giftGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFE590" />
              <stop offset="100%" stopColor="#D29B16" />
            </linearGradient>
            <linearGradient id="giftBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#78B8FF" />
              <stop offset="100%" stopColor="#2C5DB8" />
            </linearGradient>
            <linearGradient id="giftPink" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF9EC6" />
              <stop offset="100%" stopColor="#DA4C8C" />
            </linearGradient>
            <linearGradient id="ribbonGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF3C0" />
              <stop offset="100%" stopColor="#FFC93C" />
            </linearGradient>
            <linearGradient id="ribbonWhite" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#D6E0F5" />
            </linearGradient>
            <linearGradient id="ribbonRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF7A87" />
              <stop offset="100%" stopColor="#D0263C" />
            </linearGradient>
            <radialGradient id="xmasAura" cx="50%" cy="42%" r="55%">
              <stop offset="0%" stopColor="#7FE3C0" stopOpacity="0.26" />
              <stop offset="52%" stopColor="#FFD166" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#FFD166" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft aura */}
          <ellipse cx="300" cy="300" rx="295" ry="280" fill="url(#xmasAura)" />

          {/* Trunk */}
          <rect x="283" y="540" width="34" height="66" rx="5" fill="#4a2c17" />
          <rect x="283" y="540" width="9" height="66" rx="4" fill="rgba(255,220,170,0.16)" />

          {/* Tree tiers: base + bushy boughs + snow caps */}
          {TIERS.map((tier, i) => {
            const xL = 300 - tier.halfW
            const xR = 300 + tier.halfW
            return (
              <g key={`tier-${i}`}>
                <path
                  d={`M300 ${tier.top} L ${xL} ${tier.bottom - 10} L ${xR} ${tier.bottom - 10} Z`}
                  fill="url(#tierGrad)"
                />
                <path
                  d={`M300 ${tier.top} L ${xR} ${tier.bottom - 10} L ${300 + tier.halfW * 0.32} ${tier.bottom - 10} Z`}
                  fill="rgba(150,235,190,0.13)"
                />
              </g>
            )
          })}
          {boughs.map((g, gi) => (
            <g key={`bough-${gi}`}>
              <ellipse
                cx={g.x}
                cy={g.y}
                rx={g.rx}
                ry={g.ry}
                transform={`rotate(${g.rot} ${g.x} ${g.y})`}
                fill={g.fill}
              />
              {g.snow && (
                <ellipse
                  cx={g.x}
                  cy={g.y - g.ry * 0.42}
                  rx={g.rx * 0.72}
                  ry={g.ry * 0.4}
                  transform={`rotate(${g.rot} ${g.x} ${g.y})`}
                  fill="#EEF5FF"
                  opacity="0.88"
                />
              )}
            </g>
          ))}

          {/* Garland strings + glowing fairy lights */}
          {TIERS.slice(0, 5).map((tier, i) => {
            const x1 = 300 - tier.halfW * 0.8
            const x2 = 300 + tier.halfW * 0.8
            const y0 = tier.bottom - 34
            return (
              <path
                key={`garland-${i}`}
                d={`M ${x1} ${y0} Q 300 ${y0 + 18 + tier.halfW * 0.07} ${x2} ${y0}`}
                fill="none"
                stroke="rgba(255,228,165,0.3)"
                strokeWidth="1.4"
              />
            )
          })}
          {lights.map((l, i) => (
            <g key={`light-${i}`} className="xmas-light" style={{ animationDelay: `${l.d}s` }}>
              <circle cx={l.x} cy={l.y} r={5} fill={l.c} opacity="0.22" />
              <circle cx={l.x} cy={l.y} r={2.2} fill={l.c} />
              <circle cx={l.x} cy={l.y} r={1} fill="#FFFFFF" opacity="0.85" />
            </g>
          ))}

          {/* Glossy ornament balls (clickable) */}
          {balls.map((b, i) => (
            <g
              key={`ball-${i}`}
              onClick={burst}
              style={{ cursor: 'pointer' }}
            >
              <line
                x1={b.x}
                y1={b.y - b.r - 11}
                x2={b.x}
                y2={b.y - b.r}
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="1"
              />
              <circle cx={b.x} cy={b.y} r={b.r + 5} fill={BALL_FILL[b.c]} opacity="0.18" />
              <circle cx={b.x} cy={b.y} r={b.r} fill={BALL_FILL[b.c]} />
              <circle
                cx={b.x - b.r * 0.35}
                cy={b.y - b.r * 0.38}
                r={b.r * 0.3}
                fill="#FFFFFF"
                opacity="0.8"
              />
            </g>
          ))}

          {/* Snow ground */}
          <path
            d="M0 598 Q120 578 260 590 Q420 604 520 584 Q560 576 600 586 L600 620 L0 620 Z"
            fill="url(#snowGrad)"
          />
          <path
            d="M0 611 Q160 598 320 606 Q470 614 600 600 L600 620 L0 620 Z"
            fill="#AFC5EE"
            opacity="0.55"
          />

          {/* Gifts (clickable) */}
          {gift('g1', 156, 544, 72, 58, 'url(#giftRed)', 'url(#ribbonGold)')}
          {gift('g2', 232, 566, 52, 42, 'url(#giftGold)', 'url(#ribbonRed)')}
          {gift('g3', 288, 576, 44, 32, 'url(#giftPink)', 'url(#ribbonWhite)')}
          {gift('g4', 336, 548, 68, 56, 'url(#giftBlue)', 'url(#ribbonGold)')}
          {gift('g5', 408, 566, 46, 40, 'url(#giftRed)', 'url(#ribbonWhite)')}

          {/* Snow sparkles */}
          {[60, 130, 205, 285, 360, 430, 505, 560].map((x, i) => (
            <circle
              key={`snow-spark-${i}`}
              cx={x}
              cy={599 - (i % 3) * 5}
              r={1.5 + (i % 2) * 0.6}
              fill="#FFFFFF"
              opacity={0.78}
            />
          ))}

          {/* Topper star (clickable) */}
          <g
            className="xmas-star"
            onClick={burstAndToast}
            style={{ cursor: 'pointer' }}
          >
            <circle cx="300" cy="52" r="68" fill="url(#starGlow)" />
            <g transform="translate(300 52)">
              <path
                d="M0,-34 L8.6,-10.9 L33,-10.5 L13.6,4.8 L20.7,28.8 L0,14.2 L-20.7,28.8 L-13.6,4.8 L-33,-10.5 L-8.6,-10.9 Z"
                fill="url(#starFill)"
                stroke="#FFF8D8"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M0,-34 L0,-8 L8.6,-10.9 Z"
                fill="rgba(255,255,255,0.5)"
              />
            </g>
            <line x1="300" y1="4" x2="300" y2="-14" stroke="rgba(255,242,190,0.75)" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="220" y1="52" x2="240" y2="52" stroke="rgba(255,242,190,0.55)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="360" y1="52" x2="380" y2="52" stroke="rgba(255,242,190,0.55)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="243" y1="20" x2="256" y2="28" stroke="rgba(255,242,190,0.45)" strokeWidth="1.3" strokeLinecap="round" />
            <line x1="357" y1="20" x2="344" y2="28" stroke="rgba(255,242,190,0.45)" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </svg>
      </motion.div>
    </div>
  )
}
