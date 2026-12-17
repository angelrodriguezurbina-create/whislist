import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'

function loadEnvFile() {
  const envPath = resolve(process.cwd(), '.env')
  if (!existsSync(envPath)) {
    return {}
  }
  const raw = readFileSync(envPath, 'utf8')
  const parsed = {}
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex === -1) continue
    const key = trimmed.slice(0, eqIndex).trim()
    let val = trimmed.slice(eqIndex + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    parsed[key] = val
  }
  return parsed
}

const fileEnv = loadEnvFile()
const url = (process.env.VITE_SUPABASE_URL || fileEnv.VITE_SUPABASE_URL || '').trim()
const key = (process.env.VITE_SUPABASE_ANON_KEY || fileEnv.VITE_SUPABASE_ANON_KEY || '').trim()

console.log('\n=== WISHLIST 24/7 — Verificación de Supabase ===\n')

if (!url || !key || url.includes('tu-proyecto') || key.includes('tu-anon')) {
  console.error('❌ Faltan credenciales válidas en .env')
  console.error('   Crea el archivo .env en la raíz con:')
  console.error('   VITE_SUPABASE_URL=https://xxxx.supabase.co')
  console.error('   VITE_SUPABASE_ANON_KEY=tu_clave_publica_anon\n')
  process.exit(1)
}

console.log(`• URL detectada: ${url}`)

const supabase = createClient(url, key)
let hasErrors = false

// 1. Verificar tabla wishlist_items
const { data: rows, error: tableError } = await supabase
  .from('wishlist_items')
  .select('id')
  .limit(1)

if (tableError) {
  hasErrors = true
  console.error(`❌ Tabla public.wishlist_items: ${tableError.message || tableError.code || 'Error de acceso'}`)
  if (tableError.hint) {
    console.error(`   Sugerencia: ${tableError.hint}`)
  }
  console.error('   → Ejecuta supabase/schema.sql en Supabase > SQL Editor.')
} else {
  console.log(`✅ Tabla public.wishlist_items conectada correctamente (${rows?.length ?? 0} fila(s) de muestra).`)
}

// 2. Verificar bucket de Storage wishlist-images
const { data: files, error: bucketError } = await supabase.storage
  .from('wishlist-images')
  .list('', { limit: 1 })

if (bucketError) {
  hasErrors = true
  console.error(`❌ Bucket wishlist-images: ${bucketError.message}`)
  console.error('   → Verifica que supabase/schema.sql haya creado el bucket y sus políticas.')
} else {
  console.log(`✅ Bucket wishlist-images accesible correctamente (${files?.length ?? 0} elementos listados en raíz).`)
}

if (hasErrors) {
  console.log('\n⚠️  Corrige los puntos anteriores y vuelve a ejecutar: npm run check:supabase\n')
  process.exit(1)
}

console.log('\n🚀 ¡Todo listo! Supabase Database + Storage están conectados y funcionando.')
console.log('   Ahora puedes probar con "npm run dev" (verás el badge LIVE) y hacer deploy en Vercel.\n')
