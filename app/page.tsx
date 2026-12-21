'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CONFIG } from '@/lib/config'
import { getDemoPhotos } from '@/lib/supabase'
import { getDailyQuoteIndex, getQuoteAt, TOTAL_QUOTES } from '@/lib/quotes'
import { StarryBackground } from './components/StarryBackground'
import { CherryBlossomTree } from './components/CherryBlossomTree'
import { PhotoCarousel } from './components/PhotoCarousel'
import { RealtimeTimer } from './components/RealtimeTimer'
import { NamesDisplay } from './components/NamesDisplay'
import { SakuraPetals } from './components/SakuraPetals'
import { HeartParticles } from './components/HeartParticles'
import { MusicControl } from './components/MusicControl'
import { AnniversaryCards } from './components/AnniversaryCards'
import { PhotoUpload } from './components/PhotoUpload'
import { LoveLetter } from './components/LoveLetter'
import { Milestone } from './components/Milestone'
import { Fireworks } from './components/Fireworks'
import { PetalBurst } from './components/PetalBurst'
import { ChristmasTree } from './components/ChristmasTree'
import { Snowfall } from './components/Snowfall'
import { LoveToast } from './components/LoveToast'
import { isChristmasSeason } from '@/lib/season'

const XMAS_PALETTE = ['#F2D9A6', '#FFFFFF', '#E7A3B4', '#E8C98A', '#C9E4DC'] as const

export default function Home() {
  const [photos, setPhotos] = useState<readonly string[]>([...getDemoPhotos()])
  const [loaded, setLoaded] = useState(false)
  const [quote, setQuote] = useState('')
  const [xmas] = useState(() => isChristmasSeason())
  const namesRef = useRef<HTMLDivElement | null>(null)
  const quoteIdxRef = useRef(0)

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 100)
    let start = (getDailyQuoteIndex() + Math.floor(Math.random() * TOTAL_QUOTES)) % TOTAL_QUOTES
    try {
      const raw = window.localStorage.getItem('lt_quote_idx')
      if (raw !== null) {
        const saved = Number(raw)
        if (Number.isFinite(saved)) {
          start = ((Math.trunc(saved) % TOTAL_QUOTES) + TOTAL_QUOTES) % TOTAL_QUOTES
        }
      } else {
        window.localStorage.setItem('lt_quote_idx', String(start))
      }
    } catch {
      // storage unavailable: random start each load
    }
    quoteIdxRef.current = start
    setQuote(getQuoteAt(start))
    return () => clearTimeout(timer)
  }, [])

  // Dynamically reserve exactly enough bottom space for the caption block,
  // so the tree bottom never overlaps the names on any device/browser.
  useEffect(() => {
    if (!loaded) return
    const el = namesRef.current
    if (!el) return
    const update = () => {
      const top = el.getBoundingClientRect().top
      const space = Math.max(120, Math.ceil(window.innerHeight - top + 28))
      document.documentElement.style.setProperty('--bottom-h', `${space}px`)
    }
    update()
    const timers = [300, 700, 1100].map(d => window.setTimeout(update, d))
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)
    return () => {
      timers.forEach(t => window.clearTimeout(t))
      ro.disconnect()
      window.removeEventListener('resize', update)
      document.documentElement.style.removeProperty('--bottom-h')
    }
  }, [loaded])

  const handlePhotosAdded = useCallback((newPhotos: string[]) => {
    setPhotos(prev => [...prev, ...newPhotos])
  }, [])

  const handleNextQuote = useCallback(() => {
    const next = (quoteIdxRef.current + 1) % TOTAL_QUOTES
    quoteIdxRef.current = next
    try {
      window.localStorage.setItem('lt_quote_idx', String(next))
    } catch {
      // storage unavailable: in-memory sequence continues
    }
    setQuote(getQuoteAt(next))
  }, [])

  return (
    <div className="app-screen">
      {/* Starry night background */}
      <StarryBackground />
      <div className="vignette" />

      {/* Soft moonlight glow on tree area */}
      <div className="absolute inset-0" style={{ zIndex: 1 }}>
        <div
          className="absolute w-[50vmin] h-[50vmin] rounded-full"
          style={{
            left: '50%',
            top: '45%',
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(circle, rgba(200,180,255,0.08) 0%, transparent 70%)',
            filter: 'blur(50px)',
          }}
        />
      </div>

      {/* Photo Carousel - behind tree */}

      {/* Photo Carousel - behind tree */}
      <AnimatePresence>
        {loaded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.5, duration: 1 }}
          >
            <PhotoCarousel photos={photos} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cherry Blossom Tree */}
      <AnimatePresence>
        {loaded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.8, ease: 'easeOut' }}
          >
            {xmas ? <ChristmasTree /> : <CherryBlossomTree />}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom scrim for text readability */}
      <div className="bottom-scrim" />

      {/* Names Display - below tree */}
      <AnimatePresence>
        {loaded && (
          <motion.div
            ref={namesRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="absolute left-1/2 -translate-x-1/2"
            style={{ bottom: 'calc(1.2% + env(safe-area-inset-bottom, 0px))', zIndex: 30 }}
          >
            <NamesDisplay partner1={CONFIG.partner1} partner2={CONFIG.partner2} message={CONFIG.sweetMessage} quote={quote} onQuoteClick={handleNextQuote} festive={xmas ? 'MERRY CHRISTMAS' : undefined} />
            <Milestone anniversaries={CONFIG.anniversaries} startDate={CONFIG.startDate} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Timer - top area */}
      <AnimatePresence>
        {loaded && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.6 }}
            className="absolute top-5 left-0 right-0 px-4"
            style={{ zIndex: 30 }}
          >
            <RealtimeTimer startDate={CONFIG.startDate} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sakura Petals */}
      <AnimatePresence>
        {loaded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
          >
            {xmas ? <Snowfall /> : <SakuraPetals />}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Heart Particles */}
      {loaded && <HeartParticles />}
      {loaded && <PetalBurst palette={xmas ? XMAS_PALETTE : undefined} />}

      {/* Music Control */}
      <MusicControl musicUrl={CONFIG.musicUrl} />

      {/* Anniversary Cards */}
      <AnniversaryCards anniversaries={CONFIG.anniversaries} startDate={CONFIG.startDate} />

      {/* Photo Upload Button */}
      <PhotoUpload onPhotosAdded={handlePhotosAdded} />

      {/* Love Letter */}
      <LoveLetter lines={CONFIG.loveLetter} signature={CONFIG.loveLetterSignature} />

      {/* Fireworks */}
      <Fireworks />

      {/* Gift / star blessing toast */}
      <LoveToast />
    </div>
  )
}
