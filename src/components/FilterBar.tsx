import { ArrowUpDown, CheckCircle2, Gift, Search, X } from 'lucide-react'
import type {
  OwnerSide,
  PriorityLevel,
  SortOption,
  ViewTab,
} from '../types/wishlist'
import { PRIORITY_ORDER, UNIVERSES } from '../lib/universes'

interface FilterBarProps {
  side: OwnerSide
  viewTab: ViewTab
  onChangeViewTab: (tab: ViewTab) => void
  wishlistCount: number
  purchasedCount: number
  priorityFilter: PriorityLevel | 'all'
  onChangePriority: (priority: PriorityLevel | 'all') => void
  sortBy: SortOption
  onChangeSort: (sort: SortOption) => void
  searchQuery: string
  onChangeSearch: (q: string) => void
}

export function FilterBar({
  side,
  viewTab,
  onChangeViewTab,
  wishlistCount,
  purchasedCount,
  priorityFilter,
  onChangePriority,
  sortBy,
  onChangeSort,
  searchQuery,
  onChangeSearch,
}: FilterBarProps) {
  const isElla = side === 'ella'
  const config = UNIVERSES[side]

  return (
    <section className="space-y-3.5">
      {/* Row 1: Wishlist vs Conseguidos tabs + Search + Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* View Tabs */}
        <div
          className={`inline-flex p-1 self-start ${
            isElla
              ? 'rounded-full bg-white/85 border border-[#F8BBD0]'
              : 'bg-[#141414] border border-[#262626]'
          }`}
        >
          <button
            type="button"
            onClick={() => onChangeViewTab('wishlist')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
              isElla ? 'rounded-full' : 'font-el-mono uppercase tracking-wider'
            } ${
              viewTab === 'wishlist'
                ? isElla
                  ? 'bg-[#3D1A28] text-white shadow-sm'
                  : 'bg-[#E8E5DF] text-[#0A0A0A]'
                : isElla
                  ? 'text-[#8C5A6E] hover:text-[#3D1A28]'
                  : 'text-[#8E8A82] hover:text-[#E8E5DF]'
            }`}
          >
            <Gift className="h-3.5 w-3.5" />
            <span>{config.wishlistTabLabel}</span>
            <span className="opacity-70 text-[11px]">({wishlistCount})</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeViewTab('purchased')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
              isElla ? 'rounded-full' : 'font-el-mono uppercase tracking-wider'
            } ${
              viewTab === 'purchased'
                ? isElla
                  ? 'bg-[#FF4D8D] text-white shadow-sm'
                  : 'bg-[#F23A3A] text-[#0A0A0A]'
                : isElla
                  ? 'text-[#8C5A6E] hover:text-[#3D1A28]'
                  : 'text-[#8E8A82] hover:text-[#E8E5DF]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{config.purchasedTabLabel}</span>
            <span className="opacity-75 text-[11px]">({purchasedCount})</span>
          </button>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-48">
            <Search
              className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 ${
                isElla ? 'text-[#B57C92]' : 'text-[#737069]'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder={isElla ? 'Buscar antojo...' : 'BUSCAR DROP...'}
              className={`w-full pl-8 pr-7 py-2 text-xs sm:text-sm outline-none transition-colors ${
                isElla
                  ? 'rounded-full bg-white/90 border border-[#F8BBD0] text-[#3D1A28] placeholder:text-[#C593A6] focus:border-[#FF4D8D]'
                  : 'bg-[#141414] border border-[#262626] text-[#E8E5DF] font-el-mono placeholder:text-[#5F5C56] focus:border-[#F23A3A]'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="relative shrink-0">
            <ArrowUpDown
              className={`pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 ${
                isElla ? 'text-[#FF4D8D]' : 'text-[#F23A3A]'
              }`}
            />
            <select
              aria-label="Ordenar deseos"
              value={sortBy}
              onChange={(e) => onChangeSort(e.target.value as SortOption)}
              className={`appearance-none pl-8 pr-6 py-2 text-xs sm:text-sm font-medium outline-none cursor-pointer transition-colors ${
                isElla
                  ? 'rounded-full bg-white/90 border border-[#F8BBD0] text-[#3D1A28] focus:border-[#FF4D8D]'
                  : 'bg-[#141414] border border-[#262626] text-[#E8E5DF] font-el-mono uppercase text-[11px] focus:border-[#F23A3A]'
              }`}
            >
              <option value="recent">Más recientes</option>
              <option value="priority">Mayor prioridad</option>
              <option value="price_asc">Menor precio</option>
              <option value="price_desc">Mayor precio</option>
            </select>
          </div>
        </div>
      </div>

      {/* Row 2: Priority filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => onChangePriority('all')}
          className={`shrink-0 px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
            isElla ? 'rounded-full' : 'font-el-mono uppercase tracking-wider'
          } ${
            priorityFilter === 'all'
              ? isElla
                ? 'bg-[#FF4D8D] text-white shadow-[0_4px_14px_rgba(255,77,141,0.35)]'
                : 'bg-[#F23A3A] text-[#0A0A0A]'
              : isElla
                ? 'bg-white/80 border border-[#F8BBD0] text-[#6E3E51] hover:border-[#FF4D8D]'
                : 'bg-[#141414] border border-[#262626] text-[#9A968E] hover:border-[#E8E5DF]'
          }`}
        >
          {isElla ? 'Todos' : 'ALL // TODOS'}
        </button>

        {PRIORITY_ORDER.map((level) => {
          const meta = config.priorities[level]
          const active = priorityFilter === level
          return (
            <button
              key={level}
              type="button"
              onClick={() => onChangePriority(active ? 'all' : level)}
              className={`shrink-0 px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                isElla ? 'rounded-full' : 'font-el-mono uppercase tracking-wider'
              } ${
                active
                  ? isElla
                    ? 'bg-[#3D1A28] text-white shadow-sm'
                    : 'bg-[#E8E5DF] text-[#0A0A0A]'
                  : isElla
                    ? 'bg-white/80 border border-[#F8BBD0] text-[#6E3E51] hover:border-[#FF4D8D]'
                    : 'bg-[#141414] border border-[#262626] text-[#9A968E] hover:border-[#F23A3A] hover:text-[#E8E5DF]'
              }`}
            >
              {meta.label}
            </button>
          )
        })}
      </div>
    </section>
  )
}
