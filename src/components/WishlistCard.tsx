import { motion } from 'framer-motion'
import { Check, ExternalLink } from 'lucide-react'
import type { OwnerSide, WishlistItem } from '../types/wishlist'
import { formatCurrency, UNIVERSES } from '../lib/universes'
import { BarcodeStrip } from './UniverseDecorations'

interface WishlistCardProps {
  item: WishlistItem
  side: OwnerSide
  index: number
  onSelect: (item: WishlistItem) => void
  onTogglePurchased: (item: WishlistItem) => void
}

export function WishlistCard({
  item,
  side,
  index,
  onSelect,
  onTogglePurchased,
}: WishlistCardProps) {
  const isElla = side === 'ella'
  const config = UNIVERSES[side]
  const priorityMeta = config.priorities[item.priority]
  const formattedPrice = formatCurrency(item.price)

  const priorityBadgeClass = isElla
    ? item.priority === 'high'
      ? 'bg-[#FF4D8D] text-white shadow-[0_4px_14px_rgba(255,77,141,0.45)]'
      : item.priority === 'medium'
        ? 'bg-white/92 text-[#C82864] border border-[#F8BBD0] backdrop-blur-md'
        : 'bg-white/88 text-[#6E3E51] border border-[#F8BBD0]/80 backdrop-blur-md'
    : item.priority === 'high'
      ? 'bg-[#F23A3A] text-[#0A0A0A] font-bold'
      : item.priority === 'medium'
        ? 'bg-[#0A0A0A]/90 text-[#E8E5DF] border border-[#F23A3A]/70'
        : 'bg-[#0A0A0A]/85 text-[#A5A19A] border border-[#343434]'

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{
        duration: 0.34,
        delay: Math.min(index * 0.04, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={() => onSelect(item)}
      className={`break-inside-avoid mb-3.5 sm:mb-5 overflow-hidden cursor-pointer group ${
        isElla ? 'ella-card' : 'el-card'
      }`}
    >
      {/* Image Container (adapts naturally to vertical & square ratios) */}
      <div className="relative overflow-hidden bg-black/5">
        <img
          src={item.image_url}
          alt={item.title}
          loading="lazy"
          className={`w-full h-auto block object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
            item.is_purchased ? 'opacity-65 saturate-50' : ''
          }`}
        />

        {/* Subtle bottom vignette on underground images for crisp legibility */}
        {!isElla && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#141414]/85 to-transparent" />
        )}

        {/* Priority Badge */}
        <span
          className={`absolute top-2.5 left-2.5 z-10 inline-flex items-center px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold tracking-tight ${
            isElla
              ? 'rounded-full'
              : 'font-el-mono uppercase tracking-[0.08em]'
          } ${priorityBadgeClass}`}
        >
          {priorityMeta.shortLabel}
        </span>

        {/* Quick Purchased Toggle Button (top-right) */}
        <button
          type="button"
          title={
            item.is_purchased
              ? config.unpurchasedActionLabel
              : config.purchasedActionLabel
          }
          onClick={(e) => {
            e.stopPropagation()
            onTogglePurchased(item)
          }}
          className={`absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center cursor-pointer transition-all active:scale-90 ${
            isElla ? 'rounded-full' : ''
          } ${
            item.is_purchased
              ? isElla
                ? 'bg-[#FF4D8D] text-white shadow-md'
                : 'bg-[#F23A3A] text-[#0A0A0A]'
              : isElla
                ? 'bg-white/85 text-[#8C5A6E] border border-[#F8BBD0] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#FF4D8D] hover:text-white hover:border-[#FF4D8D]'
                : 'bg-[#0A0A0A]/80 text-[#E8E5DF] border border-[#383838] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#F23A3A] hover:text-[#0A0A0A] hover:border-[#F23A3A]'
          }`}
        >
          <Check className="h-4 w-4" strokeWidth={2.6} />
        </button>

        {/* Purchased Stamp Overlay */}
        {item.is_purchased && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-3">
            <span
              className={`-rotate-6 px-3 py-1.5 text-[11px] sm:text-xs font-extrabold tracking-wider uppercase shadow-lg ${
                isElla
                  ? 'rounded-full bg-white/95 text-[#FF4D8D] border-2 border-[#FF4D8D]'
                  : 'bg-[#0A0A0A]/92 text-[#F23A3A] border-2 border-[#F23A3A] font-el-mono tracking-[0.18em]'
              }`}
            >
              {config.purchasedStamp}
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3 sm:p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3
            className={`leading-snug transition-colors ${
              item.is_purchased ? 'line-through opacity-65' : ''
            } ${
              isElla
                ? 'font-ella-sans text-[13.5px] sm:text-[15px] font-bold text-[#3D1A28] group-hover:text-[#FF4D8D]'
                : 'el-glitch-target font-el-heading text-[13px] sm:text-[14.5px] font-extrabold uppercase tracking-wide text-[#E8E5DF] group-hover:text-[#F23A3A]'
            }`}
          >
            {item.title}
          </h3>
        </div>

        {/* Notes Preview */}
        {item.notes && (
          <p
            className={`line-clamp-2 text-[11.5px] sm:text-xs leading-relaxed ${
              isElla
                ? 'font-ella-sans text-[#7D4F61]'
                : 'font-el-mono text-[#969189]'
            }`}
          >
            {item.notes}
          </p>
        )}

        {/* Footer: Price + External Link / Barcode */}
        <div
          className={`pt-2 flex items-center justify-between gap-2 ${
            isElla
              ? 'border-t border-[#FCE1EC]'
              : 'border-t border-[#222222]'
          }`}
        >
          {formattedPrice ? (
            <span
              className={
                isElla
                  ? 'font-ella-sans text-xs sm:text-sm font-extrabold text-[#FF4D8D]'
                  : 'font-el-mono text-xs sm:text-sm font-bold text-[#E8E5DF] bg-[#1E1E1E] px-2 py-0.5 border border-[#2D2D2D]'
              }
            >
              {formattedPrice}
            </span>
          ) : (
            <span
              className={`text-[10px] ${
                isElla
                  ? 'text-[#B88B9D] font-ella-sans'
                  : 'text-[#66635D] font-el-mono uppercase'
              }`}
            >
              {isElla ? 'Sin precio aprox.' : 'PRICE // TBD'}
            </span>
          )}

          {item.buy_url ? (
            <a
              href={item.buy_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title="Abrir link de compra"
              className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] sm:text-[11px] font-semibold transition-colors ${
                isElla
                  ? 'rounded-full bg-[#FFF0F5] text-[#FF4D8D] hover:bg-[#FF4D8D] hover:text-white'
                  : 'border border-[#2E2E2E] bg-[#0E0E0E] text-[#E8E5DF] font-el-mono uppercase hover:border-[#F23A3A] hover:text-[#F23A3A]'
              }`}
            >
              <span>{isElla ? 'Ver' : 'LINK'}</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          ) : !isElla ? (
            <BarcodeStrip
              code={`#${String(index + 1).padStart(2, '0')}`}
              className="text-[#E8E5DF]/40 hidden sm:inline-flex"
            />
          ) : null}
        </div>
      </div>
    </motion.article>
  )
}
