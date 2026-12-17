import type { WishlistItem } from '../types/wishlist'
import { SEED_ITEMS } from './seedData'

const DB_NAME = 'wishlist_24_7_db'
const DB_VERSION = 1
const STORE_ITEMS = 'items'
const META_SEEDED_KEY = 'wishlist_24_7_seeded_v1'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_ITEMS)) {
        const store = db.createObjectStore(STORE_ITEMS, { keyPath: 'id' })
        store.createIndex('owner', 'owner', { unique: false })
        store.createIndex('created_at', 'created_at', { unique: false })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function runTx<T>(
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ITEMS, mode)
    const store = tx.objectStore(STORE_ITEMS)
    const req = executor(store)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
    tx.oncomplete = () => db.close()
    tx.onerror = () => {
      db.close()
      reject(tx.error)
    }
  })
}

export async function ensureLocalSeed(): Promise<void> {
  if (localStorage.getItem(META_SEEDED_KEY) === 'true') return

  const existing = await idbGetAllItems()
  if (existing.length === 0) {
    const db = await openDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ITEMS, 'readwrite')
      const store = tx.objectStore(STORE_ITEMS)
      for (const item of SEED_ITEMS) {
        store.put(item)
      }
      tx.oncomplete = () => {
        db.close()
        resolve()
      }
      tx.onerror = () => {
        db.close()
        reject(tx.error)
      }
    })
  }
  localStorage.setItem(META_SEEDED_KEY, 'true')
}

export async function idbGetAllItems(): Promise<WishlistItem[]> {
  const items = await runTx<WishlistItem[]>('readonly', (store) => store.getAll())
  return items.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  )
}

export async function idbPutItem(item: WishlistItem): Promise<WishlistItem> {
  await runTx('readwrite', (store) => store.put(item))
  return item
}

export async function idbDeleteItem(id: string): Promise<void> {
  await runTx('readwrite', (store) => store.delete(id))
}

export async function idbResetDemoData(): Promise<WishlistItem[]> {
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_ITEMS, 'readwrite')
    const store = tx.objectStore(STORE_ITEMS)
    store.clear()
    for (const item of SEED_ITEMS) {
      store.put(item)
    }
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error)
    }
  })
  localStorage.setItem(META_SEEDED_KEY, 'true')
  return idbGetAllItems()
}
