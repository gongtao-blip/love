'use client'

interface PhotoCarouselProps {
  photos: readonly string[]
}

export function PhotoCarousel({ photos }: PhotoCarouselProps) {
  const count = photos.length > 0 ? photos.length : 8
  const radius = 120

  if (photos.length === 0) {
    return (
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: '38%',
          zIndex: 5,
          perspective: '800px',
        }}
      >
        <div
          className="relative"
          style={{
            width: '240px',
            height: '240px',
            transformStyle: 'preserve-3d',
            animation: 'rotate-carousel 30s linear infinite',
          }}
        >
          {Array.from({ length: 8 }, (_, i) => {
            const angle = (i / 8) * 360
            return (
              <div
                key={i}
                className="absolute left-1/2 top-1/2 flex items-center justify-center rounded-xl"
                style={{
                  width: '60px',
                  height: '60px',
                  marginLeft: '-30px',
                  marginTop: '-30px',
                  transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                  background: 'rgba(20, 10, 40, 0.4)',
                  backdropFilter: 'blur(6px)',
                  border: '1px solid rgba(255, 183, 197, 0.3)',
                  opacity: 0.5,
                  animation: 'glow-pulse 3s ease-in-out infinite',
                  animationDelay: `${i * 0.4}s`,
                }}
              >
                <span className="text-2xl">{i % 2 === 0 ? '🌸' : '💕'}</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div
      className="absolute left-1/2 -translate-x-1/2"
      style={{
        bottom: '35%',
        zIndex: 5,
        perspective: '800px',
      }}
    >
      <div
        className="relative"
        style={{
          width: '240px',
          height: '240px',
          transformStyle: 'preserve-3d',
          animation: 'rotate-carousel 30s linear infinite',
        }}
      >
        {photos.map((photo, i) => {
          const angle = (i / count) * 360
          return (
            <div
              key={i}
              className="absolute left-1/2 top-1/2 overflow-hidden rounded-xl"
              style={{
                width: '120px',
                height: '120px',
                marginLeft: '-60px',
                marginTop: '-60px',
                transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                opacity: 0.75,
                boxShadow: '0 4px 20px rgba(255, 105, 180, 0.25), 0 0 8px rgba(255, 183, 197, 0.15)',
                border: '2px solid rgba(255, 255, 255, 0.35)',
              }}
            >
              <img
                src={photo}
                alt={`Photo ${i + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
