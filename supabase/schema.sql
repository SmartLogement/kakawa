-- Kakawa Family app: database.
-- One family per project. Everything is private: people see family data only once a family admin approves them.
-- Reads of the family tree go through get_family(), which hides children's (under 18) details
-- from everyone except their parents and the admins. Parentage is what members declare; it says nothing about biology.

create extension if not exists pgcrypto;

-- Settings (one row) ------------------------------------------------------
create table public.settings (
  id int primary key default 1 check (id = 1),
  family_name text not null default 'Kakawa Family (Woduba)',
  join_code text not null,
  meeting_place text not null default 'Family compound, Kakawa Street, Lagos Island',
  story text check (length(story) <= 20000),
  updated_at timestamptz not null default now()
);

-- People in the family tree (members, ancestors, children) ----------------
create table public.people (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(btrim(full_name)) between 2 and 120),
  other_names text check (length(other_names) <= 200),
  sex text check (sex in ('m','f')),
  birth_year int check (birth_year between 1700 and 2100),
  minor boolean not null default false,          -- set when added as a child with no birth year
  living boolean not null default true,
  branch text check (length(branch) <= 80),
  father_id uuid references public.people(id) on delete set null,
  mother_id uuid references public.people(id) on delete set null,
  father_name text check (length(father_name) <= 120),   -- typed name when the parent isn't linked yet
  mother_name text check (length(mother_name) <= 120),
  photo_path text check (length(photo_path) <= 200),
  status text not null default 'pending' check (status in ('pending','approved')),
  added_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (father_id is distinct from id and mother_id is distinct from id)
);
create index on public.people(father_id);
create index on public.people(mother_id);

-- App accounts (one per phone sign-in) -------------------------------------
create table public.accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  person_id uuid references public.people(id) on delete set null,
  role text not null default 'member' check (role in ('member','admin')),
  approved boolean not null default false,
  phone text check (length(phone) <= 30),
  share_phone boolean not null default false,
  town text check (length(town) <= 80),
  consent_at timestamptz,
  joined_at timestamptz not null default now()
);

-- Corrections and parentage questions: seen only by admins and the person who raised them.
create table public.flags (
  id uuid primary key default gen_random_uuid(),
  person_id uuid references public.people(id) on delete cascade,
  note text not null check (length(btrim(note)) between 2 and 1000),
  raised_by uuid references auth.users(id) on delete set null,
  raised_at timestamptz not null default now(),
  resolved boolean not null default false
);

create table public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 2 and 120),
  body text check (length(body) <= 4000),
  category text not null default 'general' check (category in ('general','urgent','celebration','remembrance')),
  posted_by uuid default auth.uid() references auth.users(id) on delete set null,
  posted_at timestamptz not null default now()
);

create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 2 and 120),
  starts_at timestamptz not null,
  place text check (length(place) <= 200),
  notes text check (length(notes) <= 4000),
  cancelled boolean not null default false,
  posted_by uuid default auth.uid() references auth.users(id) on delete set null,
  posted_at timestamptz not null default now()
);

create table public.rsvps (
  meeting_id uuid references public.meetings(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  answer text not null check (answer in ('yes','maybe','no')),
  primary key (meeting_id, user_id)
);

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique check (length(endpoint) <= 1000),
  p256dh text not null, auth text not null,
  created_at timestamptz not null default now()
);

create table public.phone_codes (
  code text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null
);

-- Row rules ---------------------------------------------------------------
alter table public.settings enable row level security;
alter table public.people enable row level security;
alter table public.accounts enable row level security;
alter table public.flags enable row level security;
alter table public.notices enable row level security;
alter table public.meetings enable row level security;
alter table public.rsvps enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.phone_codes enable row level security;

revoke all on all tables in schema public from anon;
revoke all on public.settings, public.people, public.accounts, public.flags, public.push_subscriptions, public.phone_codes from authenticated;
grant select, insert, delete on public.notices, public.meetings to authenticated;
grant update (cancelled, title, starts_at, place, notes) on public.meetings to authenticated;
grant select, insert, update, delete on public.rsvps to authenticated;

create or replace function public.is_member() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from accounts where user_id = auth.uid() and approved) $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from accounts where user_id = auth.uid() and approved and role = 'admin') $$;

