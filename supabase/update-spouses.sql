-- Kakawa Family app: husbands and wives
-- Lets the family record a husband or wife, even before any children are listed.
-- Paste all of this into Supabase > SQL Editor > New query, and tap Run. Safe to run twice.

create table if not exists public.unions (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references public.people(id) on delete cascade,
  b uuid references public.people(id) on delete cascade,
  b_name text check (b_name is null or length(btrim(b_name)) between 2 and 120),
  added_by uuid,
  created_at timestamptz not null default now(),
  check (b is not null or b_name is not null),
  check (a is distinct from b)
);
create unique index if not exists unions_pair on public.unions (least(a, b), greatest(a, b)) where b is not null;
create unique index if not exists unions_named on public.unions (a, lower(btrim(b_name))) where b is null;
alter table public.unions enable row level security;
revoke all on public.unions from anon, authenticated;

-- Husbands and wives the caller may see: approved members see those between approved people; admins see all.
create or replace function public.get_unions() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'a', u.a, 'b', u.b, 'b_name', case when u.b is null then u.b_name end)
                  order by u.created_at), '[]'::jsonb)
  from unions u
  join people pa on pa.id = u.a
  left join people pb on pb.id = u.b
  where is_admin()
     or (is_member() and pa.status = 'approved' and (u.b is null or pb.status = 'approved'))
$$;

-- Record a husband or wife for a person: a member for themselves, an admin for anyone.
-- other_id: someone already in the tree; or other_name: a typed name.
create or replace function public.save_spouse(person uuid, other_id uuid, other_name text) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := my_person(); nm text := nullif(btrim(coalesce(other_name, '')), ''); uid uuid;
begin
  if not is_member() then raise exception 'Only approved family members can do this'; end if;
  if person is null then person := me; end if;
  if person is distinct from me and not is_admin() then raise exception 'Admins only'; end if;
  if other_id is null and nm is null then raise exception 'Choose a person or type a name'; end if;
  if other_id = person then raise exception 'A person cannot marry themselves'; end if;
  if other_id is not null then
    if not exists (select 1 from people where id = other_id and (status = 'approved' or is_admin())) then raise exception 'Not found'; end if;
    select id into uid from unions where least(a, b) = least(person, other_id) and greatest(a, b) = greatest(person, other_id);
    if uid is not null then return uid; end if;
    -- If this person was typed by name before, link that entry instead of adding a second one.
    update unions set b = other_id, b_name = null
      where id = (select u.id from unions u join people o on o.id = other_id
                  where u.a = person and u.b is null and lower(btrim(u.b_name)) = lower(btrim(o.full_name)) limit 1)
      returning id into uid;
    if uid is not null then return uid; end if;
    insert into unions(a, b, added_by) values (person, other_id, auth.uid()) returning id into uid;
  else
    select id into uid from unions where a = person and b is null and lower(btrim(b_name)) = lower(nm);
    if uid is not null then return uid; end if;
    insert into unions(a, b_name, added_by) values (person, left(nm, 120), auth.uid()) returning id into uid;
  end if;
  return uid;
end $$;

-- Remove a husband or wife entry: one of the two people, or an admin.
create or replace function public.remove_spouse(union_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := my_person();
begin
  if not is_member() then raise exception 'Only approved family members can do this'; end if;
  delete from unions where id = union_id and (is_admin() or a = me or b = me);
end $$;

revoke execute on function public.get_unions(), public.save_spouse(uuid, uuid, text), public.remove_spouse(uuid) from public, anon;
grant execute on function public.get_unions(), public.save_spouse(uuid, uuid, text), public.remove_spouse(uuid) to authenticated;
