-- ============================================================
-- SUPABASE SCHEMA v1 (Postgres) — Unified MVP (AHF_8W + 615)
-- React Web + Supabase first, later React Native hits same DB.
-- Design goal: config/card-driven + low dev load.
-- ============================================================

-- ---------- Extensions ----------
create extension if not exists "uuid-ossp";

-- ---------- Enums ----------
do $$ begin
  create type track_id as enum ('AHF_8W','FIT_615');
exception when duplicate_object then null; end $$;

do $$ begin
  create type goal_type as enum ('lose','maintain','build','reset8');
exception when duplicate_object then null; end $$;

do $$ begin
  create type activity_level as enum ('dorm','active','varsity');
exception when duplicate_object then null; end $$;

do $$ begin
  create type portion_tier as enum ('S','M','L');
exception when duplicate_object then null; end $$;

do $$ begin
  create type card_type as enum ('workout','menu','rule','prompt','movement','bulletin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type meal_window as enum ('morning','midday','snack','evening');
exception when duplicate_object then null; end $$;

do $$ begin
  create type completion_type as enum ('workout','menu','rule','prompt','movement','hydration','checkin','community_post');
exception when duplicate_object then null; end $$;

do $$ begin
  create type night_style as enum ('build','boost','ease');
exception when duplicate_object then null; end $$;

-- ---------- Core: Profiles ----------
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  track track_id not null default 'AHF_8W',
  start_date date not null default (now()::date),

  age int,
  weight_lb numeric(6,2),
  goal goal_type,
  activity activity_level,

  diet_pref text,
  allergies text[] default '{}',

  pack_key text,
  tier portion_tier not null default 'M',

  anchor_am time not null default '06:15',
  anchor_pm time not null default '18:15',
  night night_style not null default 'boost',

  current_week int not null default 1,
  day_index int not null default 0,
  tz text default 'America/Chicago'
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- ---------- Content: Cards ----------
create table if not exists public.cards (
  card_id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  type card_type not null,
  track track_id,
  pack_key text,
  phase_id text,
  week int,
  day_index int,

  meal meal_window,
  slot text,
  title text not null,
  subtitle text,
  notes text,

  payload jsonb not null default '{}'::jsonb,
  tiers jsonb,
  tags text[] default '{}',
  is_active boolean not null default true
);

drop trigger if exists trg_cards_updated_at on public.cards;
create trigger trg_cards_updated_at
before update on public.cards
for each row execute function public.set_updated_at();

create index if not exists idx_cards_lookup
  on public.cards(type, track, pack_key, phase_id, week, day_index, meal, slot);

create index if not exists idx_cards_active on public.cards(is_active);

-- ---------- Plans ----------
create table if not exists public.plans (
  plan_id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  track track_id not null,
  plan_key text not null unique,
  display_name text not null,
  description text,
  is_active boolean not null default true
);

drop trigger if exists trg_plans_updated_at on public.plans;
create trigger trg_plans_updated_at
before update on public.plans
for each row execute function public.set_updated_at();

create table if not exists public.plan_items (
  plan_item_id uuid primary key default uuid_generate_v4(),
  plan_id uuid not null references public.plans(plan_id) on delete cascade,

  track track_id not null,
  week int,
  day_index int,

  slot text not null,
  card_id uuid not null references public.cards(card_id) on delete restrict,

  sort int not null default 0
);

create index if not exists idx_plan_items_lookup
  on public.plan_items(plan_id, track, week, day_index, slot, sort);

-- ---------- Logging: Completion ----------
create table if not exists public.completion_logs (
  completion_id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),

  user_id uuid not null references public.profiles(user_id) on delete cascade,
  type completion_type not null,

  card_id uuid references public.cards(card_id) on delete set null,
  meta jsonb not null default '{}'::jsonb
);

create index if not exists idx_completion_user_day
  on public.completion_logs(user_id, created_at);

create index if not exists idx_completion_user_type
  on public.completion_logs(user_id, type, created_at);

-- ---------- Wins / Streaks ----------
create table if not exists public.daily_wins (
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  day date not null,

  wins jsonb not null default '{}'::jsonb,
  win_count int not null default 0,
  day_complete boolean not null default false,

  points int not null default 0,

  primary key(user_id, day)
);

create table if not exists public.streaks (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  current_streak int not null default 0,
  best_streak int not null default 0,
  last_complete_day date
);

-- ---------- Check-ins (every 5 days) ----------
create table if not exists public.checkins (
  checkin_id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),

  user_id uuid not null references public.profiles(user_id) on delete cascade,

  day date not null default (now()::date),
  energy int,
  sleep int,
  digestion int,
  consistency int,
  weight_lb numeric(6,2),
  obstacle text,
  notes text
);

create index if not exists idx_checkins_user_day on public.checkins(user_id, day);

-- ---------- Community (photo-only board) ----------
create table if not exists public.community_posts (
  post_id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),

  user_id uuid not null references public.profiles(user_id) on delete cascade,
  image_path text not null,
  caption text,
  tags text[] default '{}'
);

create index if not exists idx_community_posts_created on public.community_posts(created_at desc);

-- ---------- Notifications ----------
create table if not exists public.notification_prefs (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  enabled boolean not null default true,
  meal_prompts boolean not null default true,
  weekly_reminders boolean not null default true,
  checkin_reminders boolean not null default true
);

