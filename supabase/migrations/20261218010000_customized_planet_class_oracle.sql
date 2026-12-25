-- Starforged Locations in customized worlds: Planet Class rolls on Planetary
-- Class, as it does in the template. Only fields still inherited from the
-- template and with no oracle bound are changed, so an oracle a Guide chose
-- stays.
update public.world_field_definitions f
set binding = jsonb_build_object(
  'packageId', 'starforged',
  'oracleId', 'oracle_rollable:starforged/planet/class',
  'resolvedOracleId', 'oracle_rollable:starforged/planet/class')
from public.worlds w
where f.world_id = w.id
  and w.configuration_customized
  and w.setting_key = 'world:starforged/forge'
  and f.key = 'planetClass'
  and f.id = extensions.uuid_generate_v5(f.world_id, 'field:locations:planetClass')
  and f.binding is null;
