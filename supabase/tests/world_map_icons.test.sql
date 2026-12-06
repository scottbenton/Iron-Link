-- World map icons: they follow their map's entry for reading and editing,
-- hold only valid icons, colours and labels, stay on their map, and go with
-- it. Every fixture is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public,extensions;
select no_plan();

-- 1 owner, 2 guide, 3 player, 4 outsider.
insert into auth.users(id)
  select ('e1100000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid from generate_series(1,4) n;
create temporary table icon_worlds(key text primary key,id uuid);
grant all on icon_worlds to authenticated;
create function pg_temp.u(p_n integer) returns uuid language sql as $$
  select ('e1100000-0000-4000-8000-'||lpad(p_n::text,12,'0'))::uuid $$;
create function pg_temp.as_user(p_n integer) returns void language sql as $$
  select set_config('request.jwt.claim.sub',pg_temp.u(p_n)::text,true) $$;
create function pg_temp.w() returns uuid language sql as $$
  select id from icon_worlds where key='main' $$;
create function pg_temp.e(p_n integer) returns uuid language sql as $$
  select ('e3100000-0000-4000-8000-'||lpad(p_n::text,12,'0'))::uuid $$;
create function pg_temp.i(p_n integer) returns uuid language sql as $$
  select ('e6100000-0000-4000-8000-'||lpad(p_n::text,12,'0'))::uuid $$;
create function pg_temp.add(p_n integer,p_name text,p_read text) returns void language sql as $$
  insert into public.world_entries(id,world_id,category_id,name,author_id,read_permissions,edit_permissions)
    values (pg_temp.e(p_n),pg_temp.w(),extensions.uuid_generate_v5(pg_temp.w(),'category:locations'),
      p_name,auth.uid(),p_read::public.note_read_permissions,p_read::public.note_edit_permissions) $$;
create function pg_temp.icon(p_id integer,p_map integer,p_key text default 'GiCampfire',
  p_color text default 'orange',p_label text default null) returns void language sql as $$
  insert into public.world_map_icons(id,entry_id,x,y,icon_key,icon_color,label)
    values (pg_temp.i(p_id),pg_temp.e(p_map),0,0,p_key,p_color,p_label) $$;
create function pg_temp.outcome(p_sql text) returns text language plpgsql as $$
declare v_state text; v_hint text; v_message text;
begin
  execute p_sql;
  return 'ok';
exception when others then
  get stacked diagnostics v_state = returned_sqlstate, v_hint = pg_exception_hint, v_message = message_text;
  return v_state||' '||coalesce(nullif(v_hint,''),'-')||' '||v_message;
end $$;
grant execute on function pg_temp.outcome(text) to authenticated;

select ok(not has_function_privilege('authenticated','public.world_map_icon_keep_map()','EXECUTE'),
  'the icon guard is not exposed to clients');

set local role authenticated;
select pg_temp.as_user(1);
insert into icon_worlds values ('main',public.create_world('Icons'));
reset role;
insert into public.games(id,name,game_type,world_id) values
  ('e5100000-0000-4000-8000-000000000001','Guided','guided',pg_temp.w());
insert into public.game_players(game_id,user_id,role) values
  ('e5100000-0000-4000-8000-000000000001',pg_temp.u(2),'guide'),
  ('e5100000-0000-4000-8000-000000000001',pg_temp.u(3),'player');

set local role authenticated;
select pg_temp.as_user(1);
select pg_temp.add(1,'Region','all_players');
select pg_temp.add(2,'Prep region','only_guides');
select pg_temp.add(3,'Other region','all_players');
insert into public.world_maps(entry_id,world_id,grid) values
  (pg_temp.e(1),pg_temp.w(),'hex_pointy'),
  (pg_temp.e(2),pg_temp.w(),'square'),
  (pg_temp.e(3),pg_temp.w(),'none');

-- Adding icons
select pg_temp.as_user(3);
select is(pg_temp.outcome($$select pg_temp.icon(1,1,'GiCampfire','orange','Old camp')$$),'ok',
  'a player can add an icon to a shared map');
select is(pg_temp.outcome('select pg_temp.icon(2,1)'),'ok','an icon needs no label');
select is(pg_temp.outcome('select pg_temp.icon(3,2)'),
  '42501 - new row violates row-level security policy for table "world_map_icons"',
  'a player cannot add an icon to Guide prep');
select pg_temp.as_user(2);
select is(pg_temp.outcome('select pg_temp.icon(3,2)'),'ok','a Guide can add an icon to Guide prep');
select pg_temp.as_user(4);
select is(pg_temp.outcome('select pg_temp.icon(4,1)'),
  '42501 - new row violates row-level security policy for table "world_map_icons"',
  'outsiders cannot add icons');

-- What is stored
select pg_temp.as_user(1);
select is(pg_temp.outcome($$select pg_temp.icon(5,1,'mui:Map','blue')$$),'ok',
  'namespaced icon keys are stored');
select is(pg_temp.outcome($$select pg_temp.icon(6,1,'<svg>')$$),
  '23514 - new row for relation "world_map_icons" violates check constraint "world_map_icons_icon_key_check"',
  'icon keys are only keys');
select is(pg_temp.outcome($$select pg_temp.icon(6,1,'GiCampfire','teal')$$),
  '23514 - new row for relation "world_map_icons" violates check constraint "world_map_icons_icon_color_check"',
  'only the icon colours are stored');
select is(pg_temp.outcome($$select pg_temp.icon(6,1,'GiCampfire','orange','')$$),
  '23514 - new row for relation "world_map_icons" violates check constraint "world_map_icons_label_check"',
  'no label is null, not an empty string');
select is(pg_temp.outcome($$select pg_temp.icon(6,1,'GiCampfire','orange',repeat('a',101))$$),
  '23514 - new row for relation "world_map_icons" violates check constraint "world_map_icons_label_check"',
  'labels are short');

-- Reading
select pg_temp.as_user(3);
select is((select count(*) from public.world_map_icons),3::bigint,
  'players see every icon on maps they can read, and none on Guide prep');
select pg_temp.as_user(2);
select is((select count(*) from public.world_map_icons),4::bigint,'Guides see every icon');
select pg_temp.as_user(4);
select is((select count(*) from public.world_map_icons),0::bigint,'outsiders see no icons');

-- Moving, changing and removing
select pg_temp.as_user(3);
select is(pg_temp.outcome($$update public.world_map_icons set x=48,label='Ashes' where id=pg_temp.i(1)$$),
  'ok','a player can move and relabel an icon on a shared map');
update public.world_map_icons set entry_id=pg_temp.e(3) where id=pg_temp.i(1);
select is((select entry_id from public.world_map_icons where id=pg_temp.i(1)),pg_temp.e(1),
  'an icon stays on its map');
select pg_temp.as_user(4);
update public.world_map_icons set x=96 where id=pg_temp.i(1);
delete from public.world_map_icons where id=pg_temp.i(1);
select pg_temp.as_user(3);
select is((select x||' '||label from public.world_map_icons where id=pg_temp.i(1)),'48 Ashes',
  'outsiders cannot move or remove icons');
select is(pg_temp.outcome($$delete from public.world_map_icons where id=pg_temp.i(1)$$),'ok',
  'a player can remove an icon from a shared map');
select is((select count(*) from public.world_map_icons where id=pg_temp.i(1)),0::bigint,
  'the removed icon is gone');

-- Deleting the map
select pg_temp.as_user(1);
delete from public.world_maps where entry_id=pg_temp.e(1);
select is((select count(*) from public.world_map_icons where entry_id=pg_temp.e(1)),0::bigint,
  'deleting a map removes its icons');

select * from finish();
rollback;
