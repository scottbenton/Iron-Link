-- The app version a person last saw, so the app can show release notes once
-- when they come back after an update. Everyone who has used the app so far
-- starts on 0.2.0, the release before release notes existed, so they see
-- every release after it. A new account starts null and the app sets it to
-- the version it is running without showing anything. The existing users
-- policies already let a person update only their own row.
alter table public.users add column last_seen_version text;
update public.users set last_seen_version = '0.2.0';
