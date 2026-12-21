'use client'

import { useState } from 'react'
import type { CSSProperties } from 'react'

interface PhotoCarouselProps {
  photos: readonly string[]
}

const PLACEHOLDER_ICONS = ['🌸', '💕'] as const

export function PhotoCarousel({ photos }: PhotoCarouselProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const count = photos.length > 0 ? photos.length : 8

  const cardBase: CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 'clamp(84px, 9.5vmin, 112px)',
    height: 'clamp(96px, 11.5vmin, 124px)',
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

  const cardTransform = (angle: number, tilt: number, isHovered: boolean) =>
    `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${isHovered ? 'calc(var(--ring, 200px) + 22px)' : 'var(--ring, 200px)'}) rotate(${tilt}deg) scale(${isHovered ? 1.22 : 1})`

  const cardShadow = (isHovered: boolean) =>
    isHovered
      ? '0 16px 40px rgba(0,0,0,0.6), 0 0 26px rgba(232,201,138,0.4)'
      : '0 10px 24px rgba(0,0,0,0.5), 0 0 14px rgba(232,201,138,0.22)'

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
        {/* Soft dark halo behind the ring so photos pop against sky & blossoms */}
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

        <div
          style={
            {
              position: 'relative',
              width: 0,
              height: 0,
              transformStyle: 'preserve-3d',
              animation: 'rotate-carousel 36s linear infinite',
              animationPlayState: hovered !== null ? 'paused' : 'running',
              '--ring': 'clamp(150px, 20vmin, 230px)',
              willChange: 'transform',
            } as CSSProperties
          }
        >
          {photos.length === 0
            ? Array.from({ length: 8 }, (_, i) => {
                const angle = (i / 8) * 360
                const isHovered = hovered === i
                const tilt = i % 2 === 0 ? -5 : 5
                return (
                  <div
                    key={i}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      ...cardBase,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: cardShadow(isHovered),
                      transform: cardTransform(angle, tilt, isHovered),
                      opacity: isHovered ? 1 : 0.92,
                    }}
                  >
                    <span className="text-2xl">{PLACEHOLDER_ICONS[i % 2]}</span>
                    <span
                      style={{
                        marginTop: '6px',
                        fontSize: '9px',
                        letterSpacing: '0.08em',
                        color: '#c76b95',
                      }}
                    >
                      我们的照片
                    </span>
                  </div>
                )
              })
            : photos.map((photo, i) => {
                const angle = (i / count) * 360
                const isHovered = hovered === i
                const tilt = i % 2 === 0 ? -4 : 4
                return (
                  <button
                    key={i}
                    type="button"
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelected(photo)
                    }}
                    style={{
                      ...cardBase,
                      boxShadow: cardShadow(isHovered),
                      transform: cardTransform(angle, tilt, isHovered),
                      opacity: isHovered ? 1 : 0.96,
                    }}
                  >
                    <img
                      src={photo}
                      alt={`Photo ${i + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: '2px',
                        display: 'block',
                        filter: 'brightness(1.07) contrast(1.06)',
                      }}
                      loading="lazy"
                    />
                  </button>
                )
              })}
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