-- ---------- Measurements (Week 1, 4, 8) ----------
create table if not exists public.measurements (
  measurement_id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),

  user_id uuid not null references public.profiles(user_id) on delete cascade,
  week int not null check (week in (1, 4, 8)),

  weight_lb numeric(6,2),
  waist_in numeric(5,2),
  chest_in numeric(5,2),
  arms_in numeric(5,2),
  thighs_in numeric(5,2),
  hips_in numeric(5,2),

  notes text,

  unique(user_id, week)
);

create index if not exists idx_measurements_user on public.measurements(user_id, week);

-- ---------- Seed imports ----------
create table if not exists public.seed_imports (
  seed_id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(user_id) on delete set null,

  name text not null,
  version text,
  payload jsonb not null,
  applied boolean not null default false
);

-- ============================================================
-- RLS (Row Level Security)
-- ============================================================

alter table public.profiles enable row level security;
create policy "profiles_select_own" on public.profiles
for select using (auth.uid() = user_id);
create policy "profiles_update_own" on public.profiles
for update using (auth.uid() = user_id);
create policy "profiles_insert_own" on public.profiles
for insert with check (auth.uid() = user_id);

alter table public.completion_logs enable row level security;
create policy "completion_select_own" on public.completion_logs
for select using (auth.uid() = user_id);
create policy "completion_insert_own" on public.completion_logs
for insert with check (auth.uid() = user_id);

alter table public.daily_wins enable row level security;
create policy "dailywins_select_own" on public.daily_wins
for select using (auth.uid() = user_id);
create policy "dailywins_upsert_own" on public.daily_wins
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table public.streaks enable row level security;
create policy "streaks_select_own" on public.streaks
for select using (auth.uid() = user_id);
create policy "streaks_upsert_own" on public.streaks
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table public.checkins enable row level security;
create policy "checkins_select_own" on public.checkins
for select using (auth.uid() = user_id);
create policy "checkins_insert_own" on public.checkins
for insert with check (auth.uid() = user_id);

alter table public.community_posts enable row level security;
create policy "community_select_all" on public.community_posts
for select using (true);
create policy "community_insert_own" on public.community_posts
for insert with check (auth.uid() = user_id);
create policy "community_delete_own" on public.community_posts
for delete using (auth.uid() = user_id);

alter table public.cards enable row level security;
create policy "cards_read_auth" on public.cards
for select using (auth.role() = 'authenticated' and is_active = true);

alter table public.plans enable row level security;
create policy "plans_read_auth" on public.plans
for select using (auth.role() = 'authenticated' and is_active = true);

alter table public.plan_items enable row level security;
create policy "plan_items_read_auth" on public.plan_items
for select using (auth.role() = 'authenticated');

alter table public.notification_prefs enable row level security;
create policy "notifprefs_select_own" on public.notification_prefs
for select using (auth.uid() = user_id);
create policy "notifprefs_upsert_own" on public.notification_prefs
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table public.measurements enable row level security;
create policy "measurements_select_own" on public.measurements
for select using (auth.uid() = user_id);
create policy "measurements_insert_own" on public.measurements
for insert with check (auth.uid() = user_id);
create policy "measurements_update_own" on public.measurements
for update using (auth.uid() = user_id);

alter table public.seed_imports enable row level security;

-- ============================================================
-- Helper function: get_plan_today
-- ============================================================

create or replace function public.get_plan_today()
returns jsonb
language plpgsql
security definer
as $$
declare
  p public.profiles;
  plan public.plans;
  w int;
  d int;
  result jsonb;
begin
  select * into p from public.profiles where user_id = auth.uid();
  if not found then
    return jsonb_build_object('error','profile_not_found');
  end if;

  if p.track = 'AHF_8W' then
    select * into plan from public.plans where plan_key = 'AHF_MAIN_8W' and is_active = true limit 1;
    w := greatest(1, least(8, p.current_week));
    d := greatest(0, least(6, p.day_index));
  else
    select * into plan from public.plans where plan_key = '615_CORE' and is_active = true limit 1;
    w := p.current_week;
    d := greatest(0, least(6, p.day_index));
  end if;

  if plan.plan_id is null then
    return jsonb_build_object('error','plan_not_configured');
  end if;

  with items as (
    select pi.slot, pi.sort, c.card_id, c.type, c.title, c.subtitle, c.notes,
           c.meal, c.slot as card_slot, c.payload, c.tiers
    from public.plan_items pi
    join public.cards c on c.card_id = pi.card_id
    where pi.plan_id = plan.plan_id
      and (pi.week is null or pi.week = w)
      and (pi.day_index is null or pi.day_index = d)
      and c.is_active = true
    order by pi.slot, pi.sort
  )
  select jsonb_build_object(
    'track', p.track,
    'plan_key', plan.plan_key,
    'week', w,
    'day_index', d,
    'tier', p.tier,
    'anchor_am', p.anchor_am::text,
    'anchor_pm', p.anchor_pm::text,
    'night_style', p.night::text,
    'cards',
      (select jsonb_agg(
        jsonb_build_object(
          'slot', slot,
          'sort', sort,
          'card_id', card_id,
          'type', type,
          'title', title,
          'subtitle', subtitle,
          'notes', notes,
          'meal', meal,
          'payload', payload,
          'portions', case
            when tiers ? (p.tier::text) then tiers -> (p.tier::text)
            else null
          end
        )
      ) from items)
  ) into result;

  return result;
end $$;

alter function public.get_plan_today() set search_path = public, auth;
