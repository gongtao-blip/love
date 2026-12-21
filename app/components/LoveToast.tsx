'use client'

import { useEffect, useState } from 'react'

interface Toast {
  id: number
  text: string
}

export function LoveToast() {
  const [toast, setToast] = useState<Toast | null>(null)

  useEffect(() => {
    let seq = 0
    let timer: number | null = null
    const handler = (e: Event) => {
      const text = (e as CustomEvent<{ text?: string }>).detail?.text
      if (!text) return
      seq += 1
      setToast({ id: seq, text })
      if (timer !== null) window.clearTimeout(timer)
      timer = window.setTimeout(() => setToast(null), 2800)
    }
    window.addEventListener('love-toast', handler)
    return () => {
      window.removeEventListener('love-toast', handler)
      if (timer !== null) window.clearTimeout(timer)
    }
  }, [])

  if (!toast) return null

  return (
    <div
      className="fixed left-0 right-0 flex justify-center pointer-events-none px-4"
      style={{ top: '22%', zIndex: 170 }}
    >
      <div key={toast.id} className={toast.text.length > 14 ? 'love-toast love-toast-long' : 'love-toast font-hand'}>
        {toast.text}
      </div>
    </div>
  )
}
