-- Fund Your Idea: complete database setup for an empty Supabase project. Run it once.
-- It runs as one transaction, so if anything fails, nothing is changed.
begin;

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
  -- Only sign-ups made through the site get a profile.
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

-- Ideas: real ones have an owner and wait for approval. Samples have no owner.
create table public.ideas (
  id text primary key default gen_random_uuid()::text,
  title text not null constraint ideas_title_length check (char_length(title) between 3 and 80),
  description text not null constraint ideas_description_length check (char_length(description) between 10 and 2000),
  category text not null,
  creator_id text not null,
  creator_name text not null,
  funding_goal integer not null check (funding_goal > 0) constraint ideas_goal_limit check (funding_goal <= 10000000),
  current_funding integer not null default 0 check (current_funding >= 0),
  created_at timestamptz not null default now(),
  image_url text not null default '/idea.svg',
  tags text[] not null default '{}',
  stage text not null check (stage in ('concept', 'prototype', 'mvp', 'growth')),
  owner_id uuid references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_sample boolean not null default false
);
create index ideas_owner_id_idx on public.ideas (owner_id);
alter table public.ideas enable row level security;
revoke all on public.ideas from anon, authenticated;
grant select on public.ideas to anon, authenticated;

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
create function private.can_message(p_idea_id text, p_recipient_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ideas i
      where i.id = p_idea_id and i.owner_id = p_recipient_id and i.status = 'approved')
    or exists (select 1 from public.messages m
      where m.idea_id = p_idea_id and m.sender_id = p_recipient_id and m.recipient_id = auth.uid());
$$;
revoke execute on all functions in schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.can_message(text, uuid) to authenticated;
create policy "People can write to an idea's owner or reply" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and private.can_message(idea_id, recipient_id));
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

-- The trigger functions run on their own; nobody needs to call them.
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.can_message(text, uuid) to authenticated;

-- Sample ideas
insert into public.ideas
  (id, title, description, category, creator_id, creator_name, funding_goal, current_funding, created_at, image_url, tags, stage)
values
('1','EcoTrack - Sustainable Living App','An app that helps users track and reduce their carbon footprint through daily lifestyle choices. Features include carbon calculator, eco-challenges, and community sharing.','Mobile App','1','John Creator',50000,15000,'2023-11-15T10:30:00Z','https://images.pexels.com/photos/3698534/pexels-photo-3698534.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['sustainability','mobile','lifestyle','eco-friendly'],'prototype'),
('2','HealthBuddy - AI Health Assistant','An AI-powered health assistant that provides personalized health recommendations, medication reminders, and connects users with healthcare professionals.','Healthcare','3','Maria Health',75000,45000,'2023-10-20T14:45:00Z','https://images.pexels.com/photos/8376566/pexels-photo-8376566.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['healthcare','AI','wellness','telemedicine'],'mvp'),
('3','LocalEats - Support Local Restaurants','A platform connecting food enthusiasts with local, independent restaurants. Features include discovery, reviews, and special deals from nearby establishments.','Food & Beverage','4','Alex Foodie',35000,8000,'2023-12-05T09:15:00Z','https://images.pexels.com/photos/696218/pexels-photo-696218.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['food','local business','hospitality','community'],'concept'),
('4','LearnQuest - Interactive Educational Platform','An interactive learning platform that gamifies education for K-12 students. The platform adapts to each student''s learning style and pace.','Education','5','Emily Educator',60000,42000,'2023-09-10T11:20:00Z','https://images.pexels.com/photos/4260482/pexels-photo-4260482.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['education','e-learning','edtech','children'],'growth'),
('5','RemoteCollab - Virtual Team Workspace','A virtual workspace platform designed for remote teams, featuring real-time collaboration tools, project management, and team-building activities.','Productivity','6','David Developer',55000,25000,'2023-10-30T16:10:00Z','https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['remote work','collaboration','productivity','saas'],'prototype'),
('6','GreenCommute - Sustainable Transportation Network','A platform that encourages and facilitates sustainable commuting options, including carpooling, bike-sharing, and public transit optimization.','Transportation','7','Lisa Commuter',40000,12000,'2023-11-25T13:50:00Z','https://images.pexels.com/photos/210182/pexels-photo-210182.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['transportation','sustainability','urban mobility','sharing economy'],'concept');
update public.ideas set status = 'approved', is_sample = true;

commit;
