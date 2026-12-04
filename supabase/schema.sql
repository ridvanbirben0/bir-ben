-- Bir Ben: kullanıcı başına tek satır uygulama durumu
create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;

create policy "kendi verimi okurum" on public.user_state
  for select using (auth.uid() = user_id);
create policy "kendi verimi eklerim" on public.user_state
  for insert with check (auth.uid() = user_id);
create policy "kendi verimi güncellerim" on public.user_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "kendi verimi silerim" on public.user_state
  for delete using (auth.uid() = user_id);

-- Yeni Supabase projelerinde tablolar Data API'ye otomatik açılmıyor; yetkiyi elle ver
grant select, insert, update, delete on public.user_state to authenticated;
