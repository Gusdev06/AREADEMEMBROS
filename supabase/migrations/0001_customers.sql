-- Customers populated by the Cartpanda webhook.
-- One row per email; product_ids accumulates across orders
-- (main product + orderbumps arrive as separate webhook calls).
-- Cartpanda product IDs in use:
--   29554348 — Produto principal (300 Prompts)
--   29554843 — Orderbump: Guía de consistencia facial (desbloqueia aula 3)
--   29554987 — Orderbump: Voz natural (desbloqueia aula 6)

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  cartpanda_customer_id text,
  product_ids text[] not null default '{}',
  variant_ids text[] not null default '{}',
  order_ids text[] not null default '{}',
  last_event text,
  raw_payloads jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customers_email_idx on public.customers (lower(email));

-- Helper to lowercase emails before any read/write.
create or replace function public.normalize_customer_email()
returns trigger
language plpgsql
as $$
begin
  new.email := lower(new.email);
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists customers_normalize_email on public.customers;
create trigger customers_normalize_email
before insert or update on public.customers
for each row execute function public.normalize_customer_email();

-- Lock the table down. Only the service role (used by the webhook + server
-- code on the Next.js server) can read or write. Browser anon key has no
-- access — that's intentional, we never read customers from the client.
alter table public.customers enable row level security;

drop policy if exists "customers_no_anon" on public.customers;
create policy "customers_no_anon" on public.customers
  for all to anon, authenticated using (false) with check (false);
