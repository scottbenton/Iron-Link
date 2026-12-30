-- Track types, ranks and positions held as keys of the game's rules, and the
-- keys filled in for a write that names only the enums.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public,extensions;
select no_plan();

insert into auth.users(id) values ('cb000000-0000-4000-8000-000000000001');
create function pg_temp.game(p_ruleset text) returns uuid language sql as $$
  select md5('rules-key-'||p_ruleset)::uuid $$;
insert into public.games(id,name,game_type,created_by,rulesets)
  select pg_temp.game(r),r,'solo','cb000000-0000-4000-8000-000000000001',
    jsonb_build_object(r,true,'other',false)
  from unnest(array['classic','starforged','elegy']) r;
insert into public.games(id,name,game_type,created_by,rulesets) values
  (pg_temp.game('both'),'both','solo','cb000000-0000-4000-8000-000000000001',
    '{"classic":true,"starforged":true}');

-- The key a track gets when only the enums name its type.
create function pg_temp.track_key(p_ruleset text,p_type text,p_progress text default 'vow')
returns text language sql as $$
  insert into public.game_tracks(game_id,label,type,progress_track_type,track_difficulty)
    values (pg_temp.game(p_ruleset),'Track',p_type::public.track_type,
      p_progress::public.progress_track_type,'dangerous')
    returning track_type $$;

select is(pg_temp.track_key(ruleset,type,progress),expected,
    format('%s %s %s is %s',ruleset,type,progress,expected))
  from (values
    ('classic','progress_track','vow','vow'),
    ('classic','progress_track','journey','journey'),
    ('classic','progress_track','combat','combat'),
    ('classic','scene_challenge','vow','scene_challenge'),
    ('classic','clock','vow','clock'),
    ('starforged','progress_track','vow','vow'),
    ('starforged','progress_track','journey','expedition'),
    ('starforged','progress_track','combat','combat'),
    ('starforged','scene_challenge','vow','scene_challenge'),
    ('starforged','clock','vow','clock'),
    ('elegy','progress_track','vow','elegy'),
    ('elegy','progress_track','journey','journey'),
    ('elegy','progress_track','combat','combat'),
    ('elegy','scene_challenge','vow','scene_challenge'),
    ('elegy','clock','vow','clock'),
    ('both','progress_track','journey','journey')
  ) cases(ruleset,type,progress,expected);

insert into public.game_tracks(id,game_id,label,type,track_type,track_difficulty) values
  ('cb200000-0000-4000-8000-000000000001',pg_temp.game('classic'),'Site','progress_track','delve','epic');
select is(track_type,'delve','A named track type is kept')
  from public.game_tracks where id='cb200000-0000-4000-8000-000000000001';
select throws_ok($$update public.game_tracks set track_type='Iron Vow'
  where id='cb200000-0000-4000-8000-000000000001'$$,'23514',null,
  'A track type is shaped like a key');
select lives_ok($$update public.game_tracks set track_difficulty='mythic'
  where id='cb200000-0000-4000-8000-000000000001'$$,'A rank can be any key');
select throws_ok($$update public.game_tracks set track_difficulty='Very Hard'
  where id='cb200000-0000-4000-8000-000000000001'$$,'23514',null,
  'A rank is shaped like a key');

-- Positions
insert into public.characters(id,uid,game_id,name) values
  ('cb300000-0000-4000-8000-000000000001','cb000000-0000-4000-8000-000000000001',
    pg_temp.game('classic'),'Kira');
create function pg_temp.position_after(p_set text) returns text language plpgsql as $$
declare v_position text;
begin
  execute 'update public.characters set '||p_set
    ||' where id=''cb300000-0000-4000-8000-000000000001'' returning position_state' into v_position;
  return v_position;
end $$;
select is(position_state,null::text,'A new character is out of combat') from public.characters
  where id='cb300000-0000-4000-8000-000000000001';
select is(pg_temp.position_after($$initiative_status='has_initiative'$$),'proactive','Has initiative is proactive');
select is(pg_temp.position_after($$initiative_status='no_initiative'$$),'reactive','No initiative is reactive');
select is(pg_temp.position_after($$name='Kira Vell'$$),'reactive','Another change leaves the position');
select is(pg_temp.position_after($$initiative_status='out_of_combat'$$),null::text,'Out of combat is no position');
select is(pg_temp.position_after($$initiative_status='no_initiative',position_state='neutral'$$),'neutral',
  'A named position is kept');
select throws_ok($$select pg_temp.position_after('position_state=''In Control''')$$,'23514',null,
  'A position is shaped like a key');

select * from finish();
rollback;
