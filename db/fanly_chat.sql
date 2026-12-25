-- Fanly real chat: tables, access rules, matching, messages, block and report.
-- Run the whole file once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to run again: it only creates what is missing and replaces the functions.

begin;

-- ---------------------------------------------------------------- tables

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  artist_id text not null check (artist_id ~ '^[a-z]{2,24}$'),
  created_at timestamptz not null default now(),
  last_message_at timestamptz
);

create table if not exists public.chat_members (
  chat_id uuid not null references public.chats (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  -- The number shown to the other fan ("Fan 482"); no real name is ever stored.
  alias_no integer not null check (alias_no between 100 and 999),
  joined_at timestamptz not null default now(),
  primary key (chat_id, user_id)
);
create index if not exists chat_members_user_idx on public.chat_members (user_id);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists messages_chat_created_idx on public.messages (chat_id, created_at);

create table if not exists public.blocks (
  blocker_id uuid not null references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index if not exists blocks_blocked_idx on public.blocks (blocked_id);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats (id) on delete cascade,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  reported_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (chat_id, reporter_id)
);

-- Fans currently waiting for a match.
create table if not exists public.match_queue (
  user_id uuid primary key references auth.users (id) on delete cascade,
  artist_ids text[] not null,
  matched_chat_id uuid references public.chats (id) on delete set null,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- access

alter table public.chats enable row level security;
alter table public.chat_members enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.match_queue enable row level security;

-- Nobody reads or writes the tables directly, except reading messages of
-- one's own chats. Everything else goes through the functions below, which
-- always act as the signed-in user (auth.uid()), never as a user id sent
-- by the app.
revoke all on public.chats, public.chat_members, public.messages,
  public.blocks, public.reports, public.match_queue
  from public, anon, authenticated;
grant select on public.messages to authenticated;

create or replace function public.is_chat_member(p_chat_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.chat_members m
    where m.chat_id = p_chat_id and m.user_id = (select auth.uid())
  );
$$;

drop policy if exists "Members read their chat messages" on public.messages;
create policy "Members read their chat messages" on public.messages
  for select to authenticated
  using (public.is_chat_member(chat_id));

-- ---------------------------------------------------------------- helpers

-- The other fan in a chat the caller belongs to; fails for anyone else.
create or replace function public.fanly_peer(p_chat_id uuid)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_peer uuid;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if not exists (
    select 1 from public.chat_members m where m.chat_id = p_chat_id and m.user_id = v_uid
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select m.user_id into v_peer
  from public.chat_members m
  where m.chat_id = p_chat_id and m.user_id <> v_uid
  limit 1;
  if v_peer is null then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return v_peer;
end;
$$;

-- ---------------------------------------------------------------- matching

-- Call repeatedly while waiting. Returns the chat id once two fans who share
-- an artist are paired, otherwise null (and keeps the caller in the queue).
create or replace function public.find_match(p_artist_ids text[])
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_mine public.match_queue;
  v_peer public.match_queue;
  v_artist text;
  v_chat uuid;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_artist_ids is null
     or cardinality(p_artist_ids) not between 1 and 4
     or exists (select 1 from unnest(p_artist_ids) a where a is null or a !~ '^[a-z]{2,24}$') then
    raise exception 'invalid_artists' using errcode = '22023';
  end if;

  -- One pairing at a time, so two fans can never grab the same partner.
  perform pg_advisory_xact_lock(hashtext('fanly_match'));

  select * into v_mine from public.match_queue q where q.user_id = v_uid;
  if found and v_mine.matched_chat_id is not null then
    delete from public.match_queue q where q.user_id = v_uid;
    return v_mine.matched_chat_id;
  end if;

  select q.* into v_peer
  from public.match_queue q
  where q.user_id <> v_uid
    and q.matched_chat_id is null
    and q.seen_at > now() - interval '15 seconds'
    and q.artist_ids && p_artist_ids
    and not exists (
      select 1 from public.blocks b
      where (b.blocker_id = v_uid and b.blocked_id = q.user_id)
         or (b.blocker_id = q.user_id and b.blocked_id = v_uid)
    )
    and not exists (
      select 1
      from public.chat_members a
      join public.chat_members b on b.chat_id = a.chat_id
      where a.user_id = v_uid and b.user_id = q.user_id
    )
  order by q.created_at
  limit 1;

  if not found then
    insert into public.match_queue (user_id, artist_ids)
    values (v_uid, p_artist_ids)
    on conflict (user_id) do update
      set artist_ids = excluded.artist_ids, seen_at = now();
    return null;
  end if;

  -- The shared artist, preferring the caller's own order (favourite first).
  select t.a into v_artist
  from unnest(p_artist_ids) with ordinality as t(a, ord)
  where t.a = any (v_peer.artist_ids)
  order by t.ord
  limit 1;

  insert into public.chats (artist_id) values (v_artist) returning id into v_chat;
  insert into public.chat_members (chat_id, user_id, alias_no) values
    (v_chat, v_uid, 100 + floor(random() * 900)::int),
    (v_chat, v_peer.user_id, 100 + floor(random() * 900)::int);

  update public.match_queue q set matched_chat_id = v_chat where q.user_id = v_peer.user_id;
  delete from public.match_queue q where q.user_id = v_uid;
  return v_chat;
end;
$$;

create or replace function public.cancel_match()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.match_queue q
  where q.user_id = (select auth.uid()) and q.matched_chat_id is null;
$$;

-- ---------------------------------------------------------------- messages

-- The sender is always the signed-in user; the app cannot choose it.
create or replace function public.send_message(p_chat_id uuid, p_body text)
returns public.messages
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_peer uuid := public.fanly_peer(p_chat_id);
  v_body text := btrim(coalesce(p_body, ''));
  v_row public.messages;
begin
  if char_length(v_body) not between 1 and 2000 then
    raise exception 'invalid_body' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.blocks b
    where (b.blocker_id = v_uid and b.blocked_id = v_peer)
       or (b.blocker_id = v_peer and b.blocked_id = v_uid)
  ) then
    raise exception 'blocked' using errcode = '42501';
  end if;

  insert into public.messages (chat_id, sender_id, body)
  values (p_chat_id, v_uid, v_body)
  returning * into v_row;
  update public.chats c set last_message_at = v_row.created_at where c.id = p_chat_id;
  return v_row;
end;
$$;

-- The caller's chats, newest activity first.
create or replace function public.my_chats()
returns table (
  chat_id uuid,
  artist_id text,
  created_at timestamptz,
  peer_alias integer,
  last_body text,
  last_mine boolean,
  last_at timestamptz,
  blocked boolean,
  reported boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    c.id,
    c.artist_id,
    c.created_at,
    peer.alias_no,
    lm.body,
    lm.sender_id = me.user_id,
    lm.created_at,
    exists (
      select 1 from public.blocks b
      where b.blocker_id = me.user_id and b.blocked_id = peer.user_id
    ),
    exists (
      select 1 from public.reports r
      where r.chat_id = c.id and r.reporter_id = me.user_id
    )
  from public.chat_members me
  join public.chats c on c.id = me.chat_id
  join public.chat_members peer on peer.chat_id = c.id and peer.user_id <> me.user_id
  left join lateral (
    select m.body, m.sender_id, m.created_at
    from public.messages m
    where m.chat_id = c.id
    order by m.created_at desc
    limit 1
  ) lm on true
  where me.user_id = (select auth.uid())
  order by coalesce(lm.created_at, c.created_at) desc;
$$;

-- ---------------------------------------------------------------- block / report

create or replace function public.block_peer(p_chat_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_peer uuid := public.fanly_peer(p_chat_id);
begin
  insert into public.blocks (blocker_id, blocked_id)
  values (auth.uid(), v_peer)
  on conflict do nothing;
end;
$$;

create or replace function public.report_peer(p_chat_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_peer uuid := public.fanly_peer(p_chat_id);
begin
  insert into public.reports (chat_id, reporter_id, reported_id)
  values (p_chat_id, auth.uid(), v_peer)
  on conflict do nothing;
end;
$$;

-- Only signed-in fans (guests included) may call the functions.
revoke all on function
  public.is_chat_member(uuid), public.fanly_peer(uuid), public.find_match(text[]),
  public.cancel_match(), public.send_message(uuid, text), public.my_chats(),
  public.block_peer(uuid), public.report_peer(uuid)
  from public, anon;
grant execute on function
  public.is_chat_member(uuid), public.find_match(text[]), public.cancel_match(),
  public.send_message(uuid, text), public.my_chats(),
  public.block_peer(uuid), public.report_peer(uuid)
  to authenticated;
revoke all on function public.fanly_peer(uuid) from authenticated;

-- ---------------------------------------------------------------- realtime

-- New messages reach the two members of a chat instantly.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;

commit;
