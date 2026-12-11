-- Text alternatives for world pictures. An entry's image may carry a
-- description, entered with the image and read in place of it, and a map may
-- carry one for what its painted terrain shows. Both are optional, follow
-- their row's existing policies, and are capped so they stay a description.

alter table public.world_entries
  add column image_description text null
    constraint world_entries_image_description_length
      check (char_length(image_description) <= 1000);

alter table public.world_maps
  add column description text null
    constraint world_maps_description_length
      check (char_length(description) <= 4000);