create policy notices_read on public.notices for select to authenticated using (is_member());
create policy notices_post on public.notices for insert to authenticated with check (is_admin() and posted_by = auth.uid());
create policy notices_del on public.notices for delete to authenticated using (is_admin());

create policy meetings_read on public.meetings for select to authenticated using (is_member());
create policy meetings_post on public.meetings for insert to authenticated with check (is_admin() and posted_by = auth.uid());
create policy meetings_edit on public.meetings for update to authenticated using (is_admin()) with check (is_admin());
create policy meetings_del on public.meetings for delete to authenticated using (is_admin());

create policy rsvps_read on public.rsvps for select to authenticated using (is_member());
create policy rsvps_mine on public.rsvps for insert to authenticated with check (is_member() and user_id = auth.uid());
create policy rsvps_upd on public.rsvps for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy rsvps_del on public.rsvps for delete to authenticated using (user_id = auth.uid());

-- Helpers -------------------------------------------------------------------
create or replace function public.my_person() returns uuid language sql stable security definer set search_path = public as
$$ select person_id from accounts where user_id = auth.uid() $$;

-- Under 18 now (or added as a child with no birth year).
create or replace function public.is_minor(p public.people) returns boolean language sql stable as
$$ select case when p.birth_year is not null then p.birth_year > extract(year from now())::int - 18 else p.minor end $$;

-- Join with the family code. The very first person to join becomes the first admin.
create or replace function public.join_family(code text) returns text language plpgsql security definer set search_path = public as $$
declare first boolean;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if exists (select 1 from accounts where user_id = auth.uid()) then return 'already'; end if;
  if not exists (select 1 from settings where upper(join_code) = upper(btrim(code))) then raise exception 'That family code is not right'; end if;
  perform pg_advisory_xact_lock(4242);
  first := not exists (select 1 from accounts where role = 'admin');
  insert into accounts(user_id, role, approved) values (auth.uid(), case when first then 'admin' else 'member' end, first);
  return case when first then 'admin' else 'pending' end;
end $$;

