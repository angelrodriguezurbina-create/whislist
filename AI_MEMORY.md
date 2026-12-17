# AI_MEMORY — WISHLIST 24/7 (Nuestros Antojos)

> **Propósito de este archivo:** Memoria persistente del proyecto y resumen estructurado de toda la conversación de diseño, arquitectura, decisiones técnicas, verificación y próximos pasos. Cualquier agente de IA o desarrollador puede leer este archivo para retomar el trabajo con contexto completo.

---

## 1. Resumen del Proyecto

- **Nombre:** WISHLIST 24/7 — Nuestros Antojos
- **Objetivo:** Aplicación web interactiva **Mobile-First** tipo "Wishlist de Pareja" donde ambos pueden subir fotos desde sus celulares de las cosas que quieren recibir de regalo, filtrar por prioridad/precio, abrir links de compra y marcar regalos como conseguidos.
- **Repositorio GitHub:** https://github.com/angelrodriguezurbina-create/whislist
- **Rama principal:** `main`
- **Stack técnico:**
  - React 19 + TypeScript + Vite 6
  - Tailwind CSS v4 (`@tailwindcss/vite`)
  - Framer Motion (transiciones de universo, `layoutId` switcher, modales tipo bottom-sheet)
  - Lucide React (iconografía)
  - `@supabase/supabase-js` (Base de datos Postgres, Storage de fotos y Realtime)
  - IndexedDB nativo (fallback automático local sin dependencias extra)

---

## 2. Concepto Visual — Dos Universos en una Sola Web

La app cuenta con un **Split Switcher animado** en el header que transforma colores, tipografías, texturas, bordes, microcopy y micro-interacciones al instante:

### Lado de Ella (`owner: 'ella'` — Aesthetic Rosa / Soft Glow)
- **Paleta:**
  - Fondo: `#FFF0F5` con halos radiales suaves (`ella-bg-aura`) y destellos flotantes (`SparkleDot`)
  - Tarjetas: blanco perlado (`#FFFFFF` → `#FFFBFD`), borde `#F8BBD0`, `rounded-[26px]`
  - Acento: `#FF4D8D` (rosa fucsia/chicle)
  - Texto: `#3D1A28` (vino oscuro/carbón) y secundario `#8C5A6E`
- **Tipografía:** `Playfair Display` (títulos editoriales) + `Plus Jakarta Sans` (UI limpia y redondeada)
- **Prioridades:** `Me encanta ✨` (`low`), `Lo quiero mucho 💕` (`medium`), `URGENTE 🎀` (`high`)
- **Sello de conseguido:** `REGALO LISTO 🎀`

### Lado de Él (`owner: 'el'` — Flow Underground / Streetwear)
- **Paleta:**
  - Fondo: `#0A0A0A` mate profundo con cuadrícula técnica sutil y textura SVG de grano/ruido tipo fotocopia (`el-grain-overlay`), `color-scheme: dark`
  - Superficies: `#141414` con bordes `#262626`, cortes diagonales *chamfer* (`el-chamfer`), sombra dura roja en hover (`5px 5px 0px #F23A3A`)
  - Acento: `#F23A3A` (rojo intenso)
  - Texto: `#E8E5DF` (hueso/blanco sucio) y secundario `#8E8A82`
- **Tipografía:** `Anton` (display pesado en mayúsculas) + `Syne` (headings) + `Space Mono` (precios, fechas, códigos y etiquetas técnicas)
- **Detalles:** Etiquetas tipo *barcode* vectoriales (`BarcodeStrip`), efecto *glitch* sutil en hover (`el-glitch-target`)
- **Prioridades:** `Chill` (`low`), `Lo necesito` (`medium`), `PRIORIDAD MÁXIMA 🔥` (`high`)
- **Sello de conseguido:** `COPPED // LISTO`

---

## 3. Funcionalidades Implementadas

