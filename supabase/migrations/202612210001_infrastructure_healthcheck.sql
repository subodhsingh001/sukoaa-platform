-- Run once in Supabase SQL Editor, in the project used by GitHub's SUPABASE_URL.
-- This health function reads no application tables and returns no user data.
begin;

create or replace function public.sukoaa_healthcheck()
returns integer
language sql
stable
security invoker
set search_path = ''
as $$ select 1; $$;

revoke all on function public.sukoaa_healthcheck() from public;
grant execute on function public.sukoaa_healthcheck() to anon, authenticated;

-- Ask PostgREST to discover the new function after this transaction commits.
notify pgrst, 'reload schema';
commit;
