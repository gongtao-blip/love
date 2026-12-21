'use client'

interface NamesDisplayProps {
  partner1: string
  partner2: string
  message?: string
  quote?: string
  onQuoteClick?: () => void
  festive?: string
}

export function NamesDisplay({ partner1, partner2, message, quote, onQuoteClick, festive }: NamesDisplayProps) {
  return (
    <div className="text-center" style={{ zIndex: 30 }}>
      {festive && <p className="festive-line">{festive}</p>}
      <div className="caption-ornament">
        <i />
        <b />
        <i />
      </div>
      <div className="flex items-center justify-center gap-3">
        <span className="font-hand name-text">{partner1}</span>
        <span className="name-heart">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <defs>
              <linearGradient id="nameHeartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFE3EA" />
                <stop offset="55%" stopColor="#E7A3B4" />
                <stop offset="100%" stopColor="#C97A8E" />
              </linearGradient>
            </defs>
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill="url(#nameHeartGrad)"
            />
          </svg>
        </span>
        <span className="font-hand name-text">{partner2}</span>
      </div>
      {message && <p className="font-hand sweet-message">{message}</p>}
      {quote &&
        (onQuoteClick ? (
          <button
            key={quote}
            type="button"
            className="daily-quote daily-quote-btn"
            onClick={e => {
              e.stopPropagation()
              onQuoteClick()
            }}
            title="点一下换一句情话"
          >
            {quote}
          </button>
        ) : (
          <p className="daily-quote">{quote}</p>
        ))}
    </div>
  )
}
