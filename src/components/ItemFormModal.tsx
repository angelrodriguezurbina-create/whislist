import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ImagePlus,
  Link as LinkIcon,
  Loader2,
  Replace,
  Tag,
  Upload,
  X,
} from 'lucide-react'
import type {
  OwnerSide,
  PriorityLevel,
  WishlistItem,
} from '../types/wishlist'
import { PRIORITY_ORDER, UNIVERSES } from '../lib/universes'

interface ItemFormModalProps {
  isOpen: boolean
  side: OwnerSide
  editingItem: WishlistItem | null
  onClose: () => void
  onSubmit: (payload: {
    title: string
    price: number | null
    buy_url: string | null
    priority: PriorityLevel
    notes: string | null
    imageFile: File | null
  }) => Promise<void>
}

export function ItemFormModal({
  isOpen,
  side,
  editingItem,
  onClose,
  onSubmit,
}: ItemFormModalProps) {
  const isElla = side === 'ella'
  const config = UNIVERSES[side]

  const [title, setTitle] = useState('')
  const [priceText, setPriceText] = useState('')
  const [buyUrl, setBuyUrl] = useState('')
  const [priority, setPriority] = useState<PriorityLevel>('medium')
  const [notes, setNotes] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isOpen) return

    if (editingItem) {
      setTitle(editingItem.title)
      setPriceText(editingItem.price !== null ? String(editingItem.price) : '')
      setBuyUrl(editingItem.buy_url ?? '')
      setPriority(editingItem.priority)
      setNotes(editingItem.notes ?? '')
      setImageFile(null)
      setPreviewUrl(editingItem.image_url)
    } else {
      setTitle('')
      setPriceText('')
      setBuyUrl('')
      setPriority('medium')
      setNotes('')
      setImageFile(null)
      setPreviewUrl(null)
    }
    setError(null)
    setSubmitting(false)
  }, [isOpen, editingItem])

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, submitting, onClose])

  function applySelectedFile(file: File | undefined | null) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Por favor selecciona una imagen válida (JPG, PNG, WEBP, HEIC).')
      return
    }
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl)
    }
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setError(null)
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
    applySelectedFile(e.dataTransfer.files?.[0])
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError('Escribe el nombre del producto.')
      return
    }

    if (!editingItem && !imageFile) {
      setError('Sube una foto para que sepamos exactamente qué es.')
      return
    }

    let parsedPrice: number | null = null
    if (priceText.trim()) {
      const normalized = Number(priceText.replace(/,/g, '.').replace(/[^\d.]/g, ''))
      if (Number.isNaN(normalized) || normalized < 0) {
        setError('El precio aproximado debe ser un número válido.')
        return
      }
      parsedPrice = normalized
    }

    setSubmitting(true)
    try {
      await onSubmit({
        title: title.trim(),
        price: parsedPrice,
        buy_url: buyUrl.trim() || null,
        priority,
        notes: notes.trim() || null,
        imageFile,
      })
      onClose()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Ocurrió un error al guardar.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputBaseClass = isElla
    ? 'w-full rounded-2xl bg-white border border-[#F8BBD0] px-3.5 py-2.5 text-sm text-[#3D1A28] placeholder:text-[#C593A6] outline-none focus:border-[#FF4D8D] focus:ring-2 focus:ring-[#FF4D8D]/15 transition'
    : 'w-full bg-[#0E0E0E] border border-[#2C2C2C] px-3.5 py-2.5 text-sm font-el-mono text-[#E8E5DF] placeholder:text-[#5B5852] outline-none focus:border-[#F23A3A] transition'

  const labelClass = isElla
    ? 'block text-xs font-bold text-[#6E3E51] mb-1.5 font-ella-sans'
    : 'block text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6A29A] mb-1.5 font-el-mono'

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingItem ? 'Editar deseo' : 'Agregar nuevo deseo'}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !submitting && onClose()}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 48, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 48, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className={`relative z-10 w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto ${
              isElla
                ? 'rounded-t-[30px] sm:rounded-[30px] bg-[#FFF8FB] border border-[#F8BBD0] shadow-[0_24px_60px_rgba(61,26,40,0.28)]'
                : 'bg-[#121212] [color-scheme:dark] border-t-2 sm:border border-[#2C2C2C] sm:border-t-2 border-t-[#F23A3A] shadow-[0_24px_70px_rgba(0,0,0,0.85)]'
            }`}
          >
            {/* Sticky Modal Header */}
            <div
              className={`sticky top-0 z-20 flex items-center justify-between px-5 py-4 ${
                isElla
                  ? 'bg-[#FFF8FB]/95 backdrop-blur-md border-b border-[#FCE1EC]'
                  : 'bg-[#121212]/95 backdrop-blur-md border-b border-[#242424]'
              }`}
            >
              <div>
                <h2
                  className={
                    isElla
                      ? 'font-ella-display text-xl font-bold text-[#3D1A28]'
                      : 'font-el-display text-2xl uppercase tracking-wider text-[#E8E5DF]'
                  }
                >
                  {editingItem
                    ? isElla
                      ? 'Editar deseo'
                      : 'EDITAR DROP'
                    : isElla
                      ? 'Nuevo antojo ✨'
                      : 'NUEVO DROP // +01'}
                </h2>
                <p
                  className={`text-xs mt-0.5 ${
                    isElla
                      ? 'text-[#8C5A6E] font-ella-sans'
                      : 'text-[#837F78] font-el-mono uppercase tracking-wider'
                  }`}
                >
                  {isElla
                    ? 'Se guardará en el lado de Ella'
                    : 'ARCHIVO DESTINO: LADO DE ÉL'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                aria-label="Cerrar"
                className={`flex h-9 w-9 items-center justify-center cursor-pointer transition ${
                  isElla
                    ? 'rounded-full bg-white border border-[#F8BBD0] text-[#6E3E51] hover:bg-[#FF4D8D] hover:text-white'
                    : 'border border-[#2C2C2C] bg-[#1A1A1A] text-[#E8E5DF] hover:border-[#F23A3A] hover:text-[#F23A3A]'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="p-4 sm:p-5 space-y-3.5">
              {/* Image Dropzone */}
              <div>
                <span className={labelClass}>
                  Foto del producto {editingItem ? '(opcional cambiar)' : '*'}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => applySelectedFile(e.target.files?.[0])}
                />

                {previewUrl ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      setIsDragging(true)
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`relative overflow-hidden ${
                      isElla
                        ? 'rounded-2xl border-2 border-[#F8BBD0] bg-white'
                        : 'border border-[#333333] bg-[#0A0A0A]'
                    }`}
                  >
                    <img
                      src={previewUrl}
                      alt="Vista previa"
                      className="w-full max-h-64 object-contain mx-auto bg-black/5"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer shadow-md transition ${
                        isElla
                          ? 'rounded-full bg-white/95 text-[#3D1A28] border border-[#F8BBD0] hover:bg-[#FF4D8D] hover:text-white'
                          : 'bg-[#0A0A0A]/90 text-[#E8E5DF] border border-[#F23A3A] font-el-mono uppercase hover:bg-[#F23A3A] hover:text-[#0A0A0A]'
                      }`}
                    >
                      <Replace className="h-3.5 w-3.5" />
                      <span>Cambiar foto</span>
                    </button>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        fileInputRef.current?.click()
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setIsDragging(true)
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`flex flex-col items-center justify-center gap-1.5 py-5 sm:py-6 px-4 text-center cursor-pointer transition-all ${
                      isElla
                        ? `rounded-2xl border-2 border-dashed ${
                            isDragging
                              ? 'border-[#FF4D8D] bg-[#FFE6F0]'
                              : 'border-[#F8BBD0] bg-white/80 hover:border-[#FF4D8D] hover:bg-white'
                          }`
                        : `border border-dashed ${
                            isDragging
                              ? 'border-[#F23A3A] bg-[#F23A3A]/10'
                              : 'border-[#333333] bg-[#0D0D0D] hover:border-[#F23A3A]'
                          }`
                    }`}
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center ${
                        isElla
                          ? 'rounded-2xl bg-[#FFF0F5] text-[#FF4D8D]'
                          : 'bg-[#1A1A1A] border border-[#2E2E2E] text-[#F23A3A]'
                      }`}
                    >
                      {isDragging ? (
                        <Upload className="h-5 w-5" />
                      ) : (
                        <ImagePlus className="h-5 w-5" />
                      )}
                    </div>
                    <p
                      className={`text-sm font-semibold ${
                        isElla
                          ? 'text-[#3D1A28] font-ella-sans'
                          : 'text-[#E8E5DF] font-el-mono uppercase text-xs'
                      }`}
                    >
                      Toca para subir o arrastra una foto
                    </p>
                    <p
                      className={`text-xs ${
                        isElla
                          ? 'text-[#9B6B7D]'
                          : 'text-[#6E6A63] font-el-mono text-[11px]'
                      }`}
                    >
                      Screenshots, fotos de tienda o galería del cel
                    </p>
                  </div>
                )}
              </div>

              {/* Product Name */}
              <div>
                <label htmlFor="wish-title" className={labelClass}>
                  Nombre del producto *
                </label>
                <input
                  id="wish-title"
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isElla
                      ? 'Ej: Bolso mini rosa pastel, Perfume floral...'
                      : 'EJ: NIKE TN BLACK, HOODIE BOXY 500GSM...'
                  }
                  className={inputBaseClass}
                />
              </div>

              {/* Price & Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="wish-price" className={labelClass}>
                    Precio aprox. (opcional)
                  </label>
                  <div className="relative">
                    <Tag
                      className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 ${
                        isElla ? 'text-[#C593A6]' : 'text-[#6E6A63]'
                      }`}
                    />
                    <input
                      id="wish-price"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      value={priceText}
                      onChange={(e) => setPriceText(e.target.value)}
                      placeholder="120"
                      className={`${inputBaseClass} pl-9`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="wish-url" className={labelClass}>
                    Link de compra (opcional)
                  </label>
                  <div className="relative">
                    <LinkIcon
                      className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 ${
                        isElla ? 'text-[#C593A6]' : 'text-[#6E6A63]'
                      }`}
                    />
                    <input
                      id="wish-url"
                      type="text"
                      inputMode="url"
                      value={buyUrl}
                      onChange={(e) => setBuyUrl(e.target.value)}
                      placeholder="https://tienda.com/..."
                      className={`${inputBaseClass} pl-9`}
                    />
                  </div>
                </div>
              </div>

              {/* Visual Priority Selector */}
              <div>
                <span className={labelClass}>Nivel de prioridad / ganas</span>
                <div className="grid grid-cols-3 gap-2">
                  {PRIORITY_ORDER.map((level) => {
                    const meta = config.priorities[level]
                    const selected = priority === level
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setPriority(level)}
                        className={`flex items-center justify-center px-2 py-2.5 text-center text-[11px] sm:text-xs font-bold leading-tight cursor-pointer transition-all active:scale-95 ${
                          isElla
                            ? `rounded-2xl border ${
                                selected
                                  ? level === 'high'
                                    ? 'bg-[#FF4D8D] border-[#FF4D8D] text-white shadow-[0_6px_16px_rgba(255,77,141,0.35)]'
                                    : 'bg-[#3D1A28] border-[#3D1A28] text-white shadow-sm'
                                  : 'bg-white border-[#F8BBD0] text-[#6E3E51] hover:border-[#FF4D8D]'
                              }`
                            : `border font-el-mono uppercase ${
                                selected
                                  ? level === 'high'
                                    ? 'bg-[#F23A3A] border-[#F23A3A] text-[#0A0A0A]'
                                    : 'bg-[#E8E5DF] border-[#E8E5DF] text-[#0A0A0A]'
                                  : 'bg-[#0E0E0E] border-[#2C2C2C] text-[#9A968E] hover:border-[#F23A3A]'
                              }`
                        }`}
                      >
                        {meta.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Extra Notes */}
              <div>
                <label htmlFor="wish-notes" className={labelClass}>
                  Notas extra (talla, color, referencia)
                </label>
                <textarea
                  id="wish-notes"
                  rows={2}
                  maxLength={400}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    isElla
                      ? 'Ej: Talla S, tono blush claro, también lo venden en el centro comercial...'
                      : 'EJ: TALLA US 10 / FIT OVERSIZE L / COLOR NEGRO LAVADO...'
                  }
                  className={`${inputBaseClass} resize-none`}
                />
              </div>

              {/* Error Banner */}
              {error && (
                <div
                  className={`px-3.5 py-2.5 text-xs font-medium ${
                    isElla
                      ? 'rounded-xl bg-rose-100 text-rose-800 border border-rose-200'
                      : 'bg-[#F23A3A]/15 text-[#ff7070] border border-[#F23A3A]/50 font-el-mono'
                  }`}
                >
                  {error}
                </div>
              )}

              {/* Submit Actions */}
              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className={`px-4 py-3 text-sm font-semibold cursor-pointer transition ${
                    isElla
                      ? 'rounded-full bg-white border border-[#F8BBD0] text-[#6E3E51] hover:bg-[#FFF0F5]'
                      : 'border border-[#2E2E2E] bg-[#181818] text-[#9A968E] font-el-mono uppercase hover:text-[#E8E5DF]'
                  }`}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold cursor-pointer transition active:scale-[0.98] disabled:opacity-60 ${
                    isElla
                      ? 'rounded-full bg-[#FF4D8D] text-white shadow-[0_10px_24px_rgba(255,77,141,0.38)] hover:bg-[#EB3B7B]'
                      : 'el-chamfer-sm bg-[#F23A3A] text-[#0A0A0A] font-el-mono uppercase tracking-wider hover:bg-[#ff4e4e]'
                  }`}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <span>
                      {editingItem
                        ? isElla
                          ? 'Guardar cambios'
                          : 'ACTUALIZAR DROP'
                        : isElla
                          ? 'Guardar en mi wishlist ✨'
                          : 'SUBIR AL ARCHIVO'}
                    </span>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
