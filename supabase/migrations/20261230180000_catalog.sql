create table public.profiles(
 id uuid primary key references auth.users on delete cascade,
 version int not null default 1, data jsonb not null);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select,insert,update on public.profiles to authenticated;
create policy own_profile on public.profiles to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));

create table public.stores(
 uid uuid primary key default gen_random_uuid(), owner_id uuid not null references public.profiles on delete cascade,
 local_id int not null, name text not null, category text, color text, logo text, tagline text,
 fee numeric, open boolean not null, unique(owner_id,local_id));
create table public.products(
 store_id uuid references public.stores on delete cascade, index int, name text not null,
 category text, price numeric not null check(price>=0), stock int not null check(stock>=0), image text,
 primary key(store_id,index));
alter table public.stores enable row level security;
alter table public.products enable row level security;
revoke all on public.stores,public.products from anon,authenticated;
grant select(uid,name,category,color,logo,tagline,fee,open) on public.stores to authenticated,anon;
grant select on public.products to authenticated,anon;
create policy visible_store on public.stores for select using(open);
create policy visible_products on public.products for select using(exists(select from public.stores where uid=store_id and open));

create schema if not exists private;
create function private.publish_catalog() returns trigger language plpgsql set search_path='' as $$
begin
 new.version:=old.version+1;
 return new;
end $$;
create trigger profile_version before update on public.profiles for each row execute function private.publish_catalog();
create function private.sync_catalog() returns trigger language plpgsql security definer set search_path='' as $$
declare s jsonb; sid uuid;
begin
 if tg_op='UPDATE' and new.data->'shops'=old.data->'shops' and new.data->'products'=old.data->'products' then return new; end if;
 for s in select value from jsonb_array_elements(new.data->'shops') where value @> '{"mine":true}' loop
 insert into public.stores(uid,owner_id,local_id,name,category,color,logo,tagline,fee,open)
 values((s->>'uid')::uuid,new.id,(s->>'id')::int,s->>'name',s->>'category',s->>'color',s->>'logo',s->>'tagline',(s->>'fee')::numeric,(s->>'open')::boolean)
 on conflict(owner_id,local_id) do update set name=excluded.name,category=excluded.category,color=excluded.color,logo=excluded.logo,tagline=excluded.tagline,fee=excluded.fee,open=excluded.open
 returning uid into sid;
 delete from public.products where store_id=sid;
 insert into public.products select sid,(p->>'id')::int,p->>'name',p->>'category',(p->>'price')::numeric,(p->>'stock')::int,p->>'image'
 from jsonb_array_elements(new.data->'products') p where p->'shop'=s->'id';
 end loop;
 return new;
end $$;
create trigger sync_catalog after insert or update on public.profiles for each row execute function private.sync_catalog();
revoke execute on function private.sync_catalog(), private.publish_catalog() from public,anon,authenticated;
