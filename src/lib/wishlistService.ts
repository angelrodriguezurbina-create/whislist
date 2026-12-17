import type {
  CreateWishlistItemInput,
  UpdateWishlistItemInput,
  WishlistItem,
} from '../types/wishlist'
import {
  ensureLocalSeed,
  idbDeleteItem,
  idbGetAllItems,
  idbPutItem,
  idbResetDemoData,
} from './idbStorage'
import { compressImage } from './imageUtils'
import {
  isSupabaseConfigured,
  supabase,
  WISHLIST_BUCKET,
  WISHLIST_TABLE,
} from './supabaseClient'
import { normalizeUrl } from './universes'

export type PersistenceMode = 'supabase' | 'local'

export function getPersistenceMode(): PersistenceMode {
  return isSupabaseConfigured && supabase ? 'supabase' : 'local'
}

export async function fetchAllWishlistItems(): Promise<WishlistItem[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(WISHLIST_TABLE)
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw new Error(`Error al cargar deseos: ${error.message}`)
    return (data ?? []) as WishlistItem[]
  }

  await ensureLocalSeed()
  return idbGetAllItems()
}

export async function createWishlistItem(
  input: CreateWishlistItemInput,
): Promise<WishlistItem> {
  const compressed = await compressImage(input.imageFile)
  const cleanUrl = normalizeUrl(input.buy_url)
  const cleanNotes = input.notes?.trim() || null
  const cleanTitle = input.title.trim()

  if (isSupabaseConfigured && supabase) {
    const fileId = crypto.randomUUID()
    const path = `${input.owner}/${fileId}.${compressed.extension}`

    const { error: uploadError } = await supabase.storage
      .from(WISHLIST_BUCKET)
      .upload(path, compressed.blob, {
        contentType: compressed.blob.type || 'image/webp',
        cacheControl: '31536000',
        upsert: false,
      })

    if (uploadError) {
      throw new Error(`No se pudo subir la imagen: ${uploadError.message}`)
    }

    const { data: publicData } = supabase.storage
      .from(WISHLIST_BUCKET)
      .getPublicUrl(path)

    const { data, error } = await supabase
      .from(WISHLIST_TABLE)
      .insert({
        owner: input.owner,
        title: cleanTitle,
        price: input.price,
        buy_url: cleanUrl,
        priority: input.priority,
        notes: cleanNotes,
        image_url: publicData.publicUrl,
        image_path: path,
        is_purchased: false,
      })
      .select()
      .single()

    if (error) {
      await supabase.storage.from(WISHLIST_BUCKET).remove([path])
      throw new Error(`No se pudo guardar el deseo: ${error.message}`)
    }

    return data as WishlistItem
  }

  const nowIso = new Date().toISOString()
  const newItem: WishlistItem = {
    id: crypto.randomUUID(),
    owner: input.owner,
    title: cleanTitle,
    price: input.price,
    buy_url: cleanUrl,
    priority: input.priority,
    notes: cleanNotes,
    image_url: compressed.dataUrl,
    image_path: null,
    is_purchased: false,
    purchased_at: null,
    created_at: nowIso,
    updated_at: nowIso,
  }

  return idbPutItem(newItem)
}

export async function updateWishlistItem(
  existing: WishlistItem,
  updates: UpdateWishlistItemInput,
): Promise<WishlistItem> {
  const cleanUrl = normalizeUrl(updates.buy_url)
  const cleanNotes = updates.notes?.trim() || null
  const cleanTitle = updates.title.trim()

  let nextImageUrl = existing.image_url
  let nextImagePath = existing.image_path
  let oldPathToDelete: string | null = null

  if (updates.imageFile) {
    const compressed = await compressImage(updates.imageFile)
    if (isSupabaseConfigured && supabase) {
      const fileId = crypto.randomUUID()
      const newPath = `${existing.owner}/${fileId}.${compressed.extension}`
      const { error: uploadError } = await supabase.storage
        .from(WISHLIST_BUCKET)
        .upload(newPath, compressed.blob, {
          contentType: compressed.blob.type || 'image/webp',
          cacheControl: '31536000',
          upsert: false,
        })

      if (uploadError) {
        throw new Error(`No se pudo actualizar la foto: ${uploadError.message}`)
      }

      const { data: publicData } = supabase.storage
        .from(WISHLIST_BUCKET)
        .getPublicUrl(newPath)

      nextImageUrl = publicData.publicUrl
      oldPathToDelete = existing.image_path
      nextImagePath = newPath
    } else {
      nextImageUrl = compressed.dataUrl
    }
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(WISHLIST_TABLE)
      .update({
        title: cleanTitle,
        price: updates.price,
        buy_url: cleanUrl,
        priority: updates.priority,
        notes: cleanNotes,
        image_url: nextImageUrl,
        image_path: nextImagePath,
      })
      .eq('id', existing.id)
      .select()
      .single()

    if (error) {
      throw new Error(`No se pudo editar el deseo: ${error.message}`)
    }

    if (oldPathToDelete) {
      await supabase.storage.from(WISHLIST_BUCKET).remove([oldPathToDelete])
    }

    return data as WishlistItem
  }

  const updated: WishlistItem = {
    ...existing,
    title: cleanTitle,
    price: updates.price,
    buy_url: cleanUrl,
    priority: updates.priority,
    notes: cleanNotes,
    image_url: nextImageUrl,
    image_path: nextImagePath,
    updated_at: new Date().toISOString(),
  }

  return idbPutItem(updated)
}

export async function togglePurchasedItem(
  item: WishlistItem,
): Promise<WishlistItem> {
  const nextPurchased = !item.is_purchased
  const purchasedAt = nextPurchased ? new Date().toISOString() : null

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(WISHLIST_TABLE)
      .update({
        is_purchased: nextPurchased,
        purchased_at: purchasedAt,
      })
      .eq('id', item.id)
      .select()
      .single()

    if (error) {
      throw new Error(`No se pudo actualizar el estado: ${error.message}`)
    }
    return data as WishlistItem
  }

  const updated: WishlistItem = {
    ...item,
    is_purchased: nextPurchased,
    purchased_at: purchasedAt,
    updated_at: new Date().toISOString(),
  }

  return idbPutItem(updated)
}

export async function deleteWishlistItem(item: WishlistItem): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from(WISHLIST_TABLE)
      .delete()
      .eq('id', item.id)

    if (error) {
      throw new Error(`No se pudo eliminar el deseo: ${error.message}`)
    }

    if (item.image_path) {
      await supabase.storage.from(WISHLIST_BUCKET).remove([item.image_path])
    }
    return
  }

  await idbDeleteItem(item.id)
}

export async function resetLocalDemo(): Promise<WishlistItem[]> {
  return idbResetDemoData()
}

export function subscribeToWishlistChanges(
  onChange: () => void,
): () => void {
  const client = supabase
  if (!isSupabaseConfigured || !client) {
    return () => {}
  }

  const channel = client
    .channel('wishlist-realtime-sync')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: WISHLIST_TABLE,
      },
      () => {
        onChange()
      },
    )
    .subscribe()

  return () => {
    client.removeChannel(channel)
  }
}
