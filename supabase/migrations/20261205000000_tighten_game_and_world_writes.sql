-- Tightens who may write tracks, characters, games, logs, notes, folders and
-- world entries, and who may list world images through the API. Each section
-- states the rule it enforces.

-- game_tracks: writes need membership of the track's own game, and a
-- track never moves to another game.
drop policy "Tracks can be inserted by game players" on public.game_tracks;
drop policy "Tracks can be updated by game players" on public.game_tracks;
drop policy "Tracks can be deleted by game players" on public.game_tracks;
create policy "Tracks can be inserted by game players" on public.game_tracks
  for insert to authenticated
  with check (exists (select 1 from public.game_players gp
    where gp.user_id = (select auth.uid()) and gp.game_id = game_tracks.game_id));
create policy "Tracks can be updated by game players" on public.game_tracks
  for update to authenticated
  using (exists (select 1 from public.game_players gp
    where gp.user_id = (select auth.uid()) and gp.game_id = game_tracks.game_id))
  with check (exists (select 1 from public.game_players gp
    where gp.user_id = (select auth.uid()) and gp.game_id = game_tracks.game_id));
create policy "Tracks can be deleted by game players" on public.game_tracks
  for delete to authenticated
  using (exists (select 1 from public.game_players gp
    where gp.user_id = (select auth.uid()) and gp.game_id = game_tracks.game_id));
create function public.game_tracks_guard_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon')
     and (new.game_id is distinct from old.game_id or new.id is distinct from old.id) then
    raise exception 'A track cannot move to another game' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function public.game_tracks_guard_update() from public, anon, authenticated;
create trigger game_tracks_guard_update before update on public.game_tracks
  for each row execute function public.game_tracks_guard_update();

-- characters insert: only into a game the caller plays in.
drop policy "User can insert their own character" on public.characters;
create policy "User can insert their own character" on public.characters
  for insert to authenticated
  with check (uid = (select auth.uid()) and exists (select 1 from public.game_players gp
    where gp.game_id = characters.game_id and gp.user_id = (select auth.uid())));

-- characters update: the id never changes, and the owner moves a
-- character only into a game they play in.
-- Replaces character_guard_owner_columns.
create or replace function public.character_guard_owner_columns()
 returns trigger language plpgsql set search_path to ''
as $function$
declare
    v_uid uuid := auth.uid();
begin
    if v_uid is null then
        return new;
    end if;
    if new.id is distinct from old.id then
        raise exception 'A character''s id cannot change' using errcode = '42501';
    end if;
    if new.game_id is distinct from old.game_id
       and (old.uid is distinct from v_uid
            or not public.note_permission_is_member(new.game_id, v_uid)) then
        raise exception 'A character can only move into a game its owner plays in' using errcode = '42501';
    end if;
    if old.uid = v_uid then
        if new.uid is distinct from old.uid then
            raise exception 'A character cannot be given to another user' using errcode = '42501';
        end if;
    elsif new.uid is distinct from old.uid
       or new.edit_permissions is distinct from old.edit_permissions then
        raise exception 'Only the owner can change who owns or edits a character' using errcode = '42501';
    end if;
    return new;
end;
$function$;

-- games delete: Guides only (every member of a solo or co-op game counts
-- as a Guide in is_game_guide).
drop policy "All Game Players Can Delete" on public.games;
create policy "Guides can delete their game" on public.games
  for delete to authenticated
  using (public.is_game_guide(games.id, (select auth.uid())));

-- game_logs: written as the author, about a character of the same game;
-- changed by the author, the character's editors or a Guide; never moved.
drop policy "Users can insert logs if they are part of the game, guides can " on public.game_logs;
create policy "Members insert their own logs" on public.game_logs
  for insert to authenticated
  with check (
    game_logs.user_id = (select auth.uid())
    and exists (select 1 from public.game_players gp
                where gp.user_id = (select auth.uid()) and gp.game_id = game_logs.game_id)
    and (game_logs.character_id is null or exists (
          select 1 from public.characters c
          where c.id = game_logs.character_id and c.game_id = game_logs.game_id))
    and (game_logs.guides_only = false
         or public.is_game_guide(game_logs.game_id, (select auth.uid())))
  );
