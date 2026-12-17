-- ============================================================
-- WISHLIST 24/7 — Esquema SQL para Supabase (Database + Storage)
-- Pega y ejecuta este script en Supabase > SQL Editor
-- ============================================================

-- 1. Tabla principal de deseos
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  owner text not null check (owner in ('ella', 'el')),
  title text not null,
  price numeric(12, 2),
  buy_url text,
  priority text not null check (priority in ('low', 'medium', 'high')) default 'medium',
  notes text,
  image_url text not null,
  image_path text,
  is_purchased boolean not null default false,
  purchased_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índices para filtros y ordenamiento rápido
create index if not exists idx_wishlist_owner_purchased
  on public.wishlist_items (owner, is_purchased, created_at desc);

-- Trigger para actualizar updated_at automáticamente
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_wishlist_updated_at on public.wishlist_items;
create trigger trg_wishlist_updated_at
  before update on public.wishlist_items
  for each row execute function public.set_updated_at();

-- 2. Seguridad (RLS) y permisos para el rol anon / authenticated
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.wishlist_items to anon, authenticated;

alter table public.wishlist_items enable row level security;

drop policy if exists "Permitir lectura a todos" on public.wishlist_items;
create policy "Permitir lectura a todos"
  on public.wishlist_items for select
  using (true);

drop policy if exists "Permitir insertar a todos" on public.wishlist_items;
create policy "Permitir insertar a todos"
  on public.wishlist_items for insert
  with check (true);

drop policy if exists "Permitir actualizar a todos" on public.wishlist_items;
create policy "Permitir actualizar a todos"
  on public.wishlist_items for update
  using (true)
  with check (true);

drop policy if exists "Permitir eliminar a todos" on public.wishlist_items;
create policy "Permitir eliminar a todos"
  on public.wishlist_items for delete
  using (true);

-- 3. Habilitar Realtime en la tabla (idempotente: seguro de ejecutar varias veces)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'wishlist_items'
  ) then
    alter publication supabase_realtime add table public.wishlist_items;
  end if;
end $$;

-- 4. Bucket de Storage para las fotos (público para lectura)
insert into storage.buckets (id, name, public)
values ('wishlist-images', 'wishlist-images', true)
on conflict (id) do update set public = true;

-- Políticas de Storage para subir, ver y eliminar fotos
drop policy if exists "Imagenes publicas lectura" on storage.objects;
create policy "Imagenes publicas lectura"
  on storage.objects for select
  using (bucket_id = 'wishlist-images');

drop policy if exists "Imagenes subir" on storage.objects;
create policy "Imagenes subir"
  on storage.objects for insert
  with check (bucket_id = 'wishlist-images');

drop policy if exists "Imagenes eliminar" on storage.objects;
create policy "Imagenes eliminar"
  on storage.objects for delete
  using (bucket_id = 'wishlist-images');
