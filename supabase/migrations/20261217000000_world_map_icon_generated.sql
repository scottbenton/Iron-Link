-- Generated planets as map icons.
--
-- A map icon can show a pixel-art planet instead of a glyph. Only the
-- settings that draw it are stored (a type, a seed, colours); the picture is
-- drawn on each device. The glyph and colour stay required, and a client that
-- cannot draw planets shows them instead.
--
-- 1. world_map_icons.icon_generated, a small JSON object of those settings.
-- 2. Changing the glyph or colour without touching the planet clears the
--    planet, so a client that only knows about glyphs restyles the icon as
--    it would restyle any other.
begin;

alter table public.world_map_icons
  add column icon_generated jsonb,
  add constraint world_map_icons_icon_generated_check check (
    icon_generated is null
    or (jsonb_typeof(icon_generated) = 'object'
      and octet_length(icon_generated::text) <= 1024));

create function public.world_map_icon_glyph_replaces_planet() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.icon_generated is not distinct from old.icon_generated
      and (new.icon_key is distinct from old.icon_key
        or new.icon_color is distinct from old.icon_color) then
    new.icon_generated := null;
  end if;
  return new;
end $$;

create trigger world_map_icons_glyph_replaces_planet
  before update on public.world_map_icons
  for each row execute function public.world_map_icon_glyph_replaces_planet();

revoke all on function public.world_map_icon_glyph_replaces_planet()
  from public, anon, authenticated;

commit;
