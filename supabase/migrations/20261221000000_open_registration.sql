-- Registration is open to any email address. Nobody sees any data until the
-- NPD head approves them in the Admin panel.
-- To limit sign-ups to one company domain again, set app_settings.email_domain,
-- e.g.  update public.app_settings set email_domain = 'ozone-india.com';
alter table public.app_settings alter column email_domain drop not null;
alter table public.app_settings alter column email_domain set default null;
update public.app_settings set email_domain = null where id = 1;

create or replace function public.check_email_domain() returns trigger
language plpgsql security definer set search_path = public as $$
declare d text;
begin
  select email_domain into d from app_settings where id = 1;
  if new.email is null or position('@' in new.email) = 0 then
    raise exception 'A valid email address is required' using errcode = 'P0001';
  end if;
  if coalesce(d, '') <> '' and lower(split_part(new.email, '@', 2)) <> lower(d) then
    raise exception 'Only @% email addresses can register', d using errcode = 'P0001';
  end if;
  return new;
end $$;
