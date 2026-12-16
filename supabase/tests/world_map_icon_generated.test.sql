-- Generated planets on map icons: a small settings object beside the glyph,
-- the glyph or colour changing alone replacing the planet, and the same edit
-- rights as the rest of the icon. Every fixture is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public,extensions;
select no_plan();

-- 1 owner, 3 player, 4 outsider.
insert into auth.users(id)
  select ('e1300000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid from generate_series(1,4) n;
create temporary table planet_worlds(key text primary key,id uuid);
grant all on planet_worlds to authenticated;
create function pg_temp.u(p_n integer) returns uuid language sql as $$
  select ('e1300000-0000-4000-8000-'||lpad(p_n::text,12,'0'))::uuid $$;
create function pg_temp.as_user(p_n integer) returns void language sql as $$
  select set_config('request.jwt.claim.sub',pg_temp.u(p_n)::text,true) $$;
create function pg_temp.w() returns uuid language sql as $$
  select id from planet_worlds where key='main' $$;
create function pg_temp.e(p_n integer) returns uuid language sql as $$
  select ('e3300000-0000-4000-8000-'||lpad(p_n::text,12,'0'))::uuid $$;
create function pg_temp.i(p_n integer) returns uuid language sql as $$
  select ('e6300000-0000-4000-8000-'||lpad(p_n::text,12,'0'))::uuid $$;
create function pg_temp.shown(p_n integer) returns text language sql as $$
  select icon_key||' '||icon_color||' '||coalesce(icon_generated::text,'none')
  from public.world_map_icons where id=pg_temp.i(p_n) $$;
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

select ok(not has_function_privilege('authenticated','public.world_map_icon_glyph_replaces_planet()','EXECUTE'),
  'the planet guard is not exposed to clients');

set local role authenticated;
select pg_temp.as_user(1);
insert into planet_worlds values ('main',public.create_world('Planets'));
reset role;
insert into public.games(id,name,game_type,world_id) values
  ('e5300000-0000-4000-8000-000000000001','Guided','guided',pg_temp.w());
insert into public.game_players(game_id,user_id,role) values
  ('e5300000-0000-4000-8000-000000000001',pg_temp.u(3),'player');

set local role authenticated;
select pg_temp.as_user(1);
insert into public.world_entries(id,world_id,category_id,name,author_id,read_permissions,edit_permissions)
  values (pg_temp.e(1),pg_temp.w(),extensions.uuid_generate_v5(pg_temp.w(),'category:locations'),
    'Sector',auth.uid(),'all_players','all_players');
insert into public.world_maps(entry_id,world_id,grid) values (pg_temp.e(1),pg_temp.w(),'hex_flat');

-- What is stored
select pg_temp.as_user(3);
select is(pg_temp.outcome($$insert into public.world_map_icons(id,entry_id,x,y,icon_key,icon_color,icon_generated)
  values (pg_temp.i(1),pg_temp.e(1),0,0,'GiPlanetCore','white','{"type":"terran-wet","seed":12}')$$),'ok',
  'a player can add a planet to a shared map');
select is(pg_temp.shown(1),'GiPlanetCore white {"seed": 12, "type": "terran-wet"}',
  'the planet is stored beside its glyph');
select is(pg_temp.outcome($$update public.world_map_icons set icon_generated='[1,2]' where id=pg_temp.i(1)$$),
  '23514 new row for relation "world_map_icons" violates check constraint "world_map_icons_icon_generated_check"',
  'settings are an object');
select is(pg_temp.outcome(format($$update public.world_map_icons set icon_generated=%L where id=pg_temp.i(1)$$,
    jsonb_build_object('seed',repeat('9',1100))::text)),
  '23514 new row for relation "world_map_icons" violates check constraint "world_map_icons_icon_generated_check"',
  'settings are small');

-- The glyph and the planet
select is(pg_temp.outcome($$update public.world_map_icons set x=5,label='Home' where id=pg_temp.i(1)$$),'ok',
  'an icon with a planet can be moved and labelled');
select is(pg_temp.shown(1),'GiPlanetCore white {"seed": 12, "type": "terran-wet"}','moving keeps the planet');
select is(pg_temp.outcome($$update public.world_map_icons set icon_key='GiCampfire',icon_color='white',
  icon_generated='{"type":"star","seed":4}' where id=pg_temp.i(1)$$),'ok',
  'the glyph and the planet can change together');
select is(pg_temp.shown(1),'GiCampfire white {"seed": 4, "type": "star"}','both changes are stored');
select is(pg_temp.outcome($$update public.world_map_icons set icon_color='orange' where id=pg_temp.i(1)$$),'ok',
  'the colour can change alone');
select is(pg_temp.shown(1),'GiCampfire orange none','a new colour alone replaces the planet');
update public.world_map_icons set icon_generated='{"type":"star","seed":4}' where id=pg_temp.i(1);
update public.world_map_icons set icon_key='GiCastle' where id=pg_temp.i(1);
select is(pg_temp.shown(1),'GiCastle orange none','a new glyph alone replaces the planet');

-- Edit rights
update public.world_map_icons set icon_generated='{"seed":3}' where id=pg_temp.i(1);
select pg_temp.as_user(4);
update public.world_map_icons set icon_generated=null where id=pg_temp.i(1);
select pg_temp.as_user(1);
select is(pg_temp.shown(1),'GiCastle orange {"seed": 3}','outsiders cannot change the planet');

select * from finish();
rollback;
