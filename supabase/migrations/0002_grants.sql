-- Let signed-in users reach the tables through Supabase's API.
-- Row-level security (0001_init.sql) still limits each user to their own rows.
-- Signed-out visitors (the anon role) get no access.

grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.food_entries to authenticated;
