-- Ozone NPD stage-gate tracker: database schema, security rules and storage.
-- Run once on a new Supabase project (SQL editor or `supabase db push`).

-- ---------------------------------------------------------------- settings
create table public.app_settings (
  id int primary key default 1 check (id = 1),
  email_domain text not null default 'ozone-india.com',
  admin_email text not null default 'manish.s3@ozone-india.com',
  admin_name text not null default 'Manish Sharma'
);
insert into public.app_settings default values;
alter table public.app_settings enable row level security;
create policy "settings readable" on public.app_settings for select using (true);

-- ---------------------------------------------------------------- people
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null unique,
  name text not null default '',
  dept text not null default '',
  mobile text not null default '',
  status text not null default 'pending' check (status in ('pending','active','disabled','rejected')),
  role text not null default 'member' check (role in ('admin','member')),
  reason text not null default '',
  requested_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by text
);
alter table public.profiles enable row level security;

create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and status = 'active')
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and status = 'active' and role = 'admin')
$$;
create or replace function public.is_ppc() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and status = 'active'
                 and (name = 'Ashish' or dept ilike '%ppc%'))
$$;
create or replace function public.my_name() returns text
language sql stable security definer set search_path = public as $$
  select name from profiles where id = auth.uid()
$$;

-- Only company addresses may sign up.
create or replace function public.check_email_domain() returns trigger
language plpgsql security definer set search_path = public as $$
declare d text;
begin
  select email_domain into d from app_settings where id = 1;
  if new.email is null or lower(split_part(new.email, '@', 2)) <> lower(d) then
    raise exception 'Only @% email addresses can register', d using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger ozone_email_domain before insert or update of email on auth.users
  for each row execute function public.check_email_domain();

-- Every new login gets a profile: the admin is approved at once, everyone else waits.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare s app_settings;
begin
  select * into s from app_settings where id = 1;
  if lower(new.email) = lower(s.admin_email) then
    insert into profiles (id, email, name, dept, status, role, approved_at, approved_by)
    values (new.id, new.email, s.admin_name, 'NPD Head', 'active', 'admin', now(), 'system');
  else
    insert into profiles (id, email, name, dept, mobile)
    values (new.id, new.email,
            coalesce(new.raw_user_meta_data->>'name', ''),
            coalesce(new.raw_user_meta_data->>'dept', ''),
            coalesce(new.raw_user_meta_data->>'mobile', ''));
  end if;
  return new;
end $$;
create trigger ozone_new_user after insert on auth.users
  for each row execute function public.handle_new_user();

-- Members may edit their own details, and may re-apply after a rejection; nothing else.
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then
    if new.id = auth.uid() then new.role := old.role; new.status := old.status; end if; -- admin can't lock himself out
    return new;
  end if;
  new.id := old.id; new.email := old.email; new.role := old.role;
  new.approved_at := old.approved_at; new.approved_by := old.approved_by;
  if old.status = 'rejected' and new.status = 'pending' then
    new.requested_at := now(); new.reason := '';
  else
    new.status := old.status; new.reason := old.reason;
  end if;
  if old.status not in ('pending','rejected') then new.name := old.name; end if; -- name decides stage ownership
  return new;
end $$;
create trigger ozone_guard_profile before update on public.profiles
  for each row execute function public.guard_profile();

create policy "see own, team or all (admin)" on public.profiles for select
  using (id = auth.uid() or public.is_admin() or (public.is_active() and status = 'active'));
create policy "edit own or any (admin)" on public.profiles for update
  using (id = auth.uid() or public.is_admin());
create policy "admin removes" on public.profiles for delete using (public.is_admin());

-- A signed-in person without a profile (removed earlier) can ask again.
create or replace function public.request_access(p_name text, p_dept text, p_mobile text)
returns void language plpgsql security definer set search_path = public as $$
declare em text;
begin
  select email into em from auth.users where id = auth.uid();
  if em is null then raise exception 'Not signed in'; end if;
  insert into profiles (id, email, name, dept, mobile)
  values (auth.uid(), em, coalesce(p_name,''), coalesce(p_dept,''), coalesce(p_mobile,''))
  on conflict (id) do update set name = excluded.name, dept = excluded.dept, mobile = excluded.mobile,
    status = 'pending', reason = '', requested_at = now()
    where profiles.status = 'rejected';
