-- Checks for db/fanly_chat.sql. Runs on a throwaway Postgres only (never on the
-- live project): it creates users and rolls everything back at the end.
\set ON_ERROR_STOP 1
begin;
insert into auth.users (id) values
  ('00000000-0000-0000-0000-00000000000a'),
  ('00000000-0000-0000-0000-00000000000b'),
  ('00000000-0000-0000-0000-00000000000c');
create temp table t (k text primary key, v text);
grant all on t to authenticated, anon;

create function pg_temp.expect_fail(p_sql text, p_like text) returns void language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if sqlerrm not like p_like then raise exception 'wrong error for [%]: %', p_sql, sqlerrm; end if;
    return;
  end;
  raise exception 'expected failure: %', p_sql;
end $$;
create function pg_temp.check(p_ok boolean, p_what text) returns void language plpgsql as $$
begin
  if p_ok is not true then raise exception 'FAILED: %', p_what; end if;
  raise notice 'ok: %', p_what;
end $$;

set local role authenticated;

-- A waits, B is paired with A, A learns of the same chat.
set local "request.jwt.claim.sub" = '00000000-0000-0000-0000-00000000000a';
select pg_temp.check(public.find_match(array['elissa','nancy']) is null, 'first fan waits');
set local "request.jwt.claim.sub" = '00000000-0000-0000-0000-00000000000b';
insert into t select 'chat', public.find_match(array['nancy'])::text;
select pg_temp.check((select v from t where k = 'chat') is not null, 'second fan is matched');
set local "request.jwt.claim.sub" = '00000000-0000-0000-0000-00000000000a';
select pg_temp.check(public.find_match(array['elissa','nancy'])::text = (select v from t where k = 'chat'), 'first fan gets the same chat');
select pg_temp.check((select artist_id from public.my_chats()) = 'nancy', 'chat is about the shared artist');

-- A sends; B reads it; the sender is A whatever the app says.
select pg_temp.check((public.send_message((select v from t where k='chat')::uuid, '  hi  ')).body = 'hi', 'message is trimmed and stored');
set local "request.jwt.claim.sub" = '00000000-0000-0000-0000-00000000000b';
select pg_temp.check((select count(*) from public.messages) = 1, 'other member reads the message');
select pg_temp.check((select sender_id from public.messages) = '00000000-0000-0000-0000-00000000000a', 'sender is the signed-in fan');
select pg_temp.check((select not last_mine from public.my_chats()), 'inbox shows it as received');
select pg_temp.expect_fail($q$insert into public.messages (chat_id, sender_id, body) select chat_id, '00000000-0000-0000-0000-00000000000a', 'fake' from public.messages limit 1$q$, '%permission denied%');
select pg_temp.expect_fail($q$update public.messages set body = 'edited'$q$, '%permission denied%');
select pg_temp.expect_fail($q$select * from public.chat_members$q$, '%permission denied%');
select pg_temp.expect_fail($q$select public.send_message((select v from t where k='chat')::uuid, '   ')$q$, 'invalid_body');

-- C is a stranger: sees nothing, cannot write, block or report.
set local "request.jwt.claim.sub" = '00000000-0000-0000-0000-00000000000c';
select pg_temp.check((select count(*) from public.messages) = 0, 'stranger reads no messages');
select pg_temp.check((select count(*) from public.my_chats()) = 0, 'stranger has no chats');
select pg_temp.expect_fail($q$select public.send_message((select v from t where k='chat')::uuid, 'x')$q$, 'forbidden');
select pg_temp.expect_fail($q$select public.block_peer((select v from t where k='chat')::uuid)$q$, 'forbidden');
select pg_temp.expect_fail($q$select public.report_peer((select v from t where k='chat')::uuid)$q$, 'forbidden');
select pg_temp.expect_fail($q$select public.find_match(array['DROP TABLE'])$q$, 'invalid_artists');

-- Report twice counts once; block stops messages both ways and future matches.
set local "request.jwt.claim.sub" = '00000000-0000-0000-0000-00000000000b';
select public.report_peer((select v from t where k='chat')::uuid);
select public.report_peer((select v from t where k='chat')::uuid);
select public.block_peer((select v from t where k='chat')::uuid);
select pg_temp.check((select blocked and reported from public.my_chats()), 'blocker sees chat as blocked and reported');
select pg_temp.expect_fail($q$select public.send_message((select v from t where k='chat')::uuid, 'x')$q$, 'blocked');
set local "request.jwt.claim.sub" = '00000000-0000-0000-0000-00000000000a';
select pg_temp.expect_fail($q$select public.send_message((select v from t where k='chat')::uuid, 'x')$q$, 'blocked');
select pg_temp.check((select not blocked from public.my_chats()), 'blocked fan is not told');
select pg_temp.check(public.find_match(array['nancy']) is null, 'blocked fan waits');
set local "request.jwt.claim.sub" = '00000000-0000-0000-0000-00000000000b';
select pg_temp.check(public.find_match(array['nancy']) is null, 'blocked pair is never matched again');

-- Signed-out visitors can do nothing.
reset role;
select pg_temp.check((select count(*) from public.reports) = 1, 'one report stored');
set local role anon;
set local "request.jwt.claim.sub" = '';
select pg_temp.expect_fail($q$select public.my_chats()$q$, '%permission denied%');
select pg_temp.expect_fail($q$select public.find_match(array['nancy'])$q$, '%permission denied%');
select pg_temp.expect_fail($q$select * from public.messages$q$, '%permission denied%');
reset role;
rollback;