1. **Galería Masonry / Pinterest responsiva:** `columns-2` en móvil, `md:columns-3` en escritorio y expansión automática a `xl:columns-4` cuando hay 4 o más ítems visibles. Respeta proporciones verticales y cuadradas sin recortes forzados.
2. **Modal `+ Agregar` / `Editar`** (`src/components/ItemFormModal.tsx`):
   - Subida de foto por selector de archivo o drag-and-drop con vista previa inmediata.
   - Compresión y redimensionamiento automático en cliente a WebP (`maxDimension: 1400px`, `quality: 0.84` en `src/lib/imageUtils.ts`) para ahorrar almacenamiento y subir rápido desde celular.
   - Campos: Nombre del producto (obligatorio), Precio aproximado (opcional, formato moneda configurable con `VITE_DEFAULT_CURRENCY`), Link de compra (opcional, normaliza `https://`), Selector visual de prioridad, Notas extra (talla, color, referencia).
3. **Detalle del ítem y gestión** (`src/components/ItemDetailModal.tsx`):
   - Foto ampliada, información completa, botón directo a la tienda con dominio extraído, edición, eliminación con confirmación en 2 toques (sin `window.confirm`), y botón **"Ya lo tengo / Regalo listo"** para mover entre **Por regalar** y **Conseguidos**.
4. **Filtros rápidos** (`src/components/FilterBar.tsx`):
   - Pestañas `Por regalar` / `Conseguidos` con contadores en vivo.
   - Chips de filtro por prioridad, buscador por texto (título y notas) y ordenamiento (más recientes, mayor prioridad, menor precio, mayor precio).
5. **Persistencia híbrida automática** (`src/lib/wishlistService.ts`):
   - Si `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` están configurados en `.env`, activa modo **`LIVE`** con Supabase Database + Storage + Realtime (`postgres_changes`).
   - Si no hay credenciales, activa modo **`LOCAL`** con IndexedDB (`src/lib/idbStorage.ts`) precargado con 6 ítems curados y 6 fotografías editoriales generadas en `public/samples/`.

---

## 4. Mapa de Archivos Clave

```text
├── index.html                        # Google Fonts + meta theme-color dinámico + favicon dual
├── package.json                      # Scripts dev, build, preview y check:supabase
├── vercel.json                       # Rewrites SPA y cache de assets para Vercel
├── .env.example                      # Plantilla de variables de entorno
├── supabase/
│   └── schema.sql                    # SQL idempotente: tabla, índices, RLS, Realtime y bucket Storage
├── scripts/
│   └── check-supabase.mjs            # Script CLI para verificar conexión real a tabla y bucket
├── public/
│   ├── favicon.svg                   # Icono partido Rosa / Underground
│   └── samples/                      # 6 fotos editoriales generadas (3 Ella + 3 Él)
└── src/
    ├── App.tsx                       # Estado principal, switch de universo, filtros, Masonry y FAB móvil
    ├── index.css                     # Estilos de ambos universos, grain SVG, chamfer y glitch
    ├── types/wishlist.ts             # Tipos TypeScript del dominio
    ├── lib/
    │   ├── universes.ts              # Configuración de textos, prioridades, monedas y URLs por lado
    │   ├── supabaseClient.ts         # Inicialización condicional del cliente Supabase
    │   ├── idbStorage.ts             # Persistencia local en IndexedDB + seed inicial
    │   ├── imageUtils.ts             # Compresión WebP en canvas antes de guardar/subir
    │   ├── seedData.ts               # 6 ítems de ejemplo (3 Ella / 3 Él)
    │   └── wishlistService.ts        # Fachada unificada CRUD + Storage + Realtime
    └── components/
        ├── UniverseHeader.tsx        # Header sticky + Split Switcher animado + indicador LIVE/LOCAL
        ├── UniverseDecorations.tsx   # Capas de ambiente, destellos y código de barras SVG
        ├── FilterBar.tsx             # Pestañas, buscador, ordenamiento y chips de prioridad
        ├── WishlistCard.tsx          # Tarjeta Masonry adaptada a cada universo
        ├── ItemFormModal.tsx         # Modal/bottom-sheet para crear y editar deseos
        ├── ItemDetailModal.tsx       # Vista ampliada con gestión completa
        └── ToastBanner.tsx           # Notificaciones flotantes temáticas
```

