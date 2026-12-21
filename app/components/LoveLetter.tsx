'use client'

import { useState, useEffect } from 'react'

interface LoveLetterProps {
  lines: readonly string[]
  signature: string
}

export function LoveLetter({ lines, signature }: LoveLetterProps) {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')

  const fullText = [...lines, '', signature].join('\n')

  useEffect(() => {
    if (!open) {
      setTyped('')
      return
    }
    let i = 0
    setTyped('')
    const timer = setInterval(() => {
      i += 1
      setTyped(fullText.slice(0, i))
      if (i >= fullText.length) clearInterval(timer)
    }, 45)
    return () => clearInterval(timer)
  }, [open, fullText])

  return (
    <>
      <button
        type="button"
        onClick={e => {
          e.stopPropagation()
          setOpen(o => !o)
        }}
        className="fixed top-20 right-4 w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-sm"
        style={{
          zIndex: 200,
          background: 'rgba(255, 255, 255, 0.16)',
          border: '1px solid rgba(255, 183, 197, 0.55)',
          boxShadow: open ? '0 0 18px rgba(255,105,180,0.55)' : 'none',
        }}
        aria-label="打开情书"
      >
        <span className="text-xl" style={{ display: 'inline-block', animation: 'music-pulse 2.5s ease-in-out infinite' }}>
          💌
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 flex items-center justify-center p-5"
          style={{ zIndex: 350, background: 'rgba(8, 4, 22, 0.72)', backdropFilter: 'blur(8px)' }}
          onClick={() => setOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: 'min(360px, 88vw)',
              maxHeight: '76vh',
              overflowY: 'auto',
              background: 'linear-gradient(180deg, #fffaf2 0%, #fff3e6 100%)',
              borderRadius: '14px',
              padding: '28px 24px 20px',
              boxShadow: '0 18px 60px rgba(255,105,180,0.35), 0 0 0 6px rgba(255,255,255,0.14)',
              border: '1px solid rgba(255,183,197,0.6)',
              position: 'relative',
            }}
          >
            <span style={{ position: 'absolute', top: 10, right: 14, fontSize: '18px' }}>🌹</span>
            <pre
              className="font-hand"
              style={{
                whiteSpace: 'pre-wrap',
                margin: 0,
                fontSize: '1.14rem',
                lineHeight: 1.9,
                color: '#8a3d5c',
                letterSpacing: '0.04em',
              }}
            >
              {typed}
              {typed.length < fullText.length && <span style={{ opacity: 0.7 }}>▍</span>}
            </pre>
            <div style={{ marginTop: 18, textAlign: 'right' }}>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  padding: '7px 18px',
                  borderRadius: '999px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #FF8BB0, #FF4D8D)',
                  color: '#fff',
                  fontSize: '0.82rem',
                  letterSpacing: '0.1em',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(255,77,141,0.4)',
                }}
              >
                收好情书
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
