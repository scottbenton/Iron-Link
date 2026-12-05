-- Who may write tracks, characters, games, logs, notes, folders and world
-- entries, and who may list world images. Every case runs as a signed-in
-- user (or anon), is rolled back on its own, and every fixture is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public,extensions;
select no_plan();

-- 1 plays only in a solo game. 2 is the Guide of a guided game that 4 and 6
-- play in. 3 is signed in and in no game. 4 and 5 play in a co-op game.
-- The guided game is linked to a world that 2 owns.
insert into auth.users(id)
  select ('ca000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid from generate_series(1,6) n;
create function pg_temp.u(p_n integer) returns uuid language sql as $$
  select ('ca000000-0000-4000-8000-'||lpad(p_n::text,12,'0'))::uuid $$;
create function pg_temp.id(p_kind text,p_n integer) returns uuid language sql as $$
  select (case p_kind when 'game' then 'ca100000' when 'track' then 'ca200000'
    when 'character' then 'ca300000' when 'log' then 'ca400000' when 'folder' then 'ca500000'
    when 'note' then 'ca600000' when 'world' then 'ca700000' when 'category' then 'ca800000'
    when 'entry' then 'ca900000' end||'-0000-4000-8000-'||lpad(p_n::text,12,'0'))::uuid $$;
-- Runs a statement as user n (0 is anon) and reports how many rows it
-- touched, or the SQLSTATE it raised, then undoes it.
create function pg_temp.try(p_n integer,p_sql text) returns text language plpgsql as $$
declare v_rows bigint;
begin
  if p_n = 0 then
    perform set_config('request.jwt.claim.sub','',true);
    set local role anon;
  else
    perform set_config('request.jwt.claim.sub',pg_temp.u(p_n)::text,true);
    set local role authenticated;
  end if;
  execute p_sql;
  get diagnostics v_rows = row_count;
  raise exception using errcode = 'P0099', message = v_rows::text;
exception
  when sqlstate 'P0099' then return 'rows '||sqlerrm;
  when others then return sqlstate;
end $$;
grant execute on all functions in schema pg_temp to anon, authenticated;

-- Fixtures, written outside RLS
insert into public.games(id,name,game_type,created_by) values
  (pg_temp.id('game',1),'Solo','solo',pg_temp.u(1)),
  (pg_temp.id('game',2),'Guided','guided',pg_temp.u(2)),
  (pg_temp.id('game',5),'Co-op','co-op',pg_temp.u(5));
insert into public.game_players(game_id,user_id,role) values
  (pg_temp.id('game',1),pg_temp.u(1),'player'),
  (pg_temp.id('game',2),pg_temp.u(2),'guide'),
  (pg_temp.id('game',2),pg_temp.u(4),'player'),
  (pg_temp.id('game',2),pg_temp.u(6),'player'),
  (pg_temp.id('game',5),pg_temp.u(4),'player'),
  (pg_temp.id('game',5),pg_temp.u(5),'player');
insert into public.game_tracks(id,game_id,label,type,track_difficulty) values
  (pg_temp.id('track',2),pg_temp.id('game',2),'Vow','progress_track','dangerous');
insert into public.characters(id,uid,game_id,name) values
  (pg_temp.id('character',2),pg_temp.u(2),pg_temp.id('game',2),'Guide PC'),
  (pg_temp.id('character',4),pg_temp.u(4),pg_temp.id('game',2),'Kira'),
  (pg_temp.id('character',5),pg_temp.u(5),pg_temp.id('game',5),'Ash');
insert into public.game_logs(id,game_id,user_id,type,log_data) values
  (pg_temp.id('log',2),pg_temp.id('game',2),pg_temp.u(2),'message','{"text":"From the Guide"}');
insert into public.note_folders(id,author_id,is_root_player_folder,parent_folder_id,name,"order",
    read_permissions,edit_permissions,game_id) values
  (pg_temp.id('folder',1),pg_temp.u(2),false,null,'Guide prep',1,'only_guides','only_guides',pg_temp.id('game',2)),
  (pg_temp.id('folder',2),pg_temp.u(2),false,null,'Shared',2,'all_players','all_players',pg_temp.id('game',2)),
  (pg_temp.id('folder',4),pg_temp.u(4),true,null,'Kira',3,'all_players','only_author',pg_temp.id('game',2)),
  (pg_temp.id('folder',6),pg_temp.u(6),true,null,'Bram',4,'all_players','only_author',pg_temp.id('game',2)),
  (pg_temp.id('folder',7),pg_temp.u(2),false,pg_temp.id('folder',2),'Shared sub',5,'all_players','all_players',pg_temp.id('game',2));
insert into public.notes(id,author_id,parent_folder_id,title,read_permissions,edit_permissions,"order",game_id) values
  (pg_temp.id('note',2),pg_temp.u(2),pg_temp.id('folder',2),'Shared','all_players','all_players',1,pg_temp.id('game',2)),
  (pg_temp.id('note',3),pg_temp.u(2),pg_temp.id('folder',2),'Guide only','only_author','only_author',2,pg_temp.id('game',2)),
  (pg_temp.id('note',4),pg_temp.u(4),pg_temp.id('folder',4),'Kira''s note','all_players','only_author',1,pg_temp.id('game',2)),
  (pg_temp.id('note',6),pg_temp.u(6),pg_temp.id('folder',6),'Bram''s shared note','all_players','all_players',1,pg_temp.id('game',2));
insert into public.worlds(id,name,created_by) values (pg_temp.id('world',1),'World',pg_temp.u(2));
insert into public.world_players(world_id,user_id,role) values (pg_temp.id('world',1),pg_temp.u(2),'owner');
update public.games set world_id=pg_temp.id('world',1) where id=pg_temp.id('game',2);
insert into public.world_categories(id,world_id,name) values (pg_temp.id('category',1),pg_temp.id('world',1),'Places');
insert into public.world_entries(id,world_id,category_id,name,read_permissions,edit_permissions,author_id) values
  (pg_temp.id('entry',1),pg_temp.id('world',1),pg_temp.id('category',1),'Prep','only_guides','only_guides',pg_temp.u(2)),
  (pg_temp.id('entry',2),pg_temp.id('world',1),pg_temp.id('category',1),'Town','all_players','all_players',pg_temp.u(2));
insert into storage.objects(bucket_id,name) values
  ('world_entry_images',pg_temp.id('world',1)||'/'||pg_temp.id('entry',1)||'/prep.png'),
  ('world_entry_images',pg_temp.id('world',1)||'/'||pg_temp.id('entry',2)||'/town.png'),
  ('world_map_backgrounds',pg_temp.id('world',1)||'/'||pg_temp.id('entry',1)||'/map.png');

-- Tracks belong to their own game
select is(pg_temp.try(1,format($q$insert into public.game_tracks(game_id,label,type,track_difficulty)
    values (%L,'Mine','progress_track','dangerous')$q$,pg_temp.id('game',2))),
  '42501','a player of another game cannot add a track');
select is(pg_temp.try(1,format($q$update public.game_tracks set label='Edited' where id=%L$q$,pg_temp.id('track',2))),
  'rows 0','a player of another game cannot edit a track');
select is(pg_temp.try(1,format($q$delete from public.game_tracks where id=%L$q$,pg_temp.id('track',2))),
  'rows 0','a player of another game cannot delete a track');
select is(pg_temp.try(4,format($q$update public.game_tracks set game_id=%L where id=%L$q$,
    pg_temp.id('game',5),pg_temp.id('track',2))),
  '42501','a track cannot move to another game, even between two of the player''s games');
select is(pg_temp.try(4,format($q$update public.game_tracks set label='Edited' where id=%L$q$,pg_temp.id('track',2))),
  'rows 1','a player edits their game''s tracks');
select is(pg_temp.try(4,format($q$insert into public.game_tracks(game_id,label,type,track_difficulty)
    values (%L,'New vow','progress_track','dangerous')$q$,pg_temp.id('game',2))),
  'rows 1','a player adds a track to their game');

-- Characters are created in, and moved into, games their owner plays in
select is(pg_temp.try(3,format($q$insert into public.characters(uid,game_id,name) values (%L,%L,'Stray')$q$,
    pg_temp.u(3),pg_temp.id('game',2))),
  '42501','someone outside a game cannot add a character to it');
select is(pg_temp.try(6,format($q$insert into public.characters(uid,game_id,name) values (%L,%L,'Bram')$q$,
    pg_temp.u(6),pg_temp.id('game',2))),
  'rows 1','a player adds their own character to their game');
select is(pg_temp.try(5,format($q$update public.characters set game_id=%L where id=%L$q$,
    pg_temp.id('game',2),pg_temp.id('character',5))),
  '42501','an owner cannot move their character into a game they do not play in');

-- Only a Guide deletes a guided game; every member of a solo or co-op game may
select is(pg_temp.try(4,format($q$delete from public.games where id=%L$q$,pg_temp.id('game',2))),
  'rows 0','a player cannot delete a guided game');
select is(pg_temp.try(2,format($q$delete from public.games where id=%L$q$,pg_temp.id('game',2))),
  'rows 1','the Guide deletes a guided game');
select is(pg_temp.try(5,format($q$delete from public.games where id=%L$q$,pg_temp.id('game',5))),
  'rows 1','a co-op member deletes their game');

-- Logs are written as their author, about a character of the same game
select is(pg_temp.try(4,format($q$insert into public.game_logs(game_id,user_id,type) values (%L,%L,'message')$q$,
    pg_temp.id('game',2),pg_temp.u(2))),
  '42501','a player cannot write a log as someone else');
select is(pg_temp.try(4,format($q$insert into public.game_logs(game_id,user_id,character_id,type) values (%L,%L,%L,'message')$q$,
    pg_temp.id('game',2),pg_temp.u(4),pg_temp.id('character',5))),
  '42501','a log cannot name a character from another game');
select is(pg_temp.try(4,format($q$insert into public.game_logs(game_id,user_id,character_id,type) values (%L,%L,%L,'message')$q$,
    pg_temp.id('game',2),pg_temp.u(4),pg_temp.id('character',4))),
  'rows 1','a player logs a roll on their own character');
select is(pg_temp.try(4,format($q$update public.game_logs set log_data='{"text":"Edited"}' where id=%L$q$,pg_temp.id('log',2))),
  'rows 0','a player cannot edit the Guide''s log');
select is(pg_temp.try(2,format($q$update public.game_logs set user_id=%L where id=%L$q$,pg_temp.u(4),pg_temp.id('log',2))),
  '42501','a log''s author cannot change');
select is(pg_temp.try(2,format($q$update public.game_logs set game_id=%L where id=%L$q$,pg_temp.id('game',1),pg_temp.id('log',2))),
  '42501','a log cannot move to another game');
select is(pg_temp.try(2,format($q$update public.game_logs set log_data='{"text":"Edited"}' where id=%L$q$,pg_temp.id('log',2))),
  'rows 1','the Guide edits their own log');

-- Moving a note or folder needs the author, so an editor cannot carry
-- something into their own folder and delete it there
select is(pg_temp.try(4,format($q$update public.notes set parent_folder_id=%L where id=%L$q$,
    pg_temp.id('folder',4),pg_temp.id('note',6))),
  '42501','an editor cannot move someone else''s note');
select is(pg_temp.try(4,format($q$update public.note_folders set parent_folder_id=%L where id=%L$q$,
    pg_temp.id('folder',4),pg_temp.id('folder',2))),
  '42501','an editor cannot move someone else''s folder');
select is(pg_temp.try(4,format($q$update public.note_folders set parent_folder_id=%L where id=%L$q$,
    pg_temp.id('folder',7),pg_temp.id('folder',2))),
  '42501','a folder cannot move into its own subtree');
select is(pg_temp.try(4,format($q$update public.notes set title='Edited' where id=%L$q$,pg_temp.id('note',6))),
  'rows 1','an editor still edits a shared note');
select is(pg_temp.try(4,format($q$update public.notes set parent_folder_id=%L where id=%L$q$,
    pg_temp.id('folder',2),pg_temp.id('note',4))),
  'rows 1','an author moves their note into a shared folder');
select is(pg_temp.try(4,format($q$update public.notes set parent_folder_id=%L where id=%L$q$,
    pg_temp.id('folder',1),pg_temp.id('note',4))),
  '42501','an author cannot move a note into a folder they cannot edit');
select is(pg_temp.try(4,format($q$update public.notes set author_id=%L where id=%L$q$,pg_temp.u(3),pg_temp.id('note',4))),
  '42501','a note cannot be handed to someone outside the game');
select is(pg_temp.try(2,format($q$update public.note_folders set parent_folder_id=%L where id=%L$q$,
    pg_temp.id('folder',1),pg_temp.id('folder',7))),
  'rows 1','the Guide moves their own folder');

-- World entries keep their author, and only Guides choose who sees them
select is(pg_temp.try(4,format($q$update public.world_entries set author_id=%L where id=%L$q$,pg_temp.u(4),pg_temp.id('entry',2))),
  '42501','a player cannot make themselves an entry''s author');
select is(pg_temp.try(4,format($q$insert into public.world_entries(world_id,category_id,name,read_permissions,edit_permissions,author_id)
    values (%L,%L,'Hidden','only_author','only_author',%L)$q$,pg_temp.id('world',1),pg_temp.id('category',1),pg_temp.u(4))),
  '42501','a player cannot create an entry hidden from the Guide');
select is(pg_temp.try(4,format($q$insert into public.world_entries(world_id,category_id,name,read_permissions,edit_permissions,author_id)
    values (%L,%L,'Shared','all_players','all_players',%L)$q$,pg_temp.id('world',1),pg_temp.id('category',1),pg_temp.u(4))),
  'rows 1','a player creates a shared entry');
select is(pg_temp.try(2,format($q$insert into public.world_entries(world_id,category_id,name,read_permissions,edit_permissions,author_id)
    values (%L,%L,'Prep','only_guides','only_guides',%L)$q$,pg_temp.id('world',1),pg_temp.id('category',1),pg_temp.u(2))),
  'rows 1','the Guide creates Guide prep');

-- World images are listed only by people who can read the entry
select is(pg_temp.try(0,$q$select 1 from storage.objects where bucket_id in ('world_entry_images','world_map_backgrounds')$q$),
  'rows 0','signed-out visitors list no world images');
select is(pg_temp.try(3,$q$select 1 from storage.objects where bucket_id in ('world_entry_images','world_map_backgrounds')$q$),
  'rows 0','people outside the world list no world images');
select is(pg_temp.try(4,$q$select 1 from storage.objects where bucket_id in ('world_entry_images','world_map_backgrounds')$q$),
  'rows 1','a player lists only shared entries'' images');
select is(pg_temp.try(2,$q$select 1 from storage.objects where bucket_id in ('world_entry_images','world_map_backgrounds')$q$),
  'rows 3','the Guide lists every image in their world');

select * from finish();
rollback;
