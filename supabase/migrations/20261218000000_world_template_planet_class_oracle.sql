-- Starforged Locations: Planet Class rolls on Planetary Class. Its rows are
-- links whose labels match the field's options exactly, so a roll picks one.
--
-- Only inherited worlds read world_templates; customized worlds hold their
-- own copy of the field and are not touched here.
begin;

do $$
begin
  if not exists (select 1 from public.world_templates t,
      jsonb_array_elements(t.configuration->'categories') c,
      jsonb_array_elements(c->'fields') d
    where t.setting_key = 'world:starforged/forge' and c->>'key' = 'locations'
      and d->>'key' = 'planetClass' and d->'binding' = 'null'::jsonb) then
    raise exception 'Starforged Planet Class field is missing or already bound';
  end if;
end $$;

update public.world_templates t set configuration = jsonb_set(t.configuration,'{categories}',(
  select jsonb_agg(case when c.value->>'key' = 'locations' then jsonb_set(c.value,'{fields}',(
      select jsonb_agg(case when d.value->>'key' = 'planetClass'
          then jsonb_set(d.value,'{binding}',jsonb_build_object(
            'packageId','starforged',
            'oracleId','oracle_rollable:starforged/planet/class',
            'resolvedOracleId','oracle_rollable:starforged/planet/class'))
          else d.value end order by d.position)
      from jsonb_array_elements(c.value->'fields') with ordinality d(value,position)))
    else c.value end order by c.position)
  from jsonb_array_elements(t.configuration->'categories') with ordinality c(value,position)))
where t.setting_key = 'world:starforged/forge';

commit;
