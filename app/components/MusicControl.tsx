'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { isChristmasSeason } from '@/lib/season'

interface MusicControlProps {
  musicUrl: string
}

interface SynthController {
  play: () => void
  pause: () => void
  dispose: () => void
}

/** Gentle music-box style piano arpeggio synthesized with Web Audio (no external file needed) */
function createSynth(seasonal = false): SynthController | null {
  const AudioCtor: typeof AudioContext | undefined =
    typeof window !== 'undefined'
      ? window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined
  if (!AudioCtor) return null

  const ctx = new AudioCtor()
  const master = ctx.createGain()
  master.gain.value = 0.55
  master.connect(ctx.destination)

  // C - Am - F - G progression (Hz)
  const chords: readonly (readonly number[])[] = [
    [261.63, 329.63, 392.0, 523.25],
    [220.0, 261.63, 329.63, 440.0],
    [174.61, 220.0, 261.63, 349.23],
    [196.0, 246.94, 293.66, 392.0],
  ]
  const pattern = [0, 1, 2, 3, 2, 1, 0, 2] as const
  const beat = seasonal ? 0.34 : 0.42
  let step = 0
  let timer: number | null = null
  let playing = false

  const playNote = (freq: number, when: number, dur: number, vol: number) => {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    g.gain.setValueAtTime(0.0001, when)
    g.gain.exponentialRampToValueAtTime(vol, when + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur)
    osc.connect(g)
    g.connect(master)
    osc.start(when)
    osc.stop(when + dur + 0.05)

    // warm overtone
    const osc2 = ctx.createOscillator()
    const g2 = ctx.createGain()
    osc2.type = 'triangle'
    osc2.frequency.value = freq * 2
    g2.gain.setValueAtTime(0.0001, when)
    g2.gain.exponentialRampToValueAtTime(vol * 0.22, when + 0.02)
    g2.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.6)
    osc2.connect(g2)
    g2.connect(master)
    osc2.start(when)
    osc2.stop(when + dur + 0.05)
  }

  // Jingle Bells melody (music-box) for Christmas season
  const xmasMelody: readonly number[] = [
    329.63, 329.63, 329.63, 329.63, 329.63, 329.63, 329.63, 392.0, 261.63, 293.66, 329.63,
    349.23, 349.23, 349.23, 349.23, 349.23, 329.63, 329.63, 329.63, 329.63,
    329.63, 293.66, 293.66, 329.63, 293.66, 392.0,
  ]
  const xmasBass: readonly number[] = [130.81, 196.0, 174.61, 196.0]

  const tick = () => {
    if (!playing) return
    const now = ctx.currentTime + 0.05
    if (seasonal) {
      const freq = xmasMelody[step % xmasMelody.length]
      playNote(freq, now, 1.15, 0.16)
      if (step % 4 === 0) playNote(xmasBass[Math.floor(step / 8) % xmasBass.length], now, 2.0, 0.09)
      if (step % 8 === 5) playNote(freq * 2, now, 0.9, 0.05)
      step++
      return
    }
    const chord = chords[Math.floor(step / 8) % chords.length]
    const noteFreq = chord[pattern[step % pattern.length]]
    playNote(noteFreq, now, 1.5, 0.16)
    if (step % 8 === 0) playNote(chord[0] / 2, now, 3.4, 0.11)
    if (step % 16 === 6) playNote(chord[3] * 2, now, 1.1, 0.07)
    step++
  }

  return {
    play() {
      if (playing) return
      playing = true
      void ctx.resume()
      tick()
      timer = window.setInterval(tick, beat * 1000)
    },
    pause() {
      playing = false
      if (timer !== null) {
        clearInterval(timer)
        timer = null
      }
      void ctx.suspend()
    },
    dispose() {
      playing = false
      if (timer !== null) clearInterval(timer)
      void ctx.close()
    },
  }
}

export function MusicControl({ musicUrl }: MusicControlProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const synthRef = useRef<SynthController | null>(null)

  useEffect(() => {
    if (musicUrl) {
      const audio = new Audio(musicUrl)
      audio.loop = true
      audio.volume = 0.35
      audioRef.current = audio
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
      if (synthRef.current) {
        synthRef.current.dispose()
        synthRef.current = null
      }
    }
  }, [musicUrl])

  const startMusic = useCallback(() => {
    if (hasStarted) return
    if (audioRef.current) {
      audioRef.current.play().catch(() => {
        // music file unavailable
      })
    } else {
      if (!synthRef.current) synthRef.current = createSynth(isChristmasSeason())
      synthRef.current?.play()
    }
    setIsPlaying(true)
    setHasStarted(true)
  }, [hasStarted])

  const toggleMusic = useCallback(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play().catch(() => {
          // music file unavailable
        })
      }
    } else {
      if (!synthRef.current) synthRef.current = createSynth(isChristmasSeason())
      if (isPlaying) synthRef.current?.pause()
      else synthRef.current?.play()
    }
    setIsPlaying(p => !p)
  }, [isPlaying])

  useEffect(() => {
    const handleFirstInteraction = () => {
      if (!hasStarted) startMusic()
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
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        if (hasStarted) toggleMusic()
        else startMusic()
      }}
      className="glass-btn fixed top-4 right-4"
      style={{ zIndex: 200 }}
      aria-label={isPlaying ? '暂停音乐' : '播放音乐'}
    >
      <svg
        className={isPlaying ? 'icon-spin' : undefined}
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 18V6l10-2v12" />
        <circle cx="6.6" cy="18" r="2.4" />
        <circle cx="16.6" cy="16" r="2.4" />
      </svg>
    </button>
  )
}