-- Save my own details (registration, and later edits).
-- p: full_name, other_names, sex, birth_year, branch, town, phone, share_phone, photo_path,
--    father_name, mother_name, consent
create or replace function public.save_me(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare a accounts; pid uuid; ph text := nullif(btrim(p->>'photo_path'),'');
begin
  select * into a from accounts where user_id = auth.uid();
  if a.user_id is null then raise exception 'Join the family first'; end if;
  if a.consent_at is null and coalesce((p->>'consent')::boolean,false) is not true then raise exception 'Please tick the consent box'; end if;
  if ph is not null and ph not like auth.uid()::text || '/%' then raise exception 'Bad photo'; end if;
  pid := a.person_id;
  if pid is null then
    insert into people(full_name, other_names, sex, birth_year, branch, father_name, mother_name, photo_path, status, added_by)
    values (btrim(p->>'full_name'), nullif(btrim(p->>'other_names'),''), nullif(p->>'sex',''), nullif(p->>'birth_year','')::int,
            nullif(btrim(p->>'branch'),''), nullif(btrim(p->>'father_name'),''), nullif(btrim(p->>'mother_name'),''), ph,
            case when a.approved then 'approved' else 'pending' end, auth.uid())
    returning id into pid;
  else
    update people set full_name = btrim(p->>'full_name'), other_names = nullif(btrim(p->>'other_names'),''),
      sex = nullif(p->>'sex',''), birth_year = nullif(p->>'birth_year','')::int, branch = nullif(btrim(p->>'branch'),''),
      -- typed parent names only matter until an admin links the parent
      father_name = case when father_id is null then nullif(btrim(p->>'father_name'),'') else father_name end,
      mother_name = case when mother_id is null then nullif(btrim(p->>'mother_name'),'') else mother_name end,
      photo_path = coalesce(ph, photo_path)
    where id = pid;
  end if;
  update accounts set person_id = pid, town = nullif(btrim(p->>'town'),''), phone = nullif(btrim(p->>'phone'),''),
    share_phone = coalesce((p->>'share_phone')::boolean,false), consent_at = coalesce(consent_at, now())
  where user_id = auth.uid();
  return pid;
end $$;

-- Add or edit one of my children. p: id (to edit), full_name, other_names, sex, birth_year, under18,
--   other_parent_id, other_parent_name, living
create or replace function public.save_child(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me people; a accounts; cid uuid := nullif(p->>'id','')::uuid; c people; op uuid := nullif(p->>'other_parent_id','')::uuid;
  f uuid; m uuid; fn text; mn text; opn text := nullif(btrim(p->>'other_parent_name'),'');
begin
  select * into a from accounts where user_id = auth.uid();
  select * into me from people where id = a.person_id;
  if me.id is null then raise exception 'Save your own details first'; end if;
  if me.sex is null then raise exception 'Add whether you are male or female first'; end if;
  if op is not null and not (a.approved and exists (select 1 from people where id = op and status = 'approved')) then op := null; end if;
  if me.sex = 'm' then f := me.id; m := op; mn := case when op is null then opn end;
  else m := me.id; f := op; fn := case when op is null then opn end; end if;
  if cid is null then
    insert into people(full_name, other_names, sex, birth_year, minor, living, father_id, mother_id, father_name, mother_name, status, added_by)
    values (btrim(p->>'full_name'), nullif(btrim(p->>'other_names'),''), nullif(p->>'sex',''), nullif(p->>'birth_year','')::int,
            coalesce((p->>'under18')::boolean,false), coalesce((p->>'living')::boolean,true), f, m, fn, mn,
            case when a.approved then 'approved' else 'pending' end, auth.uid())
    returning id into cid;
  else
    select * into c from people where id = cid;
    if c.id is null or not (c.father_id = me.id or c.mother_id = me.id) then raise exception 'Not your child'; end if;
    update people set full_name = btrim(p->>'full_name'), other_names = nullif(btrim(p->>'other_names'),''),
      sex = nullif(p->>'sex',''), birth_year = nullif(p->>'birth_year','')::int, minor = coalesce((p->>'under18')::boolean,false),
      living = coalesce((p->>'living')::boolean,true),
      father_id = case when me.sex='m' then me.id else coalesce(f, father_id) end,
      mother_id = case when me.sex='f' then me.id else coalesce(m, mother_id) end,
      father_name = case when me.sex='f' and coalesce(f, father_id) is null then fn else null end,
      mother_name = case when me.sex='m' and coalesce(m, mother_id) is null then mn else null end
    where id = cid;
  end if;
  return cid;
end $$;

-- Remove a child I added by mistake (only if nobody else is linked below them and no account uses them).
create or replace function public.remove_child(child uuid) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := my_person();
begin
  if not exists (select 1 from people where id = child and (father_id = me or mother_id = me) and (added_by = auth.uid() or is_admin())) then
    raise exception 'You can only remove a child you added'; end if;
  if exists (select 1 from people where father_id = child or mother_id = child) or exists (select 1 from accounts where person_id = child) then
    raise exception 'This person has their own family or account in the app. Ask an admin.'; end if;
  delete from people where id = child;
end $$;

-- Ask admins to check something (a correction, or a question about parentage). Private to admins.
create or replace function public.raise_flag(person uuid, note text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from accounts where user_id = auth.uid()) then raise exception 'Join the family first'; end if;
  insert into flags(person_id, note, raised_by) values (person, btrim(note), auth.uid());
end $$;

-- Everything the app shows, with the privacy rules applied.
create or replace function public.get_family() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare a accounts; admin boolean; mine uuid; res jsonb;
begin
  select * into a from accounts where user_id = auth.uid();
  if a.user_id is null then return jsonb_build_object('joined', false); end if;
  admin := a.approved and a.role = 'admin'; mine := a.person_id;
  res := jsonb_build_object('joined', true, 'approved', a.approved, 'role', a.role, 'person_id', a.person_id,
    'phone', a.phone, 'share_phone', a.share_phone, 'town', a.town, 'consented', a.consent_at is not null,
    'settings', (select jsonb_build_object('family_name', family_name, 'meeting_place', meeting_place, 'story', case when a.approved then story end,
                  'join_code', case when admin then join_code end) from settings));
  res := res || jsonb_build_object('people', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', p.id, 'full_name', p.full_name, 'other_names', p.other_names, 'sex', p.sex, 'living', p.living, 'branch', p.branch,
      'father_id', p.father_id, 'mother_id', p.mother_id, 'father_name', p.father_name, 'mother_name', p.mother_name,
      'status', p.status, 'minor', is_minor(p),
      'mine', (p.id = mine or p.father_id = mine or p.mother_id = mine),
      'birth_year', case when not is_minor(p) or admin or p.id = mine or p.father_id = mine or p.mother_id = mine then p.birth_year end,
      'photo_path', case when not is_minor(p) or admin or p.father_id = mine or p.mother_id = mine then p.photo_path end,
      'has_account', exists (select 1 from accounts x where x.person_id = p.id and x.approved),
      'phone', (select x.phone from accounts x where x.person_id = p.id and x.approved and (x.share_phone or admin) and not is_minor(p) limit 1),
      'town', (select x.town from accounts x where x.person_id = p.id and x.approved and not is_minor(p) limit 1)
    ) order by p.full_name)
    from people p
    where (a.approved and p.status = 'approved')
       or admin
       or p.id = mine or p.father_id = mine or p.mother_id = mine), '[]'::jsonb));
  if admin then
    res := res || jsonb_build_object(
      'pending', coalesce((select jsonb_agg(jsonb_build_object('user_id', x.user_id, 'person_id', x.person_id, 'joined_at', x.joined_at,
                 'phone', x.phone, 'town', x.town) order by x.joined_at) from accounts x where not x.approved), '[]'::jsonb),
      'admins', coalesce((select jsonb_agg(x.person_id) from accounts x where x.role = 'admin' and x.approved), '[]'::jsonb),
      'flags', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'person_id', f.person_id, 'note', f.note, 'raised_at', f.raised_at,
                 'by', (select x.person_id from accounts x where x.user_id = f.raised_by)) order by f.raised_at desc)
                 from flags f where not f.resolved), '[]'::jsonb));
  else
    res := res || jsonb_build_object('my_flags', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'person_id', f.person_id, 'note', f.note, 'raised_at', f.raised_at))
                 from flags f where f.raised_by = auth.uid() and not f.resolved), '[]'::jsonb));
  end if;
  return res;
