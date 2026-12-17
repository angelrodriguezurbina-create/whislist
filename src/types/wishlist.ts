export type OwnerSide = 'ella' | 'el'

export type PriorityLevel = 'low' | 'medium' | 'high'

export type SortOption = 'recent' | 'price_asc' | 'price_desc' | 'priority'

export type ViewTab = 'wishlist' | 'purchased'

export interface WishlistItem {
  id: string
  owner: OwnerSide
  title: string
  price: number | null
  buy_url: string | null
  priority: PriorityLevel
  notes: string | null
  image_url: string
  image_path: string | null
  is_purchased: boolean
  purchased_at: string | null
  created_at: string
  updated_at: string
}

export interface CreateWishlistItemInput {
  owner: OwnerSide
  title: string
  price: number | null
  buy_url: string | null
  priority: PriorityLevel
  notes: string | null
  imageFile: File
}

export interface UpdateWishlistItemInput {
  title: string
  price: number | null
  buy_url: string | null
  priority: PriorityLevel
  notes: string | null
  imageFile?: File | null
}

export interface PriorityMeta {
  value: PriorityLevel
  label: string
  shortLabel: string
  rank: number
}

export interface UniverseConfig {
  id: OwnerSide
  tabName: string
  shortTag: string
  heroTitle: string
  heroSubtitle: string
  addLabel: string
  wishlistTabLabel: string
  purchasedTabLabel: string
  purchasedActionLabel: string
  unpurchasedActionLabel: string
  purchasedStamp: string
  emptyWishlistTitle: string
  emptyWishlistDesc: string
  emptyPurchasedTitle: string
  emptyPurchasedDesc: string
  themeColor: string
  priorities: Record<PriorityLevel, PriorityMeta>
}
