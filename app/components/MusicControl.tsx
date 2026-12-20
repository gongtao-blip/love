'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

interface MusicControlProps {
  musicUrl: string
}

export function MusicControl({ musicUrl }: MusicControlProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (musicUrl) {
      const audio = new Audio(musicUrl)
      audio.loop = true
      audio.volume = 0.3
      audioRef.current = audio
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [musicUrl])

  const startMusic = useCallback(() => {
    if (!hasStarted && audioRef.current) {
      audioRef.current.play().catch(() => {
        // Music file not available
      })
      setIsPlaying(true)
      setHasStarted(true)
    }
  }, [hasStarted])

  const toggleMusic = useCallback(() => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current.play().catch(() => {
        // Music file not available
      })
      setIsPlaying(true)
    }
  }, [isPlaying])

  useEffect(() => {
    const handleFirstInteraction = () => {
      if (!hasStarted) {
        startMusic()
      }
    }

    if (!hasStarted) {
      window.addEventListener('touchstart', handleFirstInteraction, { once: true })
      window.addEventListener('click', handleFirstInteraction, { once: true })
    }

    return () => {
      window.removeEventListener('touchstart', handleFirstInteraction)
      window.removeEventListener('click', handleFirstInteraction)
    }
  }, [hasStarted, startMusic])

  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        if (hasStarted) {
          toggleMusic()
        } else {
          startMusic()
        }
      }}
      className="fixed top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-sm"
      style={{
        zIndex: 200,
        background: 'rgba(255, 255, 255, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.4)',
        animation: isPlaying ? 'music-pulse 2s ease-in-out infinite' : 'none',
      }}
      aria-label={isPlaying ? '暂停音乐' : '播放音乐'}
    >
      <span
        className="text-xl"
        style={{
          animation: isPlaying ? 'spin 3s linear infinite' : 'none',
          display: 'inline-block',
        }}
      >
        🎵
      </span>
      <style jsx global>{`
        @keyframes music-pulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 105, 180, 0.4); }
          50% { transform: scale(1.05); box-shadow: 0 0 20px 5px rgba(255, 105, 180, 0.2); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </button>
  )
}
