begin;

create extension if not exists pgcrypto;

create type public.deck_visibility as enum ('private', 'unlisted');
create type public.deck_section as enum ('main', 'sideboard', 'commander', 'maybeboard');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.decks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 1000),
  format text not null default 'standard' check (char_length(format) <= 32),
  visibility public.deck_visibility not null default 'private',
  share_slug text unique check (share_slug is null or share_slug ~ '^[a-z0-9][a-z0-9-]{9,63}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unlisted_requires_slug check (visibility = 'private' or share_slug is not null)
);

create table public.deck_cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.decks(id) on delete cascade,
  scryfall_id uuid not null,
  oracle_id uuid,
  reference_name text not null check (char_length(reference_name) between 1 and 180),
  quantity smallint not null check (quantity between 1 and 99),
  section public.deck_section not null default 'main',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (deck_id, scryfall_id, section)
);

create index decks_owner_updated_idx on public.decks(owner_id, updated_at desc);
create index decks_share_slug_idx on public.decks(share_slug) where visibility = 'unlisted';
create index deck_cards_deck_idx on public.deck_cards(deck_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger decks_set_updated_at before update on public.decks for each row execute function public.set_updated_at();
create trigger deck_cards_set_updated_at before update on public.deck_cards for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1)), 80),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.decks enable row level security;
alter table public.deck_cards enable row level security;

create policy "profiles_read_own" on public.profiles for select using ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "decks_read_own" on public.decks for select using ((select auth.uid()) = owner_id);
create policy "decks_insert_own" on public.decks for insert with check ((select auth.uid()) = owner_id);
create policy "decks_update_own" on public.decks for update using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "decks_delete_own" on public.decks for delete using ((select auth.uid()) = owner_id);

create policy "deck_cards_read_own" on public.deck_cards for select using (
  exists (select 1 from public.decks d where d.id = deck_id and d.owner_id = (select auth.uid()))
);
create policy "deck_cards_insert_own" on public.deck_cards for insert with check (
  exists (select 1 from public.decks d where d.id = deck_id and d.owner_id = (select auth.uid()))
);
create policy "deck_cards_update_own" on public.deck_cards for update using (
  exists (select 1 from public.decks d where d.id = deck_id and d.owner_id = (select auth.uid()))
) with check (
  exists (select 1 from public.decks d where d.id = deck_id and d.owner_id = (select auth.uid()))
);
create policy "deck_cards_delete_own" on public.deck_cards for delete using (
  exists (select 1 from public.decks d where d.id = deck_id and d.owner_id = (select auth.uid()))
);

create or replace function public.get_shared_deck(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', d.id,
    'name', d.name,
    'description', d.description,
    'format', d.format,
    'updated_at', d.updated_at,
    'cards', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', dc.id,
        'scryfall_id', dc.scryfall_id,
        'oracle_id', dc.oracle_id,
        'reference_name', dc.reference_name,
        'quantity', dc.quantity,
        'section', dc.section
      ) order by dc.section, dc.reference_name)
      from public.deck_cards dc
      where dc.deck_id = d.id
    ), '[]'::jsonb)
  )
  from public.decks d
  where d.share_slug = p_slug and d.visibility = 'unlisted'
  limit 1;
$$;

revoke all on function public.get_shared_deck(text) from public;
grant execute on function public.get_shared_deck(text) to anon, authenticated;

commit;
