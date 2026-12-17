import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Pencil,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react'
import type { OwnerSide, WishlistItem } from '../types/wishlist'
import {
  extractDomain,
  formatCurrency,
  formatShortDate,
  UNIVERSES,
} from '../lib/universes'
import { BarcodeStrip } from './UniverseDecorations'

interface ItemDetailModalProps {
  item: WishlistItem | null
  side: OwnerSide
  onClose: () => void
  onEdit: (item: WishlistItem) => void
  onDelete: (item: WishlistItem) => Promise<void>
  onTogglePurchased: (item: WishlistItem) => Promise<void>
}

export function ItemDetailModal({
  item,
  side,
  onClose,
  onEdit,
  onDelete,
  onTogglePurchased,
}: ItemDetailModalProps) {
  const isElla = side === 'ella'
  const config = UNIVERSES[side]
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setConfirmDelete(false)
    setBusy(false)
  }, [item?.id])

  useEffect(() => {
    if (!item) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [item, busy, onClose])

  async function handleToggle() {
    if (!item || busy) return
    setBusy(true)
    try {
      await onTogglePurchased(item)
    } finally {
      setBusy(false)
    }
  }

  async function handleConfirmDelete() {
    if (!item || busy) return
    setBusy(true)
    try {
      await onDelete(item)
      onClose()
    } finally {
      setBusy(false)
    }
  }

  const formattedPrice = item ? formatCurrency(item.price) : null
  const domain = item ? extractDomain(item.buy_url) : null

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !busy && onClose()}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Detail Container */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className={`relative z-10 w-full sm:max-w-3xl max-h-[92dvh] overflow-y-auto grid grid-cols-1 md:grid-cols-12 ${
              isElla
                ? 'rounded-t-[30px] sm:rounded-[30px] bg-[#FFF9FC] border border-[#F8BBD0] shadow-[0_28px_70px_rgba(61,26,40,0.32)]'
                : 'bg-[#121212] border-t-2 sm:border border-[#2C2C2C] border-t-[#F23A3A] shadow-[0_28px_80px_rgba(0,0,0,0.9)]'
            }`}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle"
              className={`absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center cursor-pointer transition ${
                isElla
                  ? 'rounded-full bg-white/92 border border-[#F8BBD0] text-[#3D1A28] hover:bg-[#FF4D8D] hover:text-white shadow-sm'
                  : 'bg-[#0A0A0A]/90 border border-[#343434] text-[#E8E5DF] hover:border-[#F23A3A] hover:text-[#F23A3A]'
              }`}
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Column: Full Photo */}
            <div
              className={`relative md:col-span-6 flex items-center justify-center overflow-hidden ${
                isElla ? 'bg-[#FFEAF2]/70' : 'bg-[#080808]'
              }`}
            >
              <img
                src={item.image_url}
                alt={item.title}
                className={`w-full max-h-[50dvh] md:max-h-[78dvh] object-contain ${
                  item.is_purchased ? 'opacity-75 saturate-50' : ''
                }`}
              />
              {item.is_purchased && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
                  <span
                    className={`-rotate-6 px-4 py-2 text-xs sm:text-sm font-extrabold tracking-widest uppercase shadow-xl ${
                      isElla
                        ? 'rounded-full bg-white/95 text-[#FF4D8D] border-2 border-[#FF4D8D]'
                        : 'bg-[#0A0A0A]/92 text-[#F23A3A] border-2 border-[#F23A3A] font-el-mono'
                    }`}
                  >
                    {config.purchasedStamp}
                  </span>
                </div>
              )}
            </div>

            {/* Right Column: Info & Actions */}
            <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                {/* Priority & Date */}
                <div className="flex flex-wrap items-center gap-2 pr-8">
                  <span
                    className={`inline-flex items-center px-3 py-1 text-xs font-bold ${
                      isElla
                        ? `rounded-full ${
                            item.priority === 'high'
                              ? 'bg-[#FF4D8D] text-white'
                              : 'bg-[#FFE4EE] text-[#C82864] border border-[#F8BBD0]'
                          }`
                        : `font-el-mono uppercase tracking-wider ${
                            item.priority === 'high'
                              ? 'bg-[#F23A3A] text-[#0A0A0A]'
                              : 'bg-[#1D1D1D] text-[#E8E5DF] border border-[#343434]'
                          }`
                    }`}
                  >
                    {config.priorities[item.priority].label}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 text-[11px] ${
                      isElla
                        ? 'text-[#9B6B7D] font-ella-sans'
                        : 'text-[#77736C] font-el-mono uppercase'
                    }`}
                  >
                    <Calendar className="h-3 w-3" />
                    <span>{formatShortDate(item.created_at)}</span>
                  </span>
                </div>

                {/* Title */}
                <h2
                  className={`leading-tight ${
                    item.is_purchased ? 'line-through opacity-70' : ''
                  } ${
                    isElla
                      ? 'font-ella-display text-2xl sm:text-[26px] font-bold text-[#3D1A28]'
                      : 'font-el-heading text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-[#E8E5DF]'
                  }`}
                >
                  {item.title}
                </h2>

                {/* Price */}
                {formattedPrice && (
                  <div className="flex items-baseline gap-2">
                    <span
                      className={
                        isElla
                          ? 'font-ella-sans text-2xl font-extrabold text-[#FF4D8D]'
                          : 'font-el-mono text-2xl font-bold text-[#F23A3A]'
                      }
                    >
                      {formattedPrice}
                    </span>
                    <span
                      className={`text-xs ${
                        isElla
                          ? 'text-[#9B6B7D]'
                          : 'text-[#6E6A63] font-el-mono uppercase'
                      }`}
                    >
                      aprox.
                    </span>
                  </div>
                )}

                {/* Notes Box */}
                <div
                  className={`p-3.5 ${
                    isElla
                      ? 'rounded-2xl bg-white border border-[#FCE1EC]'
                      : 'bg-[#0C0C0C] border border-[#242424]'
                  }`}
                >
                  <p
                    className={`text-[11px] font-bold mb-1 ${
                      isElla
                        ? 'text-[#B57C92] font-ella-sans'
                        : 'text-[#6E6A63] font-el-mono uppercase tracking-[0.14em]'
                    }`}
                  >
                    {isElla ? 'Notas (talla, color, detalles)' : 'SPECS // NOTAS'}
                  </p>
                  <p
                    className={`text-sm leading-relaxed whitespace-pre-wrap ${
                      isElla
                        ? 'text-[#3D1A28] font-ella-sans'
                        : 'text-[#D6D2CA] font-el-mono text-xs'
                    }`}
                  >
                    {item.notes ||
                      (isElla
                        ? 'Sin notas adicionales.'
                        : 'SIN ESPECIFICACIONES EXTRA.')}
                  </p>
                </div>

                {!isElla && (
                  <BarcodeStrip
                    code={`ID-${item.id.slice(0, 6).toUpperCase()}`}
                    className="text-[#E8E5DF]/40"
                  />
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                {/* Store Link CTA */}
                {item.buy_url && (
                  <a
                    href={item.buy_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold transition active:scale-[0.98] ${
                      isElla
                        ? 'rounded-full bg-[#3D1A28] text-white hover:bg-[#542537]'
                        : 'bg-[#E8E5DF] text-[#0A0A0A] font-el-mono uppercase tracking-wider hover:bg-white'
                    }`}
                  >
                    <span>
                      {isElla
                        ? `Ir a la tienda${domain ? ` (${domain})` : ''}`
                        : `ABRIR TIENDA${domain ? ` // ${domain}` : ''}`}
                    </span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}

                {/* Mark as Purchased / Unpurchase CTA */}
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleToggle}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold cursor-pointer transition active:scale-[0.98] disabled:opacity-60 ${
                    item.is_purchased
                      ? isElla
                        ? 'rounded-full bg-white border border-[#F8BBD0] text-[#6E3E51] hover:border-[#FF4D8D]'
                        : 'border border-[#343434] bg-[#1A1A1A] text-[#E8E5DF] font-el-mono uppercase hover:border-[#E8E5DF]'
                      : isElla
                        ? 'rounded-full bg-[#FF4D8D] text-white shadow-[0_10px_24px_rgba(255,77,141,0.34)] hover:bg-[#E83A7A]'
                        : 'el-chamfer-sm bg-[#F23A3A] text-[#0A0A0A] font-el-mono uppercase tracking-wider hover:bg-[#ff5050]'
                  }`}
                >
                  {item.is_purchased ? (
                    <>
                      <RotateCcw className="h-4 w-4" />
                      <span>{config.unpurchasedActionLabel}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{config.purchasedActionLabel}</span>
                    </>
                  )}
                </button>

                {/* Edit & Delete Secondary Row */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onEdit(item)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold cursor-pointer transition ${
                      isElla
                        ? 'rounded-full bg-white border border-[#F8BBD0] text-[#3D1A28] hover:border-[#FF4D8D]'
                        : 'border border-[#2A2A2A] bg-[#161616] text-[#E8E5DF] font-el-mono uppercase hover:border-[#E8E5DF]'
                    }`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Editar</span>
                  </button>

                  {!confirmDelete ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmDelete(true)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold cursor-pointer transition ${
                        isElla
                          ? 'rounded-full bg-white border border-rose-200 text-rose-600 hover:bg-rose-50'
                          : 'border border-[#3A1E1E] bg-[#181010] text-[#F23A3A] font-el-mono uppercase hover:bg-[#F23A3A] hover:text-[#0A0A0A]'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Eliminar</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleConfirmDelete}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold cursor-pointer transition ${
                        isElla
                          ? 'rounded-full bg-rose-600 text-white hover:bg-rose-700'
                          : 'bg-[#F23A3A] text-[#0A0A0A] font-el-mono uppercase'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>¿Confirmar?</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
