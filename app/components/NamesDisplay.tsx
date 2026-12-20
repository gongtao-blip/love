'use client'

import { motion } from 'framer-motion'

interface NamesDisplayProps {
  partner1: string
  partner2: string
}

export function NamesDisplay({ partner1, partner2 }: NamesDisplayProps) {
  return (
    <div className="text-center" style={{ zIndex: 30 }}>
      <div className="flex items-center justify-center gap-3">
        <span
          className="text-xl font-light tracking-wider text-white"
          style={{ textShadow: '0 0 12px rgba(255,105,180,0.6), 0 0 24px rgba(255,20,147,0.3), 0 2px 8px rgba(0,0,0,0.5)' }}
        >
          {partner1}
        </span>
        <motion.span
          className="text-2xl"
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ filter: 'drop-shadow(0 0 8px rgba(255,20,147,0.8)) drop-shadow(0 0 16px rgba(255,105,180,0.5))' }}
        >
          ❤️
        </motion.span>
        <span
          className="text-xl font-light tracking-wider text-white"
          style={{ textShadow: '0 0 12px rgba(255,105,180,0.6), 0 0 24px rgba(255,20,147,0.3), 0 2px 8px rgba(0,0,0,0.5)' }}
        >
          {partner2}
        </span>
      </div>
    </div>
  )
}
