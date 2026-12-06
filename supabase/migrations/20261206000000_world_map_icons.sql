-- Icons on world maps (#585).
--
-- An icon marks a spot on a map with no world entry behind it: a campfire, a
-- wreck, a danger. It has an icon, a colour, an optional short label and a
-- position in map units, like a pin.
--
-- 1. world_map_icons, with checks.
-- 2. RLS: icons follow their map's entry, like painted cells. Reading needs
--    the entry, adding, moving, changing and removing need the right to edit
--    it. Icons have no visibility of their own.
begin;

-- ---------------------------------------------------------------------------
-- 1. Table
-- ---------------------------------------------------------------------------

create table public.world_map_icons (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.world_maps(entry_id) on delete cascade,
  x double precision not null,
  y double precision not null,
  -- A key from the world icon picker: a Game Icons key or a namespaced one.
  icon_key text not null,
  icon_color text not null,
  label text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint world_map_icons_position_check check (
    abs(x) < 10000000 and abs(y) < 10000000),
  constraint world_map_icons_icon_key_check check (
    icon_key ~ '^[A-Za-z0-9_:-]{1,100}$'),
  constraint world_map_icons_icon_color_check check (icon_color in (
    'pink', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'white',
    'grey', 'brown')),
  -- No label is null, never an empty string.
  constraint world_map_icons_label_check check (
    label is null or (char_length(label) between 1 and 100 and label = btrim(label)))
);

create index world_map_icons_entry_id_idx on public.world_map_icons(entry_id);

create trigger world_map_icons_touch before update on public.world_map_icons
  for each row execute function public.world_map_touch();

-- An icon stays on the map it was put on.
create function public.world_map_icon_keep_map() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.entry_id := old.entry_id;
  new.created_at := old.created_at;
  return new;
end $$;

create trigger world_map_icons_keep_map before update on public.world_map_icons
  for each row execute function public.world_map_icon_keep_map();

revoke all on function public.world_map_icon_keep_map()
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. RLS
-- ---------------------------------------------------------------------------
-- As for world_map_chunks: the world_entries subqueries are filtered by the
-- entry policies themselves, a plain select by the read policy and
-- `for update` by the edit policy.

alter table public.world_map_icons enable row level security;

create policy "World map icons follow their entry for reads"
on public.world_map_icons for select to authenticated
using (exists (select 1 from public.world_entries we where we.id = world_map_icons.entry_id));

create policy "World map icons follow their entry for inserts"
on public.world_map_icons for insert to authenticated
with check (exists (select 1 from public.world_entries we
  where we.id = world_map_icons.entry_id for update));

create policy "World map icons follow their entry for updates"
on public.world_map_icons for update to authenticated
using (exists (select 1 from public.world_entries we
  where we.id = world_map_icons.entry_id for update))
with check (exists (select 1 from public.world_entries we
  where we.id = world_map_icons.entry_id for update));

create policy "World map icons follow their entry for deletes"
on public.world_map_icons for delete to authenticated
using (exists (select 1 from public.world_entries we
  where we.id = world_map_icons.entry_id for update));

alter publication supabase_realtime add table public.world_map_icons;

commit;