end $$;

-- Admin tools ---------------------------------------------------------------
create or replace function public.admin_approve(member uuid, same_as uuid default null) returns void language plpgsql security definer set search_path = public as $$
declare a accounts;
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  select * into a from accounts where user_id = member;
  if a.user_id is null then raise exception 'Not found'; end if;
  if same_as is not null and same_as <> a.person_id then
    -- This newcomer is someone already in the tree: keep the tree's record, move their children to it.
    update people set father_id = same_as where father_id = a.person_id;
    update people set mother_id = same_as where mother_id = a.person_id;
    update people t set photo_path = coalesce(t.photo_path, s.photo_path), birth_year = coalesce(t.birth_year, s.birth_year),
      other_names = coalesce(t.other_names, s.other_names), sex = coalesce(t.sex, s.sex),
      father_name = case when t.father_id is null then coalesce(t.father_name, s.father_name) end,
      mother_name = case when t.mother_id is null then coalesce(t.mother_name, s.mother_name) end
    from people s where t.id = same_as and s.id = a.person_id;
    update accounts set person_id = same_as where user_id = member;
    delete from people where id = a.person_id;
    a.person_id := same_as;
  end if;
  update accounts set approved = true where user_id = member;
  update people set status = 'approved' where id = a.person_id or ((father_id = a.person_id or mother_id = a.person_id) and status = 'pending');
end $$;

create or replace function public.admin_decline(member uuid) returns void language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  select person_id into pid from accounts where user_id = member and not approved;
  delete from accounts where user_id = member and not approved;
  if pid is not null then
    delete from people where (father_id = pid or mother_id = pid) and status = 'pending';
    delete from people where id = pid and status = 'pending';
  end if;
end $$;

