import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, RotateCcw, Sparkles, Flame, Loader2 } from 'lucide-react'
import type {
  OwnerSide,
  PriorityLevel,
  SortOption,
  ViewTab,
  WishlistItem,
} from './types/wishlist'
import {
  createWishlistItem,
  deleteWishlistItem,
  fetchAllWishlistItems,
  getPersistenceMode,
  resetLocalDemo,
  subscribeToWishlistChanges,
  togglePurchasedItem,
  updateWishlistItem,
} from './lib/wishlistService'
import { UNIVERSES } from './lib/universes'
import {
  BarcodeStrip,
  UniverseAmbientLayer,
} from './components/UniverseDecorations'
import { UniverseHeader } from './components/UniverseHeader'
import { FilterBar } from './components/FilterBar'
import { WishlistCard } from './components/WishlistCard'
import { ItemFormModal } from './components/ItemFormModal'
import { ItemDetailModal } from './components/ItemDetailModal'
import { ToastBanner, type ToastMessage } from './components/ToastBanner'

const SIDE_STORAGE_KEY = 'wishlist_24_7_active_side'

export default function App() {
  const [side, setSide] = useState<OwnerSide>(() => {
    const saved = localStorage.getItem(SIDE_STORAGE_KEY)
    return saved === 'el' ? 'el' : 'ella'
  })
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [viewTab, setViewTab] = useState<ViewTab>('wishlist')
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | 'all'>('all')
  const [sortBy, setSortBy] = useState<SortOption>('recent')
  const [searchQuery, setSearchQuery] = useState('')

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<WishlistItem | null>(null)
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const persistenceMode = getPersistenceMode()
  const isElla = side === 'ella'
  const config = UNIVERSES[side]

  const showToast = useCallback(
    (text: string, tone: 'success' | 'error' = 'success') => {
      const id = Date.now()
      setToast({ id, text, tone })
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev))
      }, 2800)
    },
    [],
  )

  // Sync body attribute + browser mobile theme-color meta on universe change
  useEffect(() => {
    document.body.setAttribute('data-universe', side)
    localStorage.setItem(SIDE_STORAGE_KEY, side)
    const meta = document.getElementById('theme-color-meta')
    if (meta) {
      meta.setAttribute('content', UNIVERSES[side].themeColor)
    }
  }, [side])

  // Load items + subscribe to Supabase Realtime if configured
  const loadItems = useCallback(async () => {
    try {
      const data = await fetchAllWishlistItems()
      setItems(data)
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'No se pudieron cargar los deseos.',
        'error',
      )
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    loadItems()
    const unsubscribe = subscribeToWishlistChanges(() => {
      loadItems()
    })
    return unsubscribe
  }, [loadItems])

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? null,
    [items, selectedItemId],
  )

  const ellaPendingCount = useMemo(
    () => items.filter((i) => i.owner === 'ella' && !i.is_purchased).length,
    [items],
  )

  const elPendingCount = useMemo(
    () => items.filter((i) => i.owner === 'el' && !i.is_purchased).length,
    [items],
  )

  const sideItems = useMemo(
    () => items.filter((i) => i.owner === side),
    [items, side],
  )

  const wishlistCount = useMemo(
    () => sideItems.filter((i) => !i.is_purchased).length,
    [sideItems],
  )

  const purchasedCount = useMemo(
    () => sideItems.filter((i) => i.is_purchased).length,
    [sideItems],
  )

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const list = sideItems.filter((item) => {
      const matchesTab =
        viewTab === 'wishlist' ? !item.is_purchased : item.is_purchased
      if (!matchesTab) return false

      if (priorityFilter !== 'all' && item.priority !== priorityFilter) {
        return false
      }

      if (query) {
        const hay = `${item.title} ${item.notes ?? ''}`.toLowerCase()
        if (!hay.includes(query)) return false
      }
      return true
    })

    const priorityRank = (p: PriorityLevel) => UNIVERSES[side].priorities[p].rank

    return [...list].sort((a, b) => {
      if (sortBy === 'priority') {
        const diff = priorityRank(b.priority) - priorityRank(a.priority)
        if (diff !== 0) return diff
      }
      if (sortBy === 'price_asc') {
        const pa = a.price ?? Number.POSITIVE_INFINITY
        const pb = b.price ?? Number.POSITIVE_INFINITY
        if (pa !== pb) return pa - pb
      }
      if (sortBy === 'price_desc') {
        const pa = a.price ?? -1
        const pb = b.price ?? -1
        if (pa !== pb) return pb - pa
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })
  }, [sideItems, viewTab, priorityFilter, searchQuery, sortBy, side])

  function handleChangeSide(next: OwnerSide) {
    if (next === side) return
    setSide(next)
    setPriorityFilter('all')
    setSearchQuery('')
  }

  function handleOpenCreate() {
    setEditingItem(null)
    setIsFormOpen(true)
  }

  function handleOpenEdit(item: WishlistItem) {
    setSelectedItemId(null)
    setEditingItem(item)
    setIsFormOpen(true)
  }

  async function handleFormSubmit(payload: {
    title: string
    price: number | null
    buy_url: string | null
    priority: PriorityLevel
    notes: string | null
    imageFile: File | null
  }) {
    if (editingItem) {
      const updated = await updateWishlistItem(editingItem, {
        title: payload.title,
        price: payload.price,
        buy_url: payload.buy_url,
        priority: payload.priority,
        notes: payload.notes,
        imageFile: payload.imageFile,
      })
      setItems((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      )
      showToast(isElla ? 'Deseo actualizado ✨' : 'DROP ACTUALIZADO')
    } else {
      if (!payload.imageFile) {
        throw new Error('Debes subir una foto del producto.')
      }
      const created = await createWishlistItem({
        owner: side,
        title: payload.title,
        price: payload.price,
        buy_url: payload.buy_url,
        priority: payload.priority,
        notes: payload.notes,
        imageFile: payload.imageFile,
      })
      setItems((prev) => [created, ...prev])
      setViewTab('wishlist')
      showToast(isElla ? 'Agregado a tu wishlist 💕' : 'DROP SUBIDO AL ARCHIVO 🔥')
    }
  }

  async function handleTogglePurchased(item: WishlistItem) {
    try {
      const updated = await togglePurchasedItem(item)
      setItems((prev) =>
        prev.map((curr) => (curr.id === updated.id ? updated : curr)),
      )
      showToast(
        updated.is_purchased
          ? isElla
            ? '¡Movido a Conseguidos! 🎀'
            : 'MARCADO COMO COPPED // LISTO'
          : isElla
            ? 'Devuelto a Por regalar ✨'
            : 'DEVUELTO A EN LA MIRA',
      )
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'No se pudo actualizar.',
        'error',
      )
    }
  }

  async function handleDelete(item: WishlistItem) {
    try {
      await deleteWishlistItem(item)
      setItems((prev) => prev.filter((curr) => curr.id !== item.id))
      showToast(isElla ? 'Deseo eliminado' : 'ITEM ELIMINADO DEL ARCHIVO')
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'No se pudo eliminar.',
        'error',
      )
    }
  }

  async function handleResetDemo() {
    const fresh = await resetLocalDemo()
    setItems(fresh)
    setPriorityFilter('all')
    setSearchQuery('')
    setViewTab('wishlist')
    showToast(isElla ? 'Ejemplos restaurados ✨' : 'DEMO RESETEADO // OK')
  }

  return (
    <div className="relative min-h-dvh flex flex-col">
      {/* Animated Dual-Universe Background & Texture Layer */}
      <UniverseAmbientLayer side={side} />

      {/* Sticky Top Header + Animated Split Universe Switcher */}
      <UniverseHeader
        side={side}
        onChangeSide={handleChangeSide}
        onOpenAdd={handleOpenCreate}
        ellaCount={ellaPendingCount}
        elCount={elPendingCount}
        persistenceMode={persistenceMode}
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1 mx-auto w-full max-w-6xl px-3.5 sm:px-6 pt-5 sm:pt-8 pb-28 sm:pb-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={side}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 sm:space-y-8"
          >
            {/* Editorial / Streetwear Hero Banner */}
            <section
              className={`relative overflow-hidden px-5 py-6 sm:px-8 sm:py-8 ${
                isElla
                  ? 'rounded-[30px] bg-gradient-to-br from-white/95 via-[#FFF5F9]/95 to-[#FFE1EE]/90 border border-[#F8BBD0] shadow-[0_18px_45px_-16px_rgba(255,77,141,0.22)]'
                  : 'el-chamfer bg-[#121212] border border-[#262626]'
              }`}
            >
              {/* Underground Red Left Accent Rail */}
              {!isElla && (
                <div className="absolute left-0 inset-y-0 w-1.5 bg-[#F23A3A]" />
              )}

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1 text-[10px] sm:text-[11px] font-bold ${
                        isElla
                          ? 'rounded-full bg-[#FFE4EF] text-[#FF4D8D]'
                          : 'bg-[#F23A3A]/15 text-[#F23A3A] border border-[#F23A3A]/40 font-el-mono uppercase tracking-[0.14em]'
                      }`}
                    >
                      {isElla ? (
                        <Sparkles className="h-3 w-3" />
                      ) : (
                        <Flame className="h-3 w-3" />
                      )}
                      <span>
                        {isElla ? 'Aesthetic Rosa · Soft Glow' : 'UNDERGROUND // STREETWEAR'}
                      </span>
                    </span>
                    {!isElla && (
                      <div className="hidden sm:inline-flex">
                        <BarcodeStrip
                          code="24/7-DROP"
                          className="text-[#E8E5DF]/50"
                        />
                      </div>
                    )}
                  </div>

                  <h1
                    className={
                      isElla
                        ? 'font-ella-display text-3xl sm:text-5xl font-bold tracking-tight text-[#3D1A28]'
                        : 'font-el-display text-4xl sm:text-6xl uppercase tracking-wider text-[#E8E5DF] leading-none'
                    }
                  >
                    {config.heroTitle}
                  </h1>

                  <p
                    className={`max-w-xl text-sm sm:text-base ${
                      isElla
                        ? 'font-ella-sans text-[#7D4F61]'
                        : 'font-el-mono text-xs sm:text-sm text-[#959088] tracking-wide'
                    }`}
                  >
                    {config.heroSubtitle}
                  </p>
                </div>

                {/* Quick Stats Pill */}
                <div
                  className={`inline-flex items-center gap-4 self-start md:self-end px-4 py-2.5 ${
                    isElla
                      ? 'rounded-2xl bg-white/85 border border-[#F8BBD0]'
                      : 'bg-[#0A0A0A] border border-[#2A2A2A]'
                  }`}
                >
                  <div>
                    <p
                      className={`text-[10px] uppercase tracking-wider ${
                        isElla ? 'text-[#A26E82] font-bold' : 'text-[#736F68] font-el-mono'
                      }`}
                    >
                      {isElla ? 'Deseos' : 'PENDIENTES'}
                    </p>
                    <p
                      className={
                        isElla
                          ? 'text-xl font-extrabold text-[#FF4D8D]'
                          : 'text-xl font-bold text-[#F23A3A] font-el-mono'
                      }
                    >
                      {String(wishlistCount).padStart(2, '0')}
                    </p>
                  </div>
                  <div
                    className={`h-7 w-px ${
                      isElla ? 'bg-[#F8BBD0]' : 'bg-[#262626]'
                    }`}
                  />
                  <div>
                    <p
                      className={`text-[10px] uppercase tracking-wider ${
                        isElla ? 'text-[#A26E82] font-bold' : 'text-[#736F68] font-el-mono'
                      }`}
                    >
                      {isElla ? 'Logrados' : 'COPPED'}
                    </p>
                    <p
                      className={
                        isElla
                          ? 'text-xl font-extrabold text-[#3D1A28]'
                          : 'text-xl font-bold text-[#E8E5DF] font-el-mono'
                      }
                    >
                      {String(purchasedCount).padStart(2, '0')}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Tabs, Priority Filter Chips, Search & Sort */}
            <FilterBar
              side={side}
              viewTab={viewTab}
              onChangeViewTab={setViewTab}
              wishlistCount={wishlistCount}
              purchasedCount={purchasedCount}
              priorityFilter={priorityFilter}
              onChangePriority={setPriorityFilter}
              sortBy={sortBy}
              onChangeSort={setSortBy}
              searchQuery={searchQuery}
              onChangeSearch={setSearchQuery}
            />

            {/* Masonry Gallery */}
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 opacity-70">
                <Loader2
                  className={`h-7 w-7 animate-spin ${
                    isElla ? 'text-[#FF4D8D]' : 'text-[#F23A3A]'
                  }`}
                />
                <span className="text-xs tracking-wider uppercase">
                  Cargando galería...
                </span>
              </div>
            ) : filteredItems.length === 0 ? (
              <div
                className={`py-14 px-6 text-center space-y-3 ${
                  isElla
                    ? 'rounded-[28px] bg-white/75 border border-dashed border-[#F8BBD0]'
                    : 'bg-[#121212]/90 border border-dashed border-[#2C2C2C]'
                }`}
              >
                <p
                  className={
                    isElla
                      ? 'font-ella-display text-xl font-bold text-[#3D1A28]'
                      : 'font-el-display text-2xl uppercase tracking-wider text-[#E8E5DF]'
                  }
                >
                  {searchQuery || priorityFilter !== 'all'
                    ? isElla
                      ? 'No encontramos coincidencias'
                      : 'SIN RESULTADOS EN EL FILTRO'
                    : viewTab === 'wishlist'
                      ? config.emptyWishlistTitle
                      : config.emptyPurchasedTitle}
                </p>
                <p
                  className={`max-w-md mx-auto text-xs sm:text-sm ${
                    isElla
                      ? 'text-[#8C5A6E]'
                      : 'text-[#837F78] font-el-mono uppercase'
                  }`}
                >
                  {searchQuery || priorityFilter !== 'all'
                    ? 'Prueba limpiando los filtros o sube algo nuevo.'
                    : viewTab === 'wishlist'
                      ? config.emptyWishlistDesc
                      : config.emptyPurchasedDesc}
                </p>
                {viewTab === 'wishlist' && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleOpenCreate}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold cursor-pointer transition ${
                        isElla
                          ? 'rounded-full bg-[#FF4D8D] text-white shadow-[0_8px_20px_rgba(255,77,141,0.35)] hover:bg-[#E83A7A]'
                          : 'el-chamfer-sm bg-[#F23A3A] text-[#0A0A0A] font-el-mono uppercase tracking-wider hover:bg-[#ff5050]'
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                      <span>{config.addLabel}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`columns-2 md:columns-3 ${
                  filteredItems.length >= 4 ? 'xl:columns-4' : ''
                } gap-3.5 sm:gap-5`}
              >
                {filteredItems.map((item, idx) => (
                  <WishlistCard
                    key={item.id}
                    item={item}
                    side={side}
                    index={idx}
                    onSelect={(clicked) => setSelectedItemId(clicked.id)}
                    onTogglePurchased={handleTogglePurchased}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Subtle Footer with Persistence Info */}
      <footer
        className={`relative z-10 py-5 px-4 text-center text-[11px] ${
          isElla
            ? 'text-[#9B6B7D] border-t border-[#F8BBD0]/60'
            : 'text-[#66635D] border-t border-[#1D1D1D] font-el-mono uppercase tracking-wider'
        }`}
      >
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            WISHLIST 24/7 ·{' '}
            {persistenceMode === 'supabase'
              ? 'Sincronizado en tiempo real con Supabase'
              : 'Guardado local (IndexedDB) · Configura .env para sincronizar ambos celulares'}
          </span>
          {persistenceMode === 'local' && (
            <button
              type="button"
              onClick={handleResetDemo}
              className={`inline-flex items-center gap-1.5 underline underline-offset-4 cursor-pointer transition ${
                isElla
                  ? 'text-[#FF4D8D] hover:text-[#3D1A28]'
                  : 'text-[#F23A3A] hover:text-[#E8E5DF]'
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              <span>Restaurar ejemplos</span>
            </button>
          )}
        </div>
      </footer>

      {/* Mobile Floating Action Button (+ Agregar) */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={handleOpenCreate}
        aria-label={config.addLabel}
        className={`md:hidden fixed bottom-5 right-4 z-30 inline-flex items-center gap-2 px-5 py-3.5 text-sm font-bold cursor-pointer shadow-2xl ${
          isElla
            ? 'rounded-full bg-[#FF4D8D] text-white shadow-[0_12px_30px_rgba(255,77,141,0.48)]'
            : 'el-chamfer-sm bg-[#F23A3A] text-[#0A0A0A] font-el-mono uppercase tracking-wider shadow-[0_10px_28px_rgba(242,58,58,0.45)]'
        }`}
      >
        <Plus className="h-5 w-5" strokeWidth={2.6} />
        <span>{isElla ? 'Agregar' : 'SUBIR'}</span>
      </motion.button>

      {/* Add / Edit Item Modal */}
      <ItemFormModal
        isOpen={isFormOpen}
        side={side}
        editingItem={editingItem}
        onClose={() => {
          setIsFormOpen(false)
          setEditingItem(null)
        }}
        onSubmit={handleFormSubmit}
      />

      {/* Item Detail Modal */}
      <ItemDetailModal
        item={selectedItem}
        side={side}
        onClose={() => setSelectedItemId(null)}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
        onTogglePurchased={handleTogglePurchased}
      />

      {/* Floating Toast */}
      <ToastBanner toast={toast} side={side} />
    </div>
  )
}