end $$;

-- ---------------------------------------------------------------- projects
create table public.projects (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);
alter table public.projects enable row level security;
create policy "team reads" on public.projects for select using (public.is_active());
create policy "team creates" on public.projects for insert with check (public.is_active());
create policy "team updates" on public.projects for update using (public.is_active()) with check (public.is_active());
create policy "admin deletes" on public.projects for delete using (public.is_admin());

-- Objects are merged key by key; arrays and plain values are replaced.
create or replace function public.jsonb_deep_merge(a jsonb, b jsonb) returns jsonb
language plpgsql immutable as $$
declare k text; r jsonb;
begin
  if a is null or jsonb_typeof(a) <> 'object' or jsonb_typeof(b) <> 'object' then return b; end if;
  r := a;
  for k in select jsonb_object_keys(b) loop
    if jsonb_typeof(r->k) = 'object' and jsonb_typeof(b->k) = 'object' then
      r := jsonb_set(r, array[k], public.jsonb_deep_merge(r->k, b->k));
    else
      r := jsonb_set(r, array[k], b->k);
    end if;
  end loop;
  return r;
end $$;

create or replace function public.patch_project(p_id text, p_patch jsonb) returns jsonb
language plpgsql security invoker set search_path = public as $$
declare r jsonb;
begin
  update projects set data = jsonb_deep_merge(data, p_patch) where id = p_id returning data into r;
  if r is null then raise exception 'Project not found or no access' using errcode = 'P0002'; end if;
  return r;
end $$;

-- Rules the screen enforces are also enforced here, so they hold for any client.
create or replace function public.guard_project() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  h3 bigint := 3 * 3600 * 1000;
  k text; o jsonb; n jsonb; f text; locked_work boolean; locked_pass boolean;
