# WISHLIST 24/7 — Nuestros Antojos

Aplicación web interactiva **Mobile-First** de Wishlist para pareja con **dos universos visuales completamente distintos** en una sola app:

- **Lado de Ella (Aesthetic Rosa / Soft Glow):** `#FFF0F5`, tarjetas blanco perlado `#F8BBD0`, acentos `#FF4D8D`, tipografía *Playfair Display* + *Plus Jakarta Sans*.
- **Lado de Él (Underground / Streetwear):** `#0A0A0A`, textura de grano tipo fotocopia/concreto, cortes geométricos, barcodes, glitch sutil en hover, acentos `#F23A3A`, tipografía *Anton* + *Syne* + *Space Mono*.

---

## 1. Probar localmente en segundos (Modo Local con IndexedDB)

Sin configurar nada, la app arranca automáticamente en **Modo Local** usando `IndexedDB` con 6 ítems de ejemplo (3 en cada lado) y permite subir tus propias fotos desde el dispositivo inmediatamente.

```bash
npm install
npm run dev
```

Abre la URL que aparece en consola (normalmente `http://localhost:5173`).

---

## 2. Conectar con Supabase (Gratis + Sincronización en Tiempo Real)

Para que ambos puedan subir fotos desde sus celulares y verlas al instante en tiempo real:

### Paso A: Crear el proyecto en Supabase
1. Entra a [supabase.com](https://supabase.com), inicia sesión y crea un proyecto nuevo (plan Free).
2. Espera ~1 minuto a que la base de datos quede lista.

### Paso B: Crear la tabla, políticas y el Bucket de fotos
1. En el menú izquierdo de tu proyecto en Supabase, abre **SQL Editor** → **New query**.
2. Copia y pega todo el contenido del archivo [`supabase/schema.sql`](./supabase/schema.sql).
3. Haz clic en **Run**.

Esto crea automáticamente:
- La tabla `public.wishlist_items` con índices y trigger `updated_at`.
- Las políticas RLS para lectura, inserción, edición y borrado.
- La suscripción a **Supabase Realtime** (`supabase_realtime`).
- El bucket público de Storage `wishlist-images` con sus políticas de subida/lectura/borrado.

### Paso C: Copiar tus credenciales a `.env`
1. En Supabase ve a **Project Settings** → **API** (o **Data API** / **API Keys**).
2. Copia tu **Project URL** y tu clave pública **anon / publishable key**.
3. Duplica `.env.example` como `.env` en la raíz del proyecto y completa:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica
VITE_DEFAULT_CURRENCY=USD
```

*(Puedes cambiar `VITE_DEFAULT_CURRENCY` a `COP`, `MXN`, `EUR`, `ARS`, etc.)*

4. Reinicia `npm run dev`. Verás el indicador **`LIVE`** en el encabezado confirmando conexión en tiempo real.

---

## 3. Publicar gratis en línea (Vercel)

1. Sube este proyecto a un repositorio en **GitHub**.
2. Entra a [vercel.com](https://vercel.com), haz clic en **Add New → Project** e importa tu repositorio.
3. En **Environment Variables**, agrega las mismas variables de tu `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_DEFAULT_CURRENCY`
4. Haz clic en **Deploy**.

¡Listo! Guarda el link en la pantalla de inicio de ambos celulares (*"Agregar a pantalla de inicio"*) para usarla como una app nativa.