drop policy "Users can update logs if they are part of the game, guides can " on public.game_logs;
create policy "Authors, character editors and guides update logs" on public.game_logs
  for update to authenticated
  using (
    exists (select 1 from public.game_players gp
            where gp.user_id = (select auth.uid()) and gp.game_id = game_logs.game_id)
    and (game_logs.guides_only = false or public.is_game_guide(game_logs.game_id, (select auth.uid())))
    and (game_logs.user_id = (select auth.uid())
         or (game_logs.character_id is not null
             and public.can_edit_character(game_logs.character_id, (select auth.uid())))
         or public.is_game_guide(game_logs.game_id, (select auth.uid())))
  )
  with check (
    game_logs.guides_only = false or public.is_game_guide(game_logs.game_id, (select auth.uid()))
  );
create function public.game_logs_guard_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon')
     and (new.game_id is distinct from old.game_id or new.user_id is distinct from old.user_id
          or new.character_id is distinct from old.character_id or new.id is distinct from old.id) then
    raise exception 'A log cannot change its game, author or character' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function public.game_logs_guard_update() from public, anon, authenticated;
create trigger game_logs_guard_update before update on public.game_logs
  for each row execute function public.game_logs_guard_update();

-- notes and folders: moving needs manage rights and an
-- editable destination; folders can't form cycles or leave the top level;
-- created_at is fixed; a new author must be in the game; the folder-editor
-- branch of the update policy only reaches notes the caller can read.
create or replace function public.note_folder_is_descendant(p_folder_id uuid, p_ancestor_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  with recursive up as (
    select f.id, f.parent_folder_id, 1 as depth from public.note_folders f where f.id = p_folder_id
    union all
    select f.id, f.parent_folder_id, up.depth + 1 from public.note_folders f
      join up on f.id = up.parent_folder_id
    where up.depth < 1000)
  select exists (select 1 from up where up.id = p_ancestor_id);
$$;
revoke execute on function public.note_folder_is_descendant(uuid, uuid) from public, anon;
grant execute on function public.note_folder_is_descendant(uuid, uuid) to authenticated, service_role;

create or replace function public.notes_guard_update() returns trigger
language plpgsql set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if current_user not in ('authenticated', 'anon') then return new; end if;
  if new.game_id is distinct from old.game_id then
    raise exception using errcode = '42501', message = 'A note cannot move to another game';
  end if;
  if new.created_at is distinct from old.created_at then
    raise exception using errcode = '42501', message = 'A note''s creation time cannot change';
  end if;
  if (new.read_permissions, new.edit_permissions, new.author_id, new.parent_folder_id)
      is distinct from (old.read_permissions, old.edit_permissions, old.author_id, old.parent_folder_id)
    and not public.note_permission_allows_manage(old.game_id, old.author_id, old.edit_permissions, v_uid) then
    raise exception using errcode = '42501', message = 'Only the author can move or change who can see or edit this note';
  end if;
  if new.parent_folder_id is distinct from old.parent_folder_id
    and not public.note_folder_editable(new.parent_folder_id, v_uid) then
    raise exception using errcode = '42501', message = 'You cannot add notes to that folder';
  end if;
  if new.author_id is distinct from old.author_id
    and not public.note_permission_is_member(old.game_id, new.author_id) then
    raise exception using errcode = '42501', message = 'A note''s author must be in its game';
  end if;
  if (new.title, new.note_content_bytes, new.note_content_text)
      is distinct from (old.title, old.note_content_bytes, old.note_content_text)
    and not public.note_permission_allows_edit(old.game_id, old.author_id, old.edit_permissions, v_uid) then
    raise exception using errcode = '42501', message = 'You cannot edit this note';
  end if;
  return new;
end $$;

create or replace function public.note_folders_guard_update() returns trigger
language plpgsql set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if current_user not in ('authenticated', 'anon') then return new; end if;
  if new.game_id is distinct from old.game_id then
    raise exception using errcode = '42501', message = 'A folder cannot move to another game';
  end if;
  if (new.read_permissions, new.edit_permissions, new.author_id, new.is_root_player_folder, new.parent_folder_id)
      is distinct from (old.read_permissions, old.edit_permissions, old.author_id, old.is_root_player_folder, old.parent_folder_id)
    and not public.note_permission_allows_manage(old.game_id, old.author_id, old.edit_permissions, v_uid) then
    raise exception using errcode = '42501', message = 'Only the author can move or change who can see or edit this folder';
  end if;
  if new.author_id is distinct from old.author_id
    and not public.note_permission_is_member(old.game_id, new.author_id) then
    raise exception using errcode = '42501', message = 'A folder''s author must be in its game';
  end if;
  if new.parent_folder_id is distinct from old.parent_folder_id then
    if old.parent_folder_id is null or new.parent_folder_id is null then
      raise exception using errcode = '42501', message = 'Top-level folders stay at the top level';
    end if;
    if not public.note_folder_editable(new.parent_folder_id, v_uid)
        or public.note_folder_is_descendant(new.parent_folder_id, new.id) then
      raise exception using errcode = '42501', message = 'A folder cannot move there';
    end if;
  end if;
  return new;
end $$;

drop policy "Notes are writable per edit_permissions" on public.notes;
create policy "Notes are writable per edit_permissions" on public.notes
  for update to authenticated
  using (
    public.note_permission_allows_edit(game_id, author_id, edit_permissions, (select auth.uid()))
    or (public.note_folder_editable(parent_folder_id, (select auth.uid()))
        and public.note_permission_allows_read(game_id, author_id, read_permissions, (select auth.uid())))
  )
  with check (public.note_folder_in_game(parent_folder_id, game_id));

-- world_entries: the author never changes, and only Guides
-- choose an entry's visibility, on insert as well as update.
create or replace function public.world_entry_guard_permissions() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;  -- service role and migrations
  if tg_op = 'UPDATE' and new.author_id is distinct from old.author_id then
    raise exception 'The author of a world entry cannot change.' using errcode = '42501';
  end if;
  -- A player's new entry is shared with every player. They may still keep
  -- its editing to themselves and the Guides.
  if (tg_op = 'INSERT' and (new.read_permissions <> 'all_players'
                            or new.edit_permissions not in ('all_players', 'guides_and_author')))
     or (tg_op = 'UPDATE' and (new.read_permissions is distinct from old.read_permissions
                               or new.edit_permissions is distinct from old.edit_permissions)) then
    if coalesce(public.world_role(new.world_id, auth.uid()), '') not in ('owner', 'editor', 'guide') then
      raise exception 'Only Guides may change who can see a world entry.' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;
revoke all on function public.world_entry_guard_permissions() from public, anon, authenticated;
drop trigger world_entry_guard_permissions on public.world_entries;
create trigger world_entry_guard_permissions
  before insert or update of read_permissions, edit_permissions, author_id on public.world_entries
  for each row execute function public.world_entry_guard_permissions();

-- world image buckets: no public listing; reading through the API
-- follows the entry's read rights.
drop policy "World entry images are publicly readable" on storage.objects;
drop policy "World map backgrounds are publicly readable" on storage.objects;
create or replace function public.world_image_path_readable(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when (storage.foldername(p_name))[1] !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then false
    when (storage.foldername(p_name))[2] = 'world-notes' then
      public.world_role(((storage.foldername(p_name))[1])::uuid, auth.uid()) <> 'none'
    when (storage.foldername(p_name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      exists (select 1 from public.world_entries e
        where e.id = ((storage.foldername(p_name))[2])::uuid
          and e.world_id = ((storage.foldername(p_name))[1])::uuid
          and public.world_entry_readable(e.id, auth.uid()))
    else false end
$$;
revoke execute on function public.world_image_path_readable(text) from public, anon;
grant execute on function public.world_image_path_readable(text) to authenticated, service_role;
create policy "Entry readers can read world images" on storage.objects
  for select to authenticated
  using (bucket_id in ('world_entry_images', 'world_map_backgrounds')
         and public.world_image_path_readable(name));
