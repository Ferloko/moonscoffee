create table public.gift_cards(
 id uuid primary key default gen_random_uuid(),
 code_hash bytea unique not null,
 recipient text not null check(length(recipient) between 1 and 32),
 sender text not null check(length(sender) between 1 and 32),
 message text not null check(length(message)<=140),
 design integer not null check(design between 0 and 3),
 quantity integer not null check(quantity in (1,2,4)),
 remaining integer not null check(remaining between 0 and quantity),
 operations uuid[] not null default '{}',
 created_at timestamptz not null default now()
);
alter table public.gift_cards enable row level security;
revoke all on public.gift_cards from public,anon,authenticated;
create function public.moon_invitation(code uuid, action text, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 h bytea:=sha256(convert_to(code::text,'UTF8'));
 g public.gift_cards;
 n integer;
 op uuid;
begin
 if action='create' then
  insert into public.gift_cards(code_hash,recipient,sender,message,design,quantity,remaining)
  values(h,trim(payload->>'to'),trim(payload->>'from'),payload->>'note',(payload->>'design')::int,(payload->>'qty')::int,(payload->>'left')::int)
  on conflict(code_hash) do nothing;
 end if;
 select * into g from public.gift_cards where code_hash=h for update;
 if not found then return null; end if;
 if action='use' then
  n:=(payload->>'count')::int;
  op:=(payload->>'operation')::uuid;
  if op is null or n is null or n<1 then raise exception 'invalid'; end if;
  if not op=any(g.operations) then
   if g.remaining<n then return jsonb_build_object('conflict',true,'left',g.remaining); end if;
   update public.gift_cards set remaining=remaining-n,operations=array_append(operations,op) where id=g.id returning * into g;
  end if;
 end if;
 return jsonb_build_object('to',g.recipient,'from',g.sender,'note',g.message,'design',g.design,'qty',g.quantity,'left',g.remaining);
end $$;
revoke all on function public.moon_invitation(uuid,text,jsonb) from public;
grant execute on function public.moon_invitation(uuid,text,jsonb) to anon,authenticated;
