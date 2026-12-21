'use client'

import { useState } from 'react'

interface PhotoCarouselProps {
  photos: readonly string[]
}

const PLACEHOLDER_ICONS = ['🌸', '💕'] as const

export function PhotoCarousel({ photos }: PhotoCarouselProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const count = photos.length > 0 ? photos.length : 8
  const radius = 185

  return (
    <>
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: '30%',
          zIndex: 5,
          perspective: '900px',
        }}
      >
        <div
          className="relative"
          style={{
            width: '320px',
            height: '320px',
            transformStyle: 'preserve-3d',
            animation: 'rotate-carousel 36s linear infinite',
            animationPlayState: hovered !== null ? 'paused' : 'running',
          }}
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
                    className="absolute left-1/2 top-1/2 flex flex-col items-center justify-center"
                    style={{
                      width: '92px',
                      height: '108px',
                      marginLeft: '-46px',
                      marginTop: '-54px',
                      padding: '6px 6px 18px',
                      borderRadius: '6px',
                      background: 'rgba(255, 255, 255, 0.9)',
                      boxShadow: isHovered
                        ? '0 14px 40px rgba(255,105,180,0.65), 0 0 28px rgba(255,183,197,0.55)'
                        : '0 6px 20px rgba(255,105,180,0.35), 0 0 14px rgba(255,183,197,0.3)',
                      transform: `rotateY(${angle}deg) translateZ(${radius + (isHovered ? 46 : 0)}px) rotate(${tilt}deg) scale(${isHovered ? 1.5 : 1})`,
                      opacity: isHovered ? 1 : 0.72,
                      transition: 'transform 0.35s ease, box-shadow 0.35s ease, opacity 0.35s ease',
                      cursor: 'pointer',
                      backfaceVisibility: 'hidden',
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
                    className="absolute left-1/2 top-1/2 cursor-pointer"
                    style={{
                      width: '92px',
                      height: '108px',
                      marginLeft: '-46px',
                      marginTop: '-54px',
                      padding: '6px 6px 18px',
                      borderRadius: '6px',
                      background: 'rgba(255, 255, 255, 0.92)',
                      boxShadow: isHovered
                        ? '0 14px 40px rgba(255,105,180,0.65), 0 0 28px rgba(255,183,197,0.55)'
                        : '0 6px 20px rgba(255,105,180,0.35), 0 0 14px rgba(255,183,197,0.3)',
                      transform: `rotateY(${angle}deg) translateZ(${radius + (isHovered ? 46 : 0)}px) rotate(${tilt}deg) scale(${isHovered ? 1.5 : 1})`,
                      opacity: isHovered ? 1 : 0.85,
                      border: 'none',
                      overflow: 'hidden',
                      transition: 'transform 0.35s ease, box-shadow 0.35s ease, opacity 0.35s ease',
                      backfaceVisibility: 'hidden',
                    }}
                  >
                    <img
                      src={photo}
                      alt={`Photo ${i + 1}`}
                      className="w-full h-full object-cover"
                      style={{ borderRadius: '2px' }}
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
