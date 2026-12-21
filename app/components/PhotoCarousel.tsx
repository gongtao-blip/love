'use client'

import { useState } from 'react'
import type { CSSProperties } from 'react'

interface PhotoCarouselProps {
  photos: readonly string[]
}

const PLACEHOLDER_ICONS = ['🌸', '💕'] as const

export function PhotoCarousel({ photos }: PhotoCarouselProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)

  const isPlaceholder = photos.length === 0
  const outerSrc: readonly (string | null)[] = isPlaceholder
    ? Array.from({ length: 14 }, () => null)
    : Array.from({ length: Math.max(12, Math.min(photos.length, 20)) }, (_, i) => photos[i % photos.length])
  const innerSrc: readonly (string | null)[] = isPlaceholder
    ? Array.from({ length: 10 }, () => null)
    : Array.from({ length: Math.max(9, Math.min(photos.length, 14)) }, (_, i) => photos[(i + 1) % photos.length])

  const isPaused = hovered !== null

  const cardBase: CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 'clamp(70px, 8vmin, 90px)',
    height: 'clamp(82px, 9.5vmin, 102px)',
    padding: '5px 5px 16px',
    borderRadius: '4px',
    background: '#FBF8F1',
    border: '1px solid rgba(255,255,255,0.85)',
    transition: 'transform 0.35s ease, box-shadow 0.35s ease, opacity 0.35s ease',
    backfaceVisibility: 'hidden',
    cursor: 'pointer',
    overflow: 'hidden',
    pointerEvents: 'auto',
  }

  const cardTransform = (angle: number, tilt: number, isHovered: boolean, ring: 'outer' | 'inner') => {
    const zoom = ring === 'outer' ? 1 : 0.78
    const z = isHovered
      ? ring === 'outer'
        ? 'calc(var(--ring, 210px) + 18px)'
        : 'calc(var(--ring, 210px) * 0.6 + 12px)'
      : ring === 'outer'
        ? 'var(--ring, 210px)'
        : 'calc(var(--ring, 210px) * 0.6)'
    const s = zoom * (isHovered ? 1.24 : 1)
    return `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${z}) rotate(${tilt}deg) scale(${s})`
  }

  const cardShadow = (isHovered: boolean) =>
    isHovered
      ? '0 10px 26px rgba(0,0,0,0.55), 0 0 16px rgba(232,201,138,0.34)'
      : '0 6px 16px rgba(0,0,0,0.45)'

  const renderCard = (src: string | null, i: number, total: number, ring: 'outer' | 'inner') => {
    const key = `${ring}-${i}`
    const angle = (i / total) * 360
    const isHovered = hovered === key
    const tilt = (i % 2 === 0 ? -1 : 1) * (ring === 'outer' ? 4 : 3)
    const style: CSSProperties = {
      ...cardBase,
      boxShadow: cardShadow(isHovered),
      transform: cardTransform(angle, tilt, isHovered, ring),
      opacity: isHovered ? 1 : ring === 'outer' ? 0.94 : 0.82,
    }
    if (src === null) {
      return (
        <div
          key={key}
          onMouseEnter={() => setHovered(key)}
          onMouseLeave={() => setHovered(null)}
          style={{
            ...style,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>{PLACEHOLDER_ICONS[i % 2]}</span>
          <span style={{ marginTop: 4, fontSize: 8, letterSpacing: '0.08em', color: '#c76b95' }}>
            我们的照片
          </span>
        </div>
      )
    }
    return (
      <button
        key={key}
        type="button"
        onMouseEnter={() => setHovered(key)}
        onMouseLeave={() => setHovered(null)}
        onClick={e => {
          e.stopPropagation()
          setSelected(src)
        }}
        style={style}
      >
        <img
          src={src}
          alt={`Photo ${i + 1}`}
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '2px', display: 'block' }}
          loading="lazy"
        />
      </button>
    )
  }

  return (
    <>
      <div
        className="absolute left-0 right-0"
        style={{
          top: 'var(--top-h, 104px)',
          bottom: 'calc(var(--tree-h, min(88vmin, 48vh)) + var(--bottom-h, 100px) + 6px)',
          zIndex: 5,
          perspective: '900px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          className="absolute pointer-events-none"
          style={{
            left: '50%',
            top: '50%',
            width: 'clamp(360px, 66vmin, 640px)',
            height: 'clamp(360px, 66vmin, 640px)',
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            background:
              'radial-gradient(closest-side, rgba(5,3,20,0.55) 0%, rgba(5,3,20,0.32) 55%, transparent 78%)',
          }}
        />
        <div style={{ position: 'relative', width: 0, height: 0, transformStyle: 'preserve-3d' }}>
          <div
            style={
              {
                position: 'absolute',
                left: 0,
                top: 0,
                width: 0,
                height: 0,
                transformStyle: 'preserve-3d',
                animation: 'rotate-carousel 30s linear infinite',
                animationPlayState: isPaused ? 'paused' : 'running',
                '--ring': 'clamp(150px, 24vmin, 236px)',
                willChange: 'transform',
              } as CSSProperties
            }
          >
            {outerSrc.map((src, i) => renderCard(src, i, outerSrc.length, 'outer'))}
          </div>
          <div
            style={
              {
                position: 'absolute',
                left: 0,
                top: 0,
                width: 0,
                height: 0,
                transformStyle: 'preserve-3d',
                animation: 'rotate-carousel 40s linear infinite reverse',
                animationPlayState: isPaused ? 'paused' : 'running',
                '--ring': 'clamp(150px, 24vmin, 236px)',
                willChange: 'transform',
              } as CSSProperties
            }
          >
            {innerSrc.map((src, i) => renderCard(src, i, innerSrc.length, 'inner'))}
          </div>
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 flex items-center justify-center"
          style={{ zIndex: 400, background: 'rgba(8, 4, 22, 0.78)', backdropFilter: 'blur(6px)' }}
          onClick={() => setSelected(null)}
        >
          <div
            style={{
              padding: '10px 10px 30px',
              background: '#fffdf8',
              borderRadius: '8px',
              boxShadow: '0 10px 50px rgba(255,105,180,0.4)',
              transform: 'rotate(-2deg)',
              maxWidth: '84vw',
            }}
          >
            <img
              src={selected}
              alt="照片"
              style={{ maxWidth: '76vw', maxHeight: '64vh', borderRadius: '3px', display: 'block' }}
            />
          </div>
        </div>
      )}
    </>
  )
}
