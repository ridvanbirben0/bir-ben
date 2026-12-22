-- Bir Ben · adım 4: haftalık otomatik bulut yedekleri (son 8 hafta saklanır)
create table if not exists public.user_backups (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.user_backups enable row level security;
drop policy if exists "kendi yedeklerim" on public.user_backups;
create policy "kendi yedeklerim" on public.user_backups
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
