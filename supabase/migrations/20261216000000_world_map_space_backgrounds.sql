-- Generated space backgrounds for world maps.
--
-- A map can show an endless field of stars and nebulae instead of an uploaded
-- image. Only the settings that draw it are stored (a seed, a colour palette,
-- how many stars, whether it moves); the picture is drawn on each device, so
-- nothing is uploaded.
--
-- 1. world_maps.background_space, a small JSON object of those settings.
-- 2. A map has at most one background. Uploading an image clears a space
--    background, so a client that only knows about images replaces it as it
--    would replace another image. Setting a space background while an image
--    is stored is refused: the client removes the image (and its file) first.
begin;

alter table public.world_maps
  add column background_space jsonb,
  add constraint world_maps_background_space_check check (
    background_space is null
    or (jsonb_typeof(background_space) = 'object'
      and octet_length(background_space::text) <= 1024)),
  add constraint world_maps_one_background_check check (
    background_filename is null or background_space is null);

create function public.world_map_image_replaces_space() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.background_filename is not null and (tg_op = 'INSERT'
      or new.background_filename is distinct from old.background_filename) then
    new.background_space := null;
  end if;
  return new;
end $$;

create trigger world_maps_image_replaces_space
  before insert or update on public.world_maps
  for each row execute function public.world_map_image_replaces_space();

revoke all on function public.world_map_image_replaces_space()
  from public, anon, authenticated;

commit;
