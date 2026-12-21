'use client'

interface NamesDisplayProps {
  partner1: string
  partner2: string
  message?: string
  quote?: string
}

export function NamesDisplay({ partner1, partner2, message, quote }: NamesDisplayProps) {
  return (
    <div className="text-center" style={{ zIndex: 30 }}>
      <div className="flex items-baseline justify-center gap-3">
        <span className="font-hand name-text">{partner1}</span>
        <span className="name-heart">❤️</span>
        <span className="font-hand name-text">{partner2}</span>
      </div>
      {message && <p className="font-hand sweet-message">{message}</p>}
      {quote && <p className="daily-quote">{quote}</p>}
    </div>
  )
}
