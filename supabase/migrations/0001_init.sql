-- Calorie tracker schema. Run in Supabase → SQL Editor (or `supabase db push`).
--
-- FatSecret terms (section 1.5): only food_id and serving_id may be stored
-- indefinitely. Nutrition values and names are fetched from FatSecret when
-- displayed and cached on the server for under 24 hours — never stored here.

-- ---------------------------------------------------------------- profiles
-- one row per user: daily goals
create table public.profiles (
    id            uuid primary key references auth.users (id) on delete cascade,
    calorie_goal  integer not null default 2000 check (calorie_goal between 500 and 10000),
    protein_goal  integer not null default 150  check (protein_goal between 0 and 1000),
    carbs_goal    integer not null default 200  check (carbs_goal between 0 and 2000),
    fat_goal      integer not null default 65   check (fat_goal between 0 and 1000),
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users read own profile" on public.profiles
    for select to authenticated using ((select auth.uid()) = id);

create policy "Users update own profile" on public.profiles
    for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- create a profile automatically when someone signs up
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
    insert into public.profiles (id) values (new.id);
    return new;
end;
$$;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- food log
create table public.food_entries (
    id          uuid primary key default gen_random_uuid(),
    user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
    eaten_on    date not null,
    meal        text not null check (meal in ('breakfast', 'lunch', 'dinner', 'snack')),
    food_id     text not null,                 -- FatSecret food_id (storable)
    serving_id  text not null,                 -- FatSecret serving_id (storable)
    quantity    numeric(7, 2) not null check (quantity > 0 and quantity <= 100),
    created_at  timestamptz not null default now()
);

create index food_entries_user_day on public.food_entries (user_id, eaten_on);

alter table public.food_entries enable row level security;

create policy "Users read own entries" on public.food_entries
    for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users add own entries" on public.food_entries
    for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users update own entries" on public.food_entries
    for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users delete own entries" on public.food_entries
    for delete to authenticated using ((select auth.uid()) = user_id);