---

## 5. Esquema de Base de Datos (Supabase)

- **Tabla:** `public.wishlist_items`
  - `id` (`uuid`, PK, `gen_random_uuid()`)
  - `owner` (`text`, `'ella' | 'el'`)
  - `title` (`text`, not null)
  - `price` (`numeric(12, 2)`, nullable)
  - `buy_url` (`text`, nullable)
  - `priority` (`text`, `'low' | 'medium' | 'high'`)
  - `notes` (`text`, nullable)
  - `image_url` (`text`, not null)
  - `image_path` (`text`, nullable — ruta en Storage para limpieza al borrar/reemplazar)
  - `is_purchased` (`boolean`, default `false`)
  - `purchased_at` (`timestamptz`, nullable)
  - `created_at`, `updated_at` (`timestamptz`)
- **Bucket Storage:** `wishlist-images` (público en lectura, políticas abiertas de insert/select/delete para la pareja).
- **Realtime:** `public.wishlist_items` añadida a la publicación `supabase_realtime`.

---

## 6. Historial Cronológico de la Conversación

1. **Prompt inicial (Creación completa):**
   - El usuario solicitó diseñar y construir una app web "Wishlist de Pareja" con dos mundos visuales contrastantes (Ella: Aesthetic Rosa / Soft Glow; Él: Underground / Streetwear), galería Masonry, modal de subida con compresión/preview, vista detalle con estado "Conseguidos", filtros, arquitectura Supabase + fallback IndexedDB y `README.md`.
   - Se generó el proyecto React + Vite + Tailwind v4 + Framer Motion + Lucide + Supabase.
   - Se generaron 6 fotografías editoriales de producto (3 para Ella y 3 para Él) y se guardaron en `public/samples/`.
   - Se corrigieron tipos de `vite-env.d.ts` y narrowing de `supabase`, logrando `npm run build` limpio.
   - Se realizó verificación visual e interactiva en navegador real (`http://localhost:5173`): 0 errores de consola, 0 recursos fallidos, ambos universos probados, flujo completo de detalle → Conseguidos → restaurar, modal de creación y vista móvil `390×844` sin desbordamiento horizontal.
   - Se aplicaron mejoras visuales detectadas en QA: columnas adaptativas `md:columns-3` / `xl:columns-4` según cantidad de ítems, scrollbar oscuro en modo Underground (`color-scheme: dark`), compactación del modal de creación y ajuste de etiquetas en móvil.
2. **Publicación en GitHub:**
   - Se inicializó Git en rama `main` (commit `5ab7da1`, 36 archivos sin `node_modules` ni `dist`) y posteriormente se migró el remoto `origin` a `https://github.com/angelrodriguezurbina-create/whislist.git`.
3. **Preparación para Supabase + Deploy en Vercel + AI Memory (fase actual):**
   - El usuario solicitó organizar la conexión con Supabase para dejar la base de datos lista antes del deploy en Vercel, y agregar esta memoria de IA (`AI_MEMORY.md`).
   - Se añadió `AI_MEMORY.md`, `vercel.json`, `scripts/check-supabase.mjs` (`npm run check:supabase`) y se hizo idempotente `supabase/schema.sql`.

---

## 7. Estado Actual y Próximos Pasos

- [x] Frontend completo y verificado en escritorio y móvil
- [x] Código subido a GitHub (`angelrodriguezurbina-create/whislist`)
- [x] `AI_MEMORY.md`, `vercel.json`, `supabase/schema.sql` idempotente y script `npm run check:supabase`
- [x] Crear proyecto en Supabase y ejecutar `supabase/schema.sql` en SQL Editor (`GRANT` + RLS + Realtime + Storage)
- [x] Crear `.env` local con `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y `VITE_DEFAULT_CURRENCY=COP` y validar con `npm run check:supabase` (OK)
- [ ] Importar repositorio en Vercel, configurar las mismas 3 variables de entorno y hacer Deploy
