-- Tracks, ranks and positions as keys of the game's Datasworn rules (#443).
--
-- The enums can only hold the track types, ranks and positions of the rules
-- they were written for. A key can name whatever a ruleset or an expansion
-- declares. The database can't know a game's rules, so it checks only that a
-- value is shaped like a Datasworn key; the app checks it against the rules.
--
-- 1. Ranks become text. Their stored values already are the keys.
-- 2. game_tracks.track_type holds a key of `rules.tracks`, next to `type` and
--    `progress_track_type`.
-- 3. characters.position_state holds a key of `rules.position.states`, or
--    null out of combat, next to `initiative_status`.
--
-- The older columns stay, because a tab opened before this release still
-- reads and writes them. Triggers fill the key columns for such a write.
begin;

-- ---------------------------------------------------------------------------
-- 1. Ranks
-- ---------------------------------------------------------------------------

alter table public.game_tracks
  alter column track_difficulty type text using track_difficulty::text,
  add constraint game_tracks_track_difficulty_key_check
    check (track_difficulty ~ '^[a-z][a-z0-9_]*$');

alter table public.world_entry_connections
  alter column rank type text using rank::text,
  add constraint world_entry_connections_rank_key_check
    check (rank ~ '^[a-z][a-z0-9_]*$');

drop type public.progress_track_difficulty;

-- ---------------------------------------------------------------------------
-- 2. Track types
-- ---------------------------------------------------------------------------

-- The `rules.tracks` key of a track stored by the enums. Classic keeps its
-- own names when a game has several rulesets, since it declares both. Elegy
-- has no journeys, so one there keeps a key its rules don't declare.
create function public.get_track_type_key(
  p_type public.track_type,
  p_progress_type public.progress_track_type,
  p_rulesets jsonb
) returns text
language sql immutable set search_path = '' as $$
  select case
    when p_type <> 'progress_track' then p_type::text
    when p_progress_type = 'vow'
      and coalesce(p_rulesets->>'elegy', '') = 'true'
      and coalesce(p_rulesets->>'classic', '') <> 'true'
      and coalesce(p_rulesets->>'starforged', '') <> 'true' then 'elegy'
    when p_progress_type = 'journey'
      and coalesce(p_rulesets->>'starforged', '') = 'true'
      and coalesce(p_rulesets->>'classic', '') <> 'true' then 'expedition'
    else p_progress_type::text
  end $$;

alter table public.game_tracks
  add column track_type text
    constraint game_tracks_track_type_key_check
    check (track_type ~ '^[a-z][a-z0-9_]*$');

update public.game_tracks track
  set track_type = public.get_track_type_key(
    track.type, track.progress_track_type, game.rulesets)
  from public.games game where game.id = track.game_id;

create function public.game_tracks_fill_track_type() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.track_type is null then
    new.track_type := public.get_track_type_key(new.type, new.progress_track_type,
      (select rulesets from public.games where id = new.game_id));
  end if;
  return new;
end $$;

create trigger game_tracks_fill_track_type before insert on public.game_tracks
  for each row execute function public.game_tracks_fill_track_type();

-- ---------------------------------------------------------------------------
-- 3. Positions
-- ---------------------------------------------------------------------------

create function public.get_position_state_key(
  p_status public.character_initiative_status
) returns text
language sql immutable set search_path = '' as $$
  select case p_status
    when 'has_initiative' then 'proactive'
    when 'no_initiative' then 'reactive'
  end $$;

alter table public.characters
  add column position_state text
    constraint characters_position_state_key_check
    check (position_state ~ '^[a-z][a-z0-9_]*$');

update public.characters
  set position_state = public.get_position_state_key(initiative_status)
  where initiative_status <> 'out_of_combat';

-- A write that changes the status and leaves the position alone came from a
-- tab that doesn't know the position.
create function public.characters_fill_position_state() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.position_state := coalesce(new.position_state,
      public.get_position_state_key(new.initiative_status));
  elsif new.initiative_status is distinct from old.initiative_status
    and new.position_state is not distinct from old.position_state then
    new.position_state := public.get_position_state_key(new.initiative_status);
  end if;
  return new;
end $$;

create trigger characters_fill_position_state
  before insert or update on public.characters
  for each row execute function public.characters_fill_position_state();

revoke all on function public.get_track_type_key(
  public.track_type, public.progress_track_type, jsonb) from public, anon, authenticated;
revoke all on function public.get_position_state_key(
  public.character_initiative_status) from public, anon, authenticated;
revoke all on function public.game_tracks_fill_track_type() from public, anon, authenticated;
revoke all on function public.characters_fill_position_state() from public, anon, authenticated;

commit;
