'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { isChristmasSeason } from '@/lib/season'

interface MusicControlProps {
  musicUrl: string
}

interface SynthController {
  play: () => void
  resume: () => void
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
  const beat = seasonal ? 0.22 : 0.42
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

  // "Jingle Bells" (铃儿响叮当) — cheerful music-box arrangement with sleigh bells
  const E4 = 329.63
  const F4 = 349.23
  const G4 = 392.0
  const C4 = 261.63
  const D4 = 293.66
  const jingle: readonly number[] = [
    E4, E4, E4, 0, E4, E4, E4, 0,
    E4, G4, C4, D4, E4, 0, 0, 0,
    F4, F4, F4, F4, F4, E4, E4, 0,
    E4, D4, D4, E4, D4, G4, 0, 0,
    E4, E4, E4, 0, E4, E4, E4, 0,
    E4, G4, C4, D4, E4, 0, 0, 0,
    F4, F4, F4, F4, F4, E4, E4, 0,
    E4, D4, D4, E4, D4, G4, G4, 0,
  ]
  const xmasBass: readonly number[] = [
    130.81, 130.81, 87.31, 98.0, 130.81, 130.81, 87.31, 98.0,
    130.81, 130.81, 87.31, 98.0, 130.81, 130.81, 98.0, 98.0,
  ]

  // sleigh bell (short bright noise tick)
  const bellBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.18), ctx.sampleRate)
  const bellData = bellBuf.getChannelData(0)
  for (let i = 0; i < bellData.length; i++) {
    bellData[i] = (Math.random() * 2 - 1) * (1 - i / bellData.length)
  }
  const playBell = (when: number, vol: number) => {
    const src = ctx.createBufferSource()
    src.buffer = bellBuf
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 5600
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, when)
    g.gain.exponentialRampToValueAtTime(vol, when + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.11)
    src.connect(hp)
    hp.connect(g)
    g.connect(master)
    src.start(when)
    src.stop(when + 0.15)
  }

  const tick = () => {
    if (!playing) return
    const now = ctx.currentTime + 0.05
    if (seasonal) {
      const idx = step % jingle.length
      const freq = jingle[idx]
      if (freq > 0) {
        playNote(freq, now, 0.95, 0.19)
        if (idx % 8 === 4) playNote(freq * 2, now, 0.7, 0.045)
      }
      if (idx % 4 === 0) {
        const bass = xmasBass[Math.floor(idx / 4) % xmasBass.length]
        playNote(bass, now, 1.7, 0.12)
        playNote(bass * 1.5, now, 1.3, 0.05)
      }
      if (idx % 2 === 0) playBell(now, idx % 4 === 0 ? 0.05 : 0.032)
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

  const startTicker = () => {
    if (!playing || timer !== null) return
    tick()
    timer = window.setInterval(tick, beat * 1000)
  }

  ctx.addEventListener('statechange', () => {
    if (ctx.state === 'running' && playing) startTicker()
  })

  return {
    play() {
      if (playing) return
      playing = true
      void ctx.resume()
      if (ctx.state === 'running') startTicker()
    },
    resume() {
      if (playing && ctx.state !== 'running') void ctx.resume()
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
  const [isPlaying, setIsPlaying] = useState(true)
  const isPlayingRef = useRef(true)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const synthRef = useRef<SynthController | null>(null)

  useEffect(() => {
    isPlayingRef.current = isPlaying
  }, [isPlaying])

  useEffect(() => {
    if (musicUrl) {
      const audio = new Audio(musicUrl)
      audio.loop = true
      audio.volume = 0.35
      audioRef.current = audio
      audio.play().catch(() => {
        // autoplay blocked by browser; resumed on first gesture
      })
    } else {
      synthRef.current = createSynth(isChristmasSeason())
      synthRef.current?.play()
    }

    // Browsers block audio autoplay before a user gesture: nudge on first touch/click
    const nudge = () => {
      if (!isPlayingRef.current) return
      if (audioRef.current) {
        if (audioRef.current.paused) audioRef.current.play().catch(() => {})
      } else {
        synthRef.current?.resume()
      }
    }
    window.addEventListener('pointerdown', nudge, { once: true })
    window.addEventListener('touchstart', nudge, { once: true })
    window.addEventListener('click', nudge, { once: true })

    return () => {
      window.removeEventListener('pointerdown', nudge)
      window.removeEventListener('touchstart', nudge)
      window.removeEventListener('click', nudge)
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

  const toggleMusic = useCallback(() => {
    const next = !isPlaying
    if (audioRef.current) {
      if (next) {
        audioRef.current.play().catch(() => {})
      } else {
        audioRef.current.pause()
      }
    } else {
      if (!synthRef.current) synthRef.current = createSynth(isChristmasSeason())
      if (next) synthRef.current?.play()
      else synthRef.current?.pause()
    }
    setIsPlaying(next)
  }, [isPlaying])

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        toggleMusic()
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