-- Add an ancestor or relative who doesn't use the app. Returns the new id.
create or replace function public.admin_add_person(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  insert into people(full_name, other_names, sex, birth_year, minor, living, branch, father_id, mother_id, photo_path, status, added_by)
  values (btrim(p->>'full_name'), nullif(btrim(p->>'other_names'),''), nullif(p->>'sex',''), nullif(p->>'birth_year','')::int,
          coalesce((p->>'under18')::boolean,false), coalesce((p->>'living')::boolean,true), nullif(btrim(p->>'branch'),''),
          nullif(p->>'father_id','')::uuid, nullif(p->>'mother_id','')::uuid, nullif(p->>'photo_path',''), 'approved', auth.uid())
  returning id into pid;
  return pid;
end $$;

-- Edit anyone's tree record. Only the keys given are changed.
create or replace function public.admin_edit_person(pid uuid, p jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  if (p ? 'father_id' and p->>'father_id' = pid::text) or (p ? 'mother_id' and p->>'mother_id' = pid::text) then raise exception 'A person cannot be their own parent'; end if;
  update people set
    full_name = case when p ? 'full_name' then btrim(p->>'full_name') else full_name end,
    other_names = case when p ? 'other_names' then nullif(btrim(p->>'other_names'),'') else other_names end,
    sex = case when p ? 'sex' then nullif(p->>'sex','') else sex end,
    birth_year = case when p ? 'birth_year' then nullif(p->>'birth_year','')::int else birth_year end,
    living = case when p ? 'living' then (p->>'living')::boolean else living end,
    branch = case when p ? 'branch' then nullif(btrim(p->>'branch'),'') else branch end,
    father_id = case when p ? 'father_id' then nullif(p->>'father_id','')::uuid else father_id end,
    mother_id = case when p ? 'mother_id' then nullif(p->>'mother_id','')::uuid else mother_id end,
    father_name = case when p ? 'father_id' and nullif(p->>'father_id','') is not null then null when p ? 'father_name' then nullif(btrim(p->>'father_name'),'') else father_name end,
    mother_name = case when p ? 'mother_id' and nullif(p->>'mother_id','') is not null then null when p ? 'mother_name' then nullif(btrim(p->>'mother_name'),'') else mother_name end,
    photo_path = case when p ? 'photo_path' then nullif(p->>'photo_path','') else photo_path end
  where id = pid;
end $$;

-- Remove a record (only one with no children and no account).
create or replace function public.admin_remove_person(pid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  if exists (select 1 from people where father_id = pid or mother_id = pid) or exists (select 1 from accounts where person_id = pid) then
    raise exception 'This person has children or an account in the app, so they stay in the tree.'; end if;
  delete from people where id = pid;
end $$;

create or replace function public.admin_set_role(member_person uuid, make_admin boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  if not make_admin and (select count(*) from accounts where role = 'admin' and approved) <= 1
     and exists (select 1 from accounts where person_id = member_person and role = 'admin') then
    raise exception 'The family needs at least one admin'; end if;
  update accounts set role = case when make_admin then 'admin' else 'member' end where person_id = member_person and approved;
end $$;

create or replace function public.admin_resolve_flag(fid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  update flags set resolved = true where id = fid;
end $$;

create or replace function public.admin_settings(p jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  update settings set
    story = case when p ? 'story' then nullif(p->>'story','') else story end,
    meeting_place = case when p ? 'meeting_place' then coalesce(nullif(btrim(p->>'meeting_place'),''), meeting_place) else meeting_place end,
    join_code = case when p ? 'new_code' then upper(substr(md5(gen_random_uuid()::text), 1, 6)) else join_code end,
    updated_at = now();
end $$;

-- Leave the app and remove my details (Nigeria Data Protection Act: right to erasure).
create or replace function public.delete_me() returns void language plpgsql security definer set search_path = public as $$
declare pid uuid := my_person();
begin
  if pid is not null then
    if exists (select 1 from people where father_id = pid or mother_id = pid) then
      -- Keep the name so the children stay linked in the tree; remove everything else, and tell the admins.
      update people set photo_path = null, birth_year = null, other_names = null where id = pid;
      insert into flags(person_id, note, raised_by) values (pid, 'Left the app and asked for their details to be removed. Their name stays only to keep their children linked. Check with them if their name should go too.', null);
    else
      delete from people where id = pid;
    end if;
  end if;
  delete from push_subscriptions where user_id = auth.uid();
  delete from rsvps where user_id = auth.uid();
  delete from accounts where user_id = auth.uid();
end $$;

-- Phone notifications ---------------------------------------------------------
create or replace function public.save_push(ep text, key_p256dh text, key_auth text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from accounts where user_id = auth.uid()) then raise exception 'Join the family first'; end if;
  insert into push_subscriptions(user_id, endpoint, p256dh, auth) values (auth.uid(), ep, key_p256dh, key_auth)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
end $$;

-- Moving to another phone (or from the browser to the home-screen app) --------
create or replace function public.make_phone_code() returns text language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if not exists (select 1 from accounts where user_id = auth.uid()) then raise exception 'Join the family first'; end if;
  delete from phone_codes where user_id = auth.uid() or expires_at < now();
  c := lpad((floor(random() * 1e8))::bigint::text, 8, '0');
  insert into phone_codes(code, user_id, expires_at) values (c, auth.uid(), now() + interval '15 minutes');
  return c;
end $$;

create or replace function public.claim_phone_code(phone_code text) returns void language plpgsql security definer set search_path = public as $$
declare src uuid; c text := regexp_replace(phone_code, '\D', '', 'g');
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  delete from phone_codes where code = c and expires_at > now() returning user_id into src;
  if src is null then raise exception 'That code does not work'; end if;
  if src = auth.uid() then return; end if;
  if exists (select 1 from accounts where user_id = auth.uid() and person_id is not null) then raise exception 'This phone is already set up'; end if;
  delete from accounts where user_id = auth.uid();
  update accounts set user_id = auth.uid() where user_id = src;
  update people set added_by = auth.uid() where added_by = src;
  update rsvps set user_id = auth.uid() where user_id = src;
  update push_subscriptions set user_id = auth.uid() where user_id = src;
  update notices set posted_by = auth.uid() where posted_by = src;
  update meetings set posted_by = auth.uid() where posted_by = src;
end $$;

-- Who may call what
revoke execute on all functions in schema public from public, anon;
grant execute on function public.is_member(), public.is_admin(), public.my_person(), public.is_minor(public.people),
  public.join_family(text), public.save_me(jsonb), public.save_child(jsonb), public.remove_child(uuid), public.raise_flag(uuid, text),
  public.get_family(), public.admin_approve(uuid, uuid), public.admin_decline(uuid), public.admin_add_person(jsonb),
  public.admin_edit_person(uuid, jsonb), public.admin_remove_person(uuid), public.admin_set_role(uuid, boolean),
  public.admin_resolve_flag(uuid), public.admin_settings(jsonb), public.delete_me(), public.save_push(text, text, text),
  public.make_phone_code(), public.claim_phone_code(text) to authenticated;

-- Photos: private bucket. Each person uploads into their own folder; approved members can view.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 2000000, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy photos_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy photos_read on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (public.is_member() or (storage.foldername(name))[1] = auth.uid()::text));
create policy photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- Live updates for notices and meetings
alter publication supabase_realtime add table public.notices, public.meetings;

-- The family row with a random join code
insert into public.settings(join_code) values (upper(substr(md5(gen_random_uuid()::text), 1, 6)));

-- ===========================================================================
-- Later updates (already applied to the live database on December 11, 2026)
-- ===========================================================================

-- Update: push_keys. The notify function makes its own phone-alert keys the
-- first time it runs and keeps them here. Nobody but the function can read them.
create table if not exists public.private_push_keys (
  id int primary key default 1 check (id = 1),
  public_key text not null,
  private_jwk jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.private_push_keys enable row level security;
revoke all on public.private_push_keys from anon, authenticated;

-- Update: clear_join_codes. Family codes use letters and numbers that can't be
-- mistaken for each other (no 0/O, 1/I/L).
create or replace function public.new_join_code() returns text language plpgsql volatile set search_path = public as $$
declare alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; c text := ''; i int;
begin
  for i in 1..6 loop c := c || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); end loop;
  return c;
end $$;
revoke execute on function public.new_join_code() from public, anon, authenticated;

create or replace function public.admin_settings(p jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  update settings set
    story = case when p ? 'story' then nullif(p->>'story','') else story end,
    meeting_place = case when p ? 'meeting_place' then coalesce(nullif(btrim(p->>'meeting_place'),''), meeting_place) else meeting_place end,
    join_code = case when p ? 'new_code' then new_join_code() else join_code end,
    updated_at = now();
end $$;
update public.settings set join_code = public.new_join_code();

-- Update: husbands and wives (Lorenzo pastes this in the SQL Editor; same as update-spouses.sql)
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
