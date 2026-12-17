import type { OwnerSide, PriorityLevel, UniverseConfig } from '../types/wishlist'

export const UNIVERSES: Record<OwnerSide, UniverseConfig> = {
  ella: {
    id: 'ella',
    tabName: 'Ella',
    shortTag: 'Soft Glow',
    heroTitle: 'Nuestros Antojos',
    heroSubtitle: 'Sus favoritos, detallitos y obsesiones del momento',
    addLabel: 'Agregar deseo',
    wishlistTabLabel: 'Por regalar',
    purchasedTabLabel: 'Conseguidos',
    purchasedActionLabel: 'Ya lo tengo · Regalo listo',
    unpurchasedActionLabel: 'Volver a la wishlist',
    purchasedStamp: 'REGALO LISTO 🎀',
    emptyWishlistTitle: 'Aún no hay antojos aquí',
    emptyWishlistDesc: 'Sube una foto de algo que te encante para darle pistas perfectas.',
    emptyPurchasedTitle: 'Todavía sin regalos tachados',
    emptyPurchasedDesc: 'Cuando marquen un deseo como listo, aparecerá guardado en este álbum.',
    themeColor: '#FFF0F5',
    priorities: {
      low: {
        value: 'low',
        label: 'Me encanta ✨',
        shortLabel: 'Me encanta ✨',
        rank: 1,
      },
      medium: {
        value: 'medium',
        label: 'Lo quiero mucho 💕',
        shortLabel: 'Lo quiero 💕',
        rank: 2,
      },
      high: {
        value: 'high',
        label: 'URGENTE 🎀',
        shortLabel: 'URGENTE 🎀',
        rank: 3,
      },
    },
  },
  el: {
    id: 'el',
    tabName: 'Él',
    shortTag: 'Underground',
    heroTitle: 'DROP LIST // 24-7',
    heroSubtitle: 'GRAILS, STREETWEAR & PIEZAS EN LA MIRA',
    addLabel: 'SUBIR DROP',
    wishlistTabLabel: 'EN LA MIRA',
    purchasedTabLabel: 'CONSEGUIDOS',
    purchasedActionLabel: 'YA LO TENGO // REGALO LISTO',
    unpurchasedActionLabel: 'DEVOLVER A LA LISTA',
    purchasedStamp: 'COPPED // LISTO',
    emptyWishlistTitle: 'ARCHIVO VACÍO // 00',
    emptyWishlistDesc: 'SUBE UNA FOTO DE TU PRÓXIMO GRAIL, TENIS O ACCESORIO.',
    emptyPurchasedTitle: 'SIN PIEZAS TACHADAS',
    emptyPurchasedDesc: 'LAS PIEZAS QUE YA SE REGALARON SE ARCHIVAN AQUÍ.',
    themeColor: '#0A0A0A',
    priorities: {
      low: {
        value: 'low',
        label: 'Chill',
        shortLabel: 'CHILL',
        rank: 1,
      },
      medium: {
        value: 'medium',
        label: 'Lo necesito',
        shortLabel: 'LO NECESITO',
        rank: 2,
      },
      high: {
        value: 'high',
        label: 'PRIORIDAD MÁXIMA 🔥',
        shortLabel: 'MÁXIMA 🔥',
        rank: 3,
      },
    },
  },
}

export const PRIORITY_ORDER: PriorityLevel[] = ['low', 'medium', 'high']

const DEFAULT_CURRENCY = (import.meta.env.VITE_DEFAULT_CURRENCY as string | undefined) || 'USD'

export function formatCurrency(amount: number | null): string | null {
  if (amount === null || Number.isNaN(amount)) return null
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: DEFAULT_CURRENCY,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount)
  } catch {
    return `$${amount.toLocaleString('es-CO')}`
  }
}

export function normalizeUrl(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function extractDomain(url: string | null): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    return parsed.hostname.replace(/^www\./i, '')
  } catch {
    return null
  }
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es', {
      day: '2-digit',
      month: 'short',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}
