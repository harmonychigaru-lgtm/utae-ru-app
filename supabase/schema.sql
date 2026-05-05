-- my-song-app: Supabase 初期スキーマ
-- Supabase Dashboard → SQL Editor でこのファイル全文を貼り付けて実行してください。

-- 既存ユーザーがいる場合でも安全に再実行できるよう、冪等に近づけています。

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles（auth.users と 1:1。公開ページ /p/[slug] の slug はここ）
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  public_slug text not null,
  created_at timestamptz not null default now(),
  constraint profiles_public_slug_key unique (public_slug)
);

create index if not exists profiles_public_slug_idx on public.profiles (public_slug);

-- ---------------------------------------------------------------------------
-- songs
-- ---------------------------------------------------------------------------
create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  artist text not null,
  genre text not null,
  key_shift integer not null default 0,
  accompaniment_url_1 text not null default '',
  accompaniment_url_2 text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists songs_user_id_created_at_idx
  on public.songs (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 新規サインアップ時に profile を自動作成（公開 slug を一意に付与）
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, public_slug)
  values (
    new.id,
    'p-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- トリガー導入前に既に存在するユーザー用（profile が無い auth ユーザーのみ）
insert into public.profiles (id, public_slug)
select
  u.id,
  'p-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.songs enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "songs_select_own" on public.songs;
create policy "songs_select_own"
  on public.songs for select
  using (auth.uid() = user_id);

drop policy if exists "songs_insert_own" on public.songs;
create policy "songs_insert_own"
  on public.songs for insert
  with check (auth.uid() = user_id);

drop policy if exists "songs_update_own" on public.songs;
create policy "songs_update_own"
  on public.songs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "songs_delete_own" on public.songs;
create policy "songs_delete_own"
  on public.songs for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- API 経由でログインユーザーが読み書きできるようにする
-- ---------------------------------------------------------------------------
grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.songs to authenticated;
