import { motion, AnimatePresence } from 'framer-motion'
import type { OwnerSide } from '../types/wishlist'

export function BarcodeStrip({
  code = 'WL247-09',
  className = '',
}: {
  code?: string
  className?: string
}) {
  // Deterministic crisp vector barcode bars
  const bars = [2, 1, 3, 1, 1, 2, 1, 4, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 1, 2]
  let cursor = 0

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <svg
        viewBox="0 0 68 18"
        className="h-3.5 w-14 fill-current opacity-80"
        aria-hidden="true"
      >
        {bars.map((width, idx) => {
          const x = cursor
          cursor += width + (idx % 3 === 0 ? 1.6 : 1)
          return <rect key={idx} x={x} y={0} width={width} height={18} />
        })}
      </svg>
      <span className="font-el-mono text-[9px] tracking-[0.18em] uppercase opacity-65">
        {code}
      </span>
    </div>
  )
}

export function SparkleDot({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`ella-sparkle-float ${className}`}
      aria-hidden="true"
    >
      <path d="M12 1.5C12.7 7.1 16.9 11.3 22.5 12C16.9 12.7 12.7 16.9 12 22.5C11.3 16.9 7.1 12.7 1.5 12C7.1 11.3 11.3 7.1 12 1.5Z" />
    </svg>
  )
}

export function UniverseAmbientLayer({ side }: { side: OwnerSide }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <AnimatePresence mode="wait">
        {side === 'ella' ? (
          <motion.div
            key="ella-ambient"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="ella-bg-aura absolute inset-0"
          >
            {/* Delicate editorial sparkles */}
            <SparkleDot className="absolute top-28 right-[8%] h-5 w-5 text-[#FF4D8D]/35" />
            <SparkleDot className="absolute top-64 left-[5%] h-3.5 w-3.5 text-[#FF85B3]/50 [animation-delay:1.2s]" />
            <SparkleDot className="absolute bottom-24 right-[14%] h-4 w-4 text-[#FF4D8D]/25 [animation-delay:2.1s]" />
          </motion.div>
        ) : (
          <motion.div
            key="el-ambient"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="el-bg-concrete absolute inset-0"
          >
            {/* Photocopy noise grain */}
            <div className="el-grain-overlay absolute inset-0" />
            {/* Corner technical crosshairs */}
            <div className="absolute top-20 left-4 hidden sm:flex items-center gap-1.5 text-[10px] text-[#E8E5DF]/20 font-el-mono tracking-widest">
              <span>+</span>
              <span>SYS.ARCHIVE // 24-7</span>
            </div>
            <div className="absolute bottom-6 right-5 hidden sm:flex items-center gap-2 text-[10px] text-[#F23A3A]/35 font-el-mono tracking-widest">
              <span>[RAW_FEED]</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
