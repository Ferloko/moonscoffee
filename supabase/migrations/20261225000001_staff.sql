create table public.staff_members(
 id uuid primary key default gen_random_uuid(),
 email text unique not null check (email=lower(trim(email)) and length(email) between 3 and 254),
 access_code uuid not null default gen_random_uuid(),
 active boolean not null default true
);
alter table public.staff_members enable row level security;
revoke all on public.staff_members from anon,authenticated,public;
create table public.staff_sessions(
 token_hash bytea primary key,
 member uuid not null references public.staff_members on delete cascade,
 code_hash bytea not null,
 expires_at timestamptz not null default now()+interval '8 hours'
);
alter table public.staff_sessions enable row level security;
revoke all on public.staff_sessions from anon,authenticated,public;

create function public.moon_staff(action text,token uuid,login text default null,secret uuid default null)
returns text language plpgsql security definer set search_path='' as $$
declare
 h bytea:=sha256(convert_to(token::text,'UTF8'));
 account public.staff_members;
begin
 if token is null then return null; end if;
 if action='login' then
   select * into account from public.staff_members where active and email=lower(trim(login)) and access_code=secret;
   if not found then return null; end if;
   delete from public.staff_sessions where expires_at<=now();
   insert into public.staff_sessions(token_hash,member,code_hash)
     values(h,account.id,sha256(convert_to(account.access_code::text,'UTF8')));
   return account.email;
 elsif action='logout' then
   delete from public.staff_sessions where token_hash=h;
   return null;
 elsif action='check' then
   return (select m.email from public.staff_members m join public.staff_sessions s on s.member=m.id
     where m.active and s.token_hash=h and s.expires_at>now()
     and s.code_hash=sha256(convert_to(m.access_code::text,'UTF8')));
 end if;
 return null;
end $$;
revoke all on function public.moon_staff(text,uuid,text,uuid) from public;
grant execute on function public.moon_staff(text,uuid,text,uuid) to anon;
