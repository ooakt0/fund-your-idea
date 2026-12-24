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

drop policy "People can write to an idea's owner or reply" on public.messages;
create policy "People can write to an idea's owner or reply" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and private.can_message(idea_id, recipient_id));
