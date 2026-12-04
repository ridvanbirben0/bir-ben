-- Bir Ben · 2. adım: bildirimler + Instagram tetikleyicisi
-- Bu tablolara uygulama doğrudan erişmez; sadece "birben" sunucu fonksiyonu (service_role) erişir.

create table if not exists public.push_subs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique,
  sub jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.push_queue (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  send_at timestamptz not null,
  title text not null,
  body text not null default '',
  tag text,
  sent boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists push_queue_due on public.push_queue (sent, send_at);

create table if not exists public.notif_log (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  day date not null,
  primary key (user_id, kind, day)
);

create table if not exists public.app_secrets (
  key text primary key,
  value jsonb not null
);

alter table public.push_subs enable row level security;
alter table public.push_queue enable row level security;
alter table public.notif_log enable row level security;
alter table public.app_secrets enable row level security;

revoke all on public.push_subs, public.push_queue, public.notif_log, public.app_secrets from anon, authenticated;
grant all on public.push_subs, public.push_queue, public.notif_log, public.app_secrets, public.user_state to service_role;

-- Zamanlayıcı: her dakika fonksiyonu çağır
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'birben-tick',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://nptioymnhqhjahztagzz.supabase.co/functions/v1/birben?a=tick',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron', coalesce((select value #>> '{}' from public.app_secrets where key = 'cron'), 'yok')
    ),
    body := '{}'::jsonb
  );
  $$
);
