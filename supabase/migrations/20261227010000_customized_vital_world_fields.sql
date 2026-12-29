-- Starforged Locations in customized worlds: Vital Worlds get Diversity and
-- Biomes, copied from the template with the IDs a newly customized world
-- would give them.
--
-- A world gets them only while it keeps the template's Location Type and
-- Planet Class as single values their rules can compare, and at least one of
-- the other planet fields, which they follow. A field is left out where the
-- category already has one with its key or label.
begin;

create temporary table vital_world_fields on commit drop as
select p.category_id, p.last_planet_field, f.value as field
from (
  select w.id as world_id, w.setting_key, class.category_id, (
    select max(d.sort_order) from public.world_field_definitions d,
      unnest(array['planetFeature','planetAtmosphere','planetLife','planetObservedFromSpace','planetSettlements']) k(key)
    where d.category_id = class.category_id
      and d.id = extensions.uuid_generate_v5(w.id,'field:locations:' || k.key)) as last_planet_field
  from public.worlds w
  join public.world_field_definitions class
    on class.id = extensions.uuid_generate_v5(w.id,'field:locations:planetClass')
  join public.world_field_definitions kind
    on kind.id = extensions.uuid_generate_v5(w.id,'field:locations:locationType')
    and kind.category_id = class.category_id
  where w.configuration_customized and w.setting_key = 'world:starforged/forge'
    and not coalesce((class.configuration->>'multiple')::boolean,false)
    and not coalesce((kind.configuration->>'multiple')::boolean,false)
    and not class.configuration ? 'targetCategoryId'
    and not kind.configuration ? 'targetCategoryId'
) p,
  lateral jsonb_array_elements(public.get_world_template(p.world_id,p.setting_key)->'categories') c,
  lateral jsonb_array_elements(c.value->'fields') f
where p.last_planet_field is not null
  and f.value->>'key' in ('planetDiversity','planetBiomes')
  and not exists (select 1 from public.world_field_definitions d
    where d.category_id = p.category_id
      and (d.key = f.value->>'key' or lower(trim(d.label)) = lower(f.value->>'label')));

-- Make room after the last planet field, keeping the Guide's order.
update public.world_field_definitions d set sort_order = d.sort_order + n.added
from (select category_id, last_planet_field, count(*)::int as added
  from vital_world_fields group by category_id, last_planet_field) n
where d.category_id = n.category_id and d.sort_order > n.last_planet_field;

insert into public.world_field_definitions
  (id,world_id,category_id,key,label,type,binding,configuration,gm_only,sort_order)
select (v.field->>'id')::uuid, c.world_id, v.category_id, v.field->>'key', v.field->>'label',
  v.field->>'type', nullif(v.field->'binding','null'::jsonb), v.field->'configuration',
  (v.field->>'gm_only')::boolean,
  v.last_planet_field + row_number() over (partition by v.category_id order by (v.field->>'sort_order')::int)
from vital_world_fields v
join public.world_categories c on c.id = v.category_id;

commit;
