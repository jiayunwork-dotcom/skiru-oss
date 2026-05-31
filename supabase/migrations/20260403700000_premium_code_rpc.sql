-- Server-side premium code validation.
-- The secret code lives in a Supabase vault secret or app_settings table,
-- never exposed to the client.

-- 1. Create a minimal settings table for server-side secrets
create table if not exists app_secrets (
  key   text primary key,
  value text not null
);

-- Only service_role can read/write app_secrets (no client access)
alter table app_secrets enable row level security;
-- No RLS policies = no client access at all

-- Seed a placeholder premium code (overridden by seed.sql for local dev,
-- change via Supabase dashboard for production)
insert into app_secrets (key, value)
values ('premium_code', 'CHANGE-ME-BEFORE-LAUNCH')
on conflict (key) do nothing;

-- 2. RPC that validates the code server-side
create or replace function redeem_premium_code(code text)
returns boolean
language plpgsql
security definer  -- runs with full privileges, bypasses RLS
set search_path = public
as $$
declare
  stored_code text;
  org_id uuid;
begin
  -- Get the real premium code from server secrets
  select value into stored_code from app_secrets where key = 'premium_code';

  if stored_code is null then
    raise exception 'Premium codes are not configured.';
  end if;

  if upper(trim(code)) <> upper(trim(stored_code)) then
    return false;
  end if;

  -- Find the caller's org
  select o.id into org_id
  from employees e
  join organizations o on o.id = e.org_id
  where e.user_id = auth.uid()
  limit 1;

  if org_id is null then
    raise exception 'No organization found.';
  end if;

  -- Unlock premium
  update organizations
  set settings = coalesce(settings, '{}'::jsonb) || '{"premium_unlocked": true}'::jsonb
  where id = org_id;

  return true;
end;
$$;

-- 3. Prevent clients from setting premium_unlocked directly via update
create or replace function guard_premium_flag()
returns trigger
language plpgsql
as $$
begin
  -- Prevent clients from setting premium_unlocked directly (only the RPC can do this)
  if (NEW.settings -> 'premium_unlocked') is distinct from (OLD.settings -> 'premium_unlocked') then
    if current_user <> 'postgres' then
      NEW.settings = jsonb_set(
        NEW.settings,
        '{premium_unlocked}',
        coalesce(OLD.settings -> 'premium_unlocked', 'false'::jsonb)
      );
    end if;
  end if;

  -- Prevent saving ai_api_key unless premium is unlocked
  if (NEW.settings -> 'ai_api_key') is distinct from (OLD.settings -> 'ai_api_key') then
    if coalesce((NEW.settings ->> 'premium_unlocked')::boolean, false) is not true then
      NEW.settings = jsonb_set(
        NEW.settings,
        '{ai_api_key}',
        coalesce(OLD.settings -> 'ai_api_key', '""'::jsonb)
      );
    end if;
  end if;

  return NEW;
end;
$$;

-- 4. Helper RPC for atomic JSONB merges (used by webhook to avoid read-merge-write races)
create or replace function update_org_settings(p_org_id uuid, p_patch jsonb)
returns void
language sql
security definer
set search_path = public
as $$
  update organizations
  set settings = coalesce(settings, '{}'::jsonb) || p_patch
  where id = p_org_id;
$$;

drop trigger if exists guard_premium_flag_trigger on organizations;
create trigger guard_premium_flag_trigger
  before update on organizations
  for each row
  execute function guard_premium_flag();
