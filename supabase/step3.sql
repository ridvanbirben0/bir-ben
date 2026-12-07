-- Bir Ben · 3. adım: Kestirme olay kutusu (uyku: yattım / uyandım)
-- Uygulama doğrudan erişmez; sadece "birben" sunucu fonksiyonu (service_role) erişir.
create table if not exists public.inbox (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  at timestamptz not null default now()
);
create index if not exists inbox_user on public.inbox (user_id, at);
alter table public.inbox enable row level security;
