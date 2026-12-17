import { motion } from 'framer-motion'
import { Flame, Plus, Sparkles, Wifi, HardDrive } from 'lucide-react'
import type { OwnerSide } from '../types/wishlist'
import type { PersistenceMode } from '../lib/wishlistService'
import { UNIVERSES } from '../lib/universes'

interface UniverseHeaderProps {
  side: OwnerSide
  onChangeSide: (next: OwnerSide) => void
  onOpenAdd: () => void
  ellaCount: number
  elCount: number
  persistenceMode: PersistenceMode
}

export function UniverseHeader({
  side,
  onChangeSide,
  onOpenAdd,
  ellaCount,
  elCount,
  persistenceMode,
}: UniverseHeaderProps) {
  const isElla = side === 'ella'
  const config = UNIVERSES[side]

  return (
    <header
      className={`sticky top-0 z-30 transition-colors duration-400 ${
        isElla ? 'ella-glass' : 'el-header-bar'
      }`}
    >
      <div className="mx-auto max-w-6xl px-3.5 sm:px-6 py-3 sm:py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center transition-all duration-300 ${
                isElla
                  ? 'rounded-2xl bg-[#FF4D8D] text-white shadow-[0_6px_18px_rgba(255,77,141,0.35)]'
                  : 'el-chamfer-sm bg-[#F23A3A] text-[#0A0A0A]'
              }`}
            >
              {isElla ? (
                <Sparkles className="h-4 w-4" strokeWidth={2.2} />
              ) : (
                <Flame className="h-4.5 w-4.5" strokeWidth={2.4} />
              )}
            </div>
            <div className="leading-none">
              <div className="flex items-center gap-2">
                <span
                  className={
                    isElla
                      ? 'font-ella-display text-lg sm:text-xl font-bold tracking-tight text-[#3D1A28]'
                      : 'font-el-display text-xl sm:text-2xl tracking-wider text-[#E8E5DF] uppercase'
                  }
                >
                  WISHLIST 24/7
                </span>
                <span
                  title={
                    persistenceMode === 'supabase'
                      ? 'Conectado en tiempo real con Supabase'
                      : 'Modo local (IndexedDB) — configura .env para sincronizar en la nube'
                  }
                  className={`hidden sm:inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 ${
                    isElla
                      ? 'rounded-full bg-white/80 border border-[#F8BBD0] text-[#8C5A6E]'
                      : 'border border-[#2A2A2A] bg-[#141414] text-[#8E8A82] font-el-mono uppercase'
                  }`}
                >
                  {persistenceMode === 'supabase' ? (
                    <>
                      <Wifi className="h-2.5 w-2.5 text-emerald-500" />
                      <span>LIVE</span>
                    </>
                  ) : (
                    <>
                      <HardDrive className="h-2.5 w-2.5 opacity-70" />
                      <span>LOCAL</span>
                    </>
                  )}
                </span>
              </div>
              <p
                className={`mt-0.5 text-[10px] sm:text-[11px] ${
                  isElla
                    ? 'font-ella-sans text-[#8C5A6E]'
                    : 'font-el-mono uppercase tracking-[0.14em] text-[#8E8A82]'
                }`}
              >
                {isElla ? 'Nuestros antojos · Soft Edition' : 'DUAL ARCHIVE // 02-WORLDS'}
              </p>
            </div>
          </div>

          {/* Primary Desktop Add Button */}
          <div className="flex items-center gap-2 sm:order-3">
            <button
              type="button"
              onClick={onOpenAdd}
              className={`hidden md:inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all active:scale-95 ${
                isElla
                  ? 'rounded-full bg-[#FF4D8D] text-white shadow-[0_8px_22px_rgba(255,77,141,0.34)] hover:bg-[#EB3B7B]'
                  : 'el-chamfer-sm bg-[#F23A3A] text-[#0A0A0A] font-el-mono font-bold tracking-wider uppercase hover:bg-[#ff4f4f] el-glitch-hover'
              }`}
            >
              <Plus className="h-4 w-4" strokeWidth={2.6} />
              <span>{config.addLabel}</span>
            </button>
          </div>

          {/* SPLIT-SCREEN DUAL UNIVERSE SWITCHER */}
          <div
            role="tablist"
            aria-label="Cambiar universo visual"
            className={`w-full sm:w-auto sm:order-2 grid grid-cols-2 p-1 relative overflow-hidden transition-all duration-300 ${
              isElla
                ? 'rounded-full bg-white/95 border border-[#F8BBD0] shadow-[0_8px_24px_-8px_rgba(255,77,141,0.28)]'
                : 'bg-[#111111] border border-[#2D2D2D] shadow-[0_8px_24px_rgba(0,0,0,0.6)]'
            }`}
          >
            {/* ELLA BUTTON */}
            <button
              type="button"
              role="tab"
              aria-selected={side === 'ella'}
              onClick={() => onChangeSide('ella')}
              className={`relative z-10 flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                side === 'ella'
                  ? 'text-white'
                  : 'text-[#F8BBD0]/85 hover:text-[#FF85B3]'
              }`}
            >
              {side === 'ella' && (
                <motion.span
                  layoutId="universe-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#FF4D8D] to-[#FF75A8] shadow-[0_6px_16px_rgba(255,77,141,0.42)]"
                />
              )}
              <Sparkles className="h-3.5 w-3.5" />
              <span className="font-ella-sans tracking-tight">Ella</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  side === 'ella'
                    ? 'bg-white/25 text-white'
                    : 'bg-[#FF4D8D]/20 text-[#FF85B3]'
                }`}
              >
                {ellaCount}
              </span>
            </button>

            {/* ÉL BUTTON */}
            <button
              type="button"
              role="tab"
              aria-selected={side === 'el'}
              onClick={() => onChangeSide('el')}
              className={`relative z-10 flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                side === 'el'
                  ? 'text-[#0A0A0A]'
                  : 'text-[#3D1A28]/75 hover:text-[#0A0A0A]'
              }`}
            >
              {side === 'el' && (
                <motion.span
                  layoutId="universe-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 bg-[#F23A3A] shadow-[0_0_20px_rgba(242,58,58,0.45)]"
                />
              )}
              <Flame className="h-3.5 w-3.5" />
              <span className="font-el-mono uppercase tracking-wider">Él</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 font-el-mono font-bold ${
                  side === 'el'
                    ? 'bg-[#0A0A0A]/25 text-[#0A0A0A]'
                    : 'bg-[#0A0A0A] text-[#F23A3A] rounded-full'
                }`}
              >
                {elCount}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
