create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- People. Email stays in auth.users and is never exposed here.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  role text not null check (role in ('creator', 'investor')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name) on public.profiles to authenticated;
create policy "Signed-in people can read profiles" on public.profiles for select to authenticated using (true);
create policy "People can rename themselves" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- The Supabase project is shared with other apps: only sign-ups from this one get a profile.
  if new.raw_user_meta_data ->> 'app' = 'fund-your-idea' then
    insert into public.profiles (id, name, role)
    values (
      new.id,
      coalesce(nullif(left(btrim(new.raw_user_meta_data ->> 'name'), 80), ''), 'New member'),
      case when new.raw_user_meta_data ->> 'role' = 'creator' then 'creator' else 'investor' end
    );
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- Ideas: real ones have an owner and wait for approval. Existing rows are samples.
alter table public.ideas
  alter column id set default gen_random_uuid()::text,
  alter column image_url set default '/idea.svg',
  add column owner_id uuid references public.profiles (id) on delete cascade,
  add column status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  add column is_sample boolean not null default false,
  add constraint ideas_title_length check (char_length(title) between 3 and 80),
  add constraint ideas_description_length check (char_length(description) between 10 and 2000),
  add constraint ideas_goal_limit check (funding_goal <= 10000000);
update public.ideas set status = 'approved', is_sample = true;
create index ideas_owner_id_idx on public.ideas (owner_id);

create function private.prepare_idea() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Edits made in the Supabase dashboard have no signed-in user and pass through, which is how ideas get approved.
  if auth.uid() is null then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if (select count(*) from public.ideas where owner_id = auth.uid() and created_at > now() - interval '1 day') >= 5 then
      raise exception 'You can post up to 5 ideas a day.';
    end if;
    select p.id::text, p.name into new.creator_id, new.creator_name from public.profiles p where p.id = auth.uid();
  end if;
  new.status := 'pending';
  return new;
end $$;
create trigger prepare_idea before insert or update on public.ideas
  for each row execute function private.prepare_idea();

drop policy "Anyone can read ideas" on public.ideas;
create policy "Anyone can read approved ideas" on public.ideas for select to anon, authenticated
  using (status = 'approved' or owner_id = (select auth.uid()));
create policy "Creators can post ideas" on public.ideas for insert to authenticated
  with check (owner_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'creator'));
create policy "Owners can edit their ideas" on public.ideas for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Owners can delete their ideas" on public.ideas for delete to authenticated
  using (owner_id = (select auth.uid()));
grant insert (owner_id, title, description, category, stage, funding_goal, tags) on public.ideas to authenticated;
grant update (title, description, category, stage, funding_goal, tags) on public.ideas to authenticated;
grant delete on public.ideas to authenticated;

-- Saved ideas
create table public.saved_ideas (
  user_id uuid not null references public.profiles (id) on delete cascade,
  idea_id text not null references public.ideas (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, idea_id)
);
create index saved_ideas_idea_id_idx on public.saved_ideas (idea_id);
alter table public.saved_ideas enable row level security;
revoke all on public.saved_ideas from anon, authenticated;
grant select, delete on public.saved_ideas to authenticated;
grant insert (user_id, idea_id) on public.saved_ideas to authenticated;
create policy "People can read their saved ideas" on public.saved_ideas for select to authenticated using (user_id = (select auth.uid()));
create policy "People can save ideas" on public.saved_ideas for insert to authenticated with check (user_id = (select auth.uid()));
create policy "People can unsave ideas" on public.saved_ideas for delete to authenticated using (user_id = (select auth.uid()));

-- Private messages about an idea
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  idea_id text not null references public.ideas (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (sender_id <> recipient_id)
);
create index messages_idea_id_idx on public.messages (idea_id);
create index messages_sender_id_idx on public.messages (sender_id, created_at);
create index messages_recipient_id_idx on public.messages (recipient_id, created_at);
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant select on public.messages to authenticated;
grant insert (idea_id, sender_id, recipient_id, body) on public.messages to authenticated;
grant update (read_at) on public.messages to authenticated;
create policy "People can read their own messages" on public.messages for select to authenticated
  using ((select auth.uid()) in (sender_id, recipient_id));
-- Write to the owner of a public idea, or reply to someone who wrote to you about it.
create policy "People can write to an idea's owner or reply" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and (
    exists (select 1 from public.ideas i where i.id = messages.idea_id and i.owner_id = messages.recipient_id and i.status = 'approved')
    or exists (select 1 from public.messages m where m.idea_id = messages.idea_id
      and m.sender_id = messages.recipient_id and m.recipient_id = messages.sender_id)));
create policy "Recipients can mark messages read" on public.messages for update to authenticated
  using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));

create function private.limit_messages() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.messages where sender_id = new.sender_id and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'You''ve sent a lot of messages. Please try again in an hour.';
  end if;
  return new;
end $$;
create trigger limit_messages before insert on public.messages
  for each row execute function private.limit_messages();
