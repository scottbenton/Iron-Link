-- Starforged Locations: Vital Worlds have two tables of their own. Diversity
-- says how many biomes the planet has, and Biomes is rolled that many times,
-- so it is a list that gains the rolled biome each time. Both show only for a
-- Planet whose Planet Class is Vital World, after the other planet fields.
--
-- Diversity's oracle is exact: Starsmith 0.3.0 marks its plant type table as
-- Diversity's replacement, and an exact oracle keeps to the table it names.
--
-- Only inherited worlds read world_templates; customized worlds hold their
-- own fields, which the next migration adds to.
begin;

do $$
begin
  if (select count(*) from public.world_templates t,
      jsonb_array_elements(t.configuration->'categories') c,
      jsonb_array_elements(c->'fields') d
    where t.setting_key = 'world:starforged/forge' and c->>'key' = 'locations'
      and d->>'key' in ('locationType','planetClass','planetSettlements')) <> 3 then
    raise exception 'A Starforged planet field named by this migration is missing';
  end if;
  if exists (select 1 from public.world_templates t,
      jsonb_array_elements(t.configuration->'categories') c,
      jsonb_array_elements(c->'fields') d
    where t.setting_key = 'world:starforged/forge' and c->>'key' = 'locations'
      and d->>'key' in ('planetDiversity','planetBiomes')) then
    raise exception 'Starforged Locations already has a Vital World field';
  end if;
end $$;

create temporary table vital_world_template_fields(position int,key text,id uuid,label text,type text,binding jsonb,configuration jsonb) on commit drop;
insert into vital_world_template_fields values
  (1,'planetDiversity','8bad2471-742e-40e3-b007-3918a99a87b0','Diversity','text',
    '{"packageId":"starforged","oracleId":"oracle_rollable:starforged/planet/vital/diversity",
      "resolvedOracleId":"oracle_rollable:starforged/planet/vital/diversity","exact":true}',
    '{"helpText":"","suggestions":[]}'),
  (2,'planetBiomes','c47d2288-2815-4ef5-bba5-e339d0abff9d','Biomes','select',
    '{"packageId":"starforged","oracleId":"oracle_rollable:starforged/planet/vital/biomes",
      "resolvedOracleId":"oracle_rollable:starforged/planet/vital/biomes"}',
    '{"helpText":"Roll once for each biome Diversity calls for. Each roll adds one.",
      "multiple":true,"allowOther":true,
      "suggestions":["Caves","Cold forest","Fungal","Glacial or snow","Grassland","Islands","Jungle",
        "Mountainous","Ocean","Rocky desert","Sandy desert","Savanna","Shallow seas","Shrubland",
        "Temperate rainforest","Temperate forest","Tundra","Volcanic","Waterways","Wetland"]}');

update public.world_templates t set configuration = jsonb_set(t.configuration,'{categories}',(
  select jsonb_agg(case when c.value->>'key' = 'locations' then jsonb_set(c.value,'{fields}',(
      select jsonb_agg(jsonb_set(o.field,'{sort_order}',to_jsonb(o.rank - 1)) order by o.rank)
      from (
        select n.field, row_number() over (order by n.position, n.added) as rank
        from (
          select f.value as field, f.position, 0 as added
          from jsonb_array_elements(c.value->'fields') with ordinality f(value,position)
          union all
          select jsonb_build_object('id',v.id,'key',v.key,'label',v.label,'type',v.type,
              'binding',null,'gm_only',true,'sort_order',0,
              'configuration',v.configuration || jsonb_build_object('version',1,'visible',false,
                'rules',jsonb_build_array(jsonb_build_object('visible',true,
                  'binding',v.binding,
                  'conditions',jsonb_build_array(
                    jsonb_build_object('source','entry','operator','equals','value','Planet','fieldId',(
                      select d->'id' from jsonb_array_elements(c.value->'fields') d where d->>'key' = 'locationType')),
                    jsonb_build_object('source','entry','operator','equals','value','Vital World','fieldId',(
                      select d->'id' from jsonb_array_elements(c.value->'fields') d where d->>'key' = 'planetClass'))))))),
            s.position, v.position
          from vital_world_template_fields v,
            jsonb_array_elements(c.value->'fields') with ordinality s(value,position)
          where s.value->>'key' = 'planetSettlements'
        ) n
      ) o))
    else c.value end order by c.position)
  from jsonb_array_elements(t.configuration->'categories') with ordinality c(value,position)))
where t.setting_key = 'world:starforged/forge';

commit;
