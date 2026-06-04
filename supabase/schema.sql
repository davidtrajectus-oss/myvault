-- ================================================================
-- MyVault — Database Schema
-- Run this in the Supabase SQL Editor
-- ================================================================

-- ─── EXTENSIONS ──────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── TYPES ───────────────────────────────────────────────────
create type user_mode         as enum ('junior', 'pro');
create type vault_type        as enum ('personal', 'business');
create type transaction_type  as enum ('income', 'expense');
create type insight_severity  as enum ('info', 'warning', 'alert');

-- ─── TABLES ──────────────────────────────────────────────────

-- users (extends auth.users)
create table public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text        not null,
  age         integer     not null check (age >= 13 and age <= 100),
  mode        user_mode   not null default 'junior',
  created_at  timestamptz not null default now()
);

-- vaults (bolsillos)
create table public.vaults (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid        not null references public.users(id) on delete cascade,
  name        text        not null,
  type        vault_type  not null,
  color       text        not null default '#7C3AED',
  icon        text        not null default 'Wallet',
  is_archived boolean     not null default false,
  created_at  timestamptz not null default now()
);

create index idx_vaults_user_id on public.vaults(user_id);

-- transactions
create table public.transactions (
  id          uuid primary key default uuid_generate_v4(),
  vault_id    uuid             not null references public.vaults(id) on delete cascade,
  user_id     uuid             not null references public.users(id) on delete cascade,
  type        transaction_type not null,
  amount      numeric(10, 2)   not null check (amount > 0),
  category    text             not null,
  description text,
  date        date             not null default current_date,
  created_at  timestamptz      not null default now()
);

create index idx_transactions_user_id  on public.transactions(user_id);
create index idx_transactions_vault_id on public.transactions(vault_id);
create index idx_transactions_date     on public.transactions(date desc);

-- categories
create table public.categories (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid    not null references public.users(id) on delete cascade,
  vault_id    uuid    references public.vaults(id) on delete cascade,
  name        text    not null,
  icon        text    not null default 'Tag',
  color       text    not null default '#7C3AED',
  is_default  boolean not null default false
);

create index idx_categories_user_id on public.categories(user_id);

-- insights
create table public.insights (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid             not null references public.users(id) on delete cascade,
  type        text             not null,
  message     text             not null,
  severity    insight_severity not null default 'info',
  is_read     boolean          not null default false,
  created_at  timestamptz      not null default now()
);

create index idx_insights_user_id on public.insights(user_id);
create index idx_insights_is_read on public.insights(user_id, is_read);

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────

alter table public.users        enable row level security;
alter table public.vaults       enable row level security;
alter table public.transactions enable row level security;
alter table public.categories   enable row level security;
alter table public.insights     enable row level security;

-- users
create policy "users: own row only"
  on public.users for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- vaults
create policy "vaults: own rows only"
  on public.vaults for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- transactions
create policy "transactions: own rows only"
  on public.transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- categories
create policy "categories: own rows only"
  on public.categories for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- insights
create policy "insights: own rows only"
  on public.insights for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─── DEFAULT CATEGORIES (via trigger) ────────────────────────

create or replace function public.create_default_categories()
returns trigger language plpgsql security definer as $$
begin
  insert into public.categories (user_id, vault_id, name, icon, color, is_default) values
    (new.id, null, 'Comida',        'UtensilsCrossed', '#F59E0B', true),
    (new.id, null, 'Transporte',    'Car',             '#3B82F6', true),
    (new.id, null, 'Ocio',          'Gamepad2',        '#8B5CF6', true),
    (new.id, null, 'Salud',         'Heart',           '#EF4444', true),
    (new.id, null, 'Ropa',          'ShoppingBag',     '#EC4899', true),
    (new.id, null, 'Suscripciones', 'CreditCard',      '#6366F1', true),
    (new.id, null, 'Ingresos',      'TrendingUp',      '#22C55E', true),
    (new.id, null, 'Nómina',        'Briefcase',       '#14B8A6', true),
    (new.id, null, 'Clientes',      'Users',           '#F97316', true),
    (new.id, null, 'Inversión',     'BarChart2',       '#A78BFA', true),
    (new.id, null, 'Impuestos',     'FileText',        '#64748B', true),
    (new.id, null, 'Otros',         'MoreHorizontal',  '#94A3B8', true);
  return new;
end;
$$;

create trigger on_user_created
  after insert on public.users
  for each row execute procedure public.create_default_categories();

-- ─── HELPER: GET USER MODE ────────────────────────────────────

create or replace function public.get_user_mode(p_user_id uuid)
returns user_mode language sql stable security definer as $$
  select mode from public.users where id = p_user_id;
$$;
