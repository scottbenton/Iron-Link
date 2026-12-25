-- World map space backgrounds: a small settings object, at most one
-- background per map, an uploaded image replacing a space background, and
-- the same edit rights as the rest of the map. Every fixture is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public,extensions;
select no_plan();

-- 1 owner, 3 player, 4 outsider.
insert into auth.users(id)
  select ('e1200000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid from generate_series(1,4) n;
create temporary table space_worlds(key text primary key,id uuid);
grant all on space_worlds to authenticated;
create function pg_temp.u(p_n integer) returns uuid language sql as $$
  select ('e1200000-0000-4000-8000-'||lpad(p_n::text,12,'0'))::uuid $$;
create function pg_temp.as_user(p_n integer) returns void language sql as $$
  select set_config('request.jwt.claim.sub',pg_temp.u(p_n)::text,true) $$;
create function pg_temp.w() returns uuid language sql as $$
  select id from space_worlds where key='main' $$;
create function pg_temp.e(p_n integer) returns uuid language sql as $$
  select ('e3200000-0000-4000-8000-'||lpad(p_n::text,12,'0'))::uuid $$;
create function pg_temp.space(p_n integer) returns text language sql as $$
  select coalesce(background_space::text,'none')||' '||coalesce(background_filename,'none')
  from public.world_maps where entry_id=pg_temp.e(p_n) $$;
create function pg_temp.outcome(p_sql text) returns text language plpgsql as $$
declare v_state text; v_message text;
begin
  execute p_sql;
  return 'ok';
exception when others then
  get stacked diagnostics v_state = returned_sqlstate, v_message = message_text;
  return v_state||' '||v_message;
end $$;
grant execute on function pg_temp.outcome(text) to authenticated;

select ok(not has_function_privilege('authenticated','public.world_map_image_replaces_space()','EXECUTE'),
  'the background guard is not exposed to clients');

set local role authenticated;
select pg_temp.as_user(1);
insert into space_worlds values ('main',public.create_world('Space'));
reset role;
insert into public.games(id,name,game_type,world_id) values
  ('e5200000-0000-4000-8000-000000000001','Guided','guided',pg_temp.w());
insert into public.game_players(game_id,user_id,role) values
  ('e5200000-0000-4000-8000-000000000001',pg_temp.u(3),'player');

set local role authenticated;
select pg_temp.as_user(1);
insert into public.world_entries(id,world_id,category_id,name,author_id,read_permissions,edit_permissions)
  values (pg_temp.e(1),pg_temp.w(),extensions.uuid_generate_v5(pg_temp.w(),'category:locations'),
    'Sector',auth.uid(),'all_players','all_players');
insert into public.world_maps(entry_id,world_id,grid) values (pg_temp.e(1),pg_temp.w(),'hex_flat');

-- What is stored
select pg_temp.as_user(3);
select is(pg_temp.outcome($$update public.world_maps set background_space='{"seed":12,"palette":"Violet"}'
  where entry_id=pg_temp.e(1)$$),'ok','a player can give a shared map a space background');
select is(pg_temp.space(1),'{"seed": 12, "palette": "Violet"} none','the settings are stored');
select is(pg_temp.outcome($$update public.world_maps set background_space='[1,2]' where entry_id=pg_temp.e(1)$$),
  '23514 new row for relation "world_maps" violates check constraint "world_maps_background_space_check"',
  'settings are an object');
select is(pg_temp.outcome(format($$update public.world_maps set background_space=%L where entry_id=pg_temp.e(1)$$,
    jsonb_build_object('seed',repeat('9',1100))::text)),
  '23514 new row for relation "world_maps" violates check constraint "world_maps_background_space_check"',
  'settings are small');

-- One background at a time
select is(pg_temp.outcome($$update public.world_maps set background_filename='map.png',background_width=400
  where entry_id=pg_temp.e(1)$$),'ok','uploading an image is allowed over a space background');
select is(pg_temp.space(1),'none map.png','the image replaces the space background');
select is(pg_temp.outcome($$update public.world_maps set background_space='{"seed":3}' where entry_id=pg_temp.e(1)$$),
  '23514 new row for relation "world_maps" violates check constraint "world_maps_one_background_check"',
  'a space background is refused while an image is stored');
select is(pg_temp.outcome($$update public.world_maps set background_filename=null,background_width=null,
  background_space='{"seed":3}' where entry_id=pg_temp.e(1)$$),'ok',
  'removing the image and setting a space background together is allowed');
select is(pg_temp.space(1),'{"seed": 3} none','the space background is stored');
select is(pg_temp.outcome($$update public.world_maps set hex_flowers=true where entry_id=pg_temp.e(1)$$),'ok',
  'other map changes keep the space background');
select is(pg_temp.space(1),'{"seed": 3} none','the space background stays');

-- Edit rights
select pg_temp.as_user(4);
update public.world_maps set background_space=null where entry_id=pg_temp.e(1);
select pg_temp.as_user(1);
select is(pg_temp.space(1),'{"seed": 3} none','outsiders cannot change the background');

select * from finish();
rollback;