begin
  new.updated_at := now();
  new.updated_by := public.my_name();
  if public.is_admin() then return new; end if;

  -- times set by the NPD head
  if (old.data->'days') is distinct from (new.data->'days') then
    raise exception 'Only the NPD head can set stage times' using errcode = '42501';
  end if;
  for k in select jsonb_object_keys(coalesce(new.data->'tracks','{}'::jsonb)) loop
    if (old.data#>array['tracks',k,'days']) is distinct from (new.data#>array['tracks',k,'days']) then
      raise exception 'Only the NPD head can set department times' using errcode = '42501';
    end if;
  end loop;
  if coalesce(old.data->>'cert','false') <> coalesce(new.data->>'cert','false') then
    raise exception 'Only the NPD head can add or remove the certification stage' using errcode = '42501';
  end if;

  for k in select jsonb_object_keys(coalesce(old.data->'stages','{}'::jsonb)) loop
    o := old.data#>array['stages',k];
    n := new.data#>array['stages',k];
    if n is null or n = o then continue; end if;
    -- the ageing clock can never be reset
    if (o->>'startTs') is not null and (n->>'startTs') is distinct from (o->>'startTs') then
      raise exception 'The start time of a stage cannot be changed' using errcode = '42501';
    end if;
    if (o->>'dueTs') is not null and (n->>'dueTs') is distinct from (o->>'dueTs') then
      raise exception 'The due time of a stage cannot be changed' using errcode = '42501';
    end if;
    if (n->>'unlockUntil') is distinct from (o->>'unlockUntil') then
      raise exception 'Only the NPD head can approve edits' using errcode = '42501';
    end if;
    if ((n->>'status') = 'na') <> ((o->>'status') = 'na') then
      raise exception 'Only the NPD head can mark a stage not applicable' using errcode = '42501';
    end if;
    if coalesce((o->>'unlockUntil')::bigint, 0) > now_ms then continue; end if;
    locked_pass := (o#>>'{qc,r}') = 'OK' and (o#>>'{qc,t}') is not null and now_ms - (o#>>'{qc,t}')::bigint > h3;
    locked_work := (o->>'status') in ('done','qc') and (o->>'doneTs') is not null and now_ms - (o->>'doneTs')::bigint > h3;
    if locked_pass then
      -- a passed gate is frozen; only an edit request may be added
      if (n - 'unlockReq') is distinct from (o - 'unlockReq') then
        raise exception 'Stage % is locked: ask the NPD head to approve an edit', k using errcode = '42501';
      end if;
    elsif locked_work then
      -- completed work is frozen; the QC inspector can still pass or reject it
      foreach f in array array['files','owner'] loop
        if (n->f) is distinct from (o->f) then
          raise exception 'Stage % is locked: ask the NPD head to approve an edit', k using errcode = '42501';
        end if;
      end loop;
    end if;
  end loop;
  return new;
end $$;
create trigger ozone_guard_project before update on public.projects
  for each row execute function public.guard_project();

create or replace function public.stamp_project() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.created_at := now(); new.updated_at := now(); new.updated_by := public.my_name();
  if not public.is_admin() then new.data := new.data - 'days' - 'cert'; end if; -- times are set by the NPD head
  return new;
end $$;
create trigger ozone_stamp_project before insert on public.projects
  for each row execute function public.stamp_project();

-- ---------------------------------------------------------------- costing (head + PPC only)
create table public.costing (
  project_id text primary key references public.projects on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.costing enable row level security;
create policy "head and PPC read" on public.costing for select using (public.is_admin() or public.is_ppc());
create policy "head writes" on public.costing for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- settings edited in the app
create table public.config (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.config enable row level security;
create policy "team reads config" on public.config for select using (public.is_active());
create policy "head writes config" on public.config for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- notifications
create table public.notes (
  id bigint generated always as identity primary key,
  t bigint not null,
  pid text not null default '',
  pname text not null default '',
  sid text not null default '',
  m text not null,
  by_name text not null default '',
  to_name text not null default '',
  created_at timestamptz not null default now()
);
create index notes_t on public.notes (t desc);
alter table public.notes enable row level security;
create policy "team reads notes" on public.notes for select using (public.is_active());
create policy "team writes notes" on public.notes for insert with check (public.is_active());
create policy "head clears notes" on public.notes for delete using (public.is_admin());
create or replace function public.stamp_note() returns trigger
language plpgsql security definer set search_path = public as $$
begin new.by_name := coalesce(nullif(public.my_name(), ''), new.by_name); return new; end $$;
create trigger ozone_stamp_note before insert on public.notes
  for each row execute function public.stamp_note();

-- ---------------------------------------------------------------- live updates
alter publication supabase_realtime add table public.projects, public.notes, public.config, public.profiles, public.costing;

-- ---------------------------------------------------------------- files
insert into storage.buckets (id, name, public, file_size_limit)
values ('files', 'files', false, 52428800)
on conflict (id) do nothing;

create policy "team reads files" on storage.objects for select
  using (bucket_id = 'files' and public.is_active()
         and (name not like 'costing/%' or public.is_admin() or public.is_ppc()));
create policy "team uploads files" on storage.objects for insert
  with check (bucket_id = 'files' and public.is_active()
              and (name not like 'costing/%' or public.is_admin()));
create policy "uploader or head deletes files" on storage.objects for delete
  using (bucket_id = 'files' and (public.is_admin() or owner_id = auth.uid()::text));

-- ---------------------------------------------------------------- admin helpers
-- Show the admin whether a person has confirmed their email.
alter table public.profiles add column confirmed_at timestamptz;
create or replace function public.sync_confirmed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update profiles set confirmed_at = new.email_confirmed_at where id = new.id;
  return new;
end $$;
create trigger ozone_confirmed after insert or update of email_confirmed_at on auth.users
  for each row execute function public.sync_confirmed();

-- Tell the NPD head about every new or repeated access request.
create or replace function public.note_request() returns trigger
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  if new.status = 'pending' and (tg_op = 'INSERT' or old.status <> 'pending') then
    select admin_name into a from app_settings where id = 1;
    insert into notes (t, pname, m, by_name, to_name)
    values ((extract(epoch from now()) * 1000)::bigint, 'Access request',
            coalesce(nullif(new.name, ''), new.email) || ' (' || new.email || ') asked for access', coalesce(nullif(new.name, ''), new.email), a);
  end if;
  return new;
end $$;
create trigger ozone_note_request after insert or update of status on public.profiles
  for each row execute function public.note_request();
