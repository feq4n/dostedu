-- Performance-only RLS policy rewrite.
-- Preserves the current predicates while evaluating auth.uid() once per statement.
-- Review against the live policies before applying; this file is NOT auto-applied.

begin;

-- achievement_winners
 drop policy if exists winners_select on public.achievement_winners;
 create policy winners_select on public.achievement_winners
   for select to authenticated
   using (is_editor() or user_id = (select auth.uid()));

-- blocks
 drop policy if exists blocks_delete on public.blocks;
 create policy blocks_delete on public.blocks
   for delete to authenticated
   using (blocker_id = (select auth.uid()));

 drop policy if exists blocks_select on public.blocks;
 create policy blocks_select on public.blocks
   for select to authenticated
   using (blocker_id = (select auth.uid()));

-- certificates
 drop policy if exists certificates_select on public.certificates;
 create policy certificates_select on public.certificates
   for select to authenticated
   using ((user_id = (select auth.uid())) or is_admin());

-- direct_messages
 drop policy if exists dm_select on public.direct_messages;
 create policy dm_select on public.direct_messages
   for select to authenticated
   using ((select auth.uid()) = sender_id or (select auth.uid()) = recipient_id);

-- friendships
 drop policy if exists friendships_delete on public.friendships;
 create policy friendships_delete on public.friendships
   for delete to authenticated
   using ((select auth.uid()) = requester_id or (select auth.uid()) = addressee_id);

 drop policy if exists friendships_select on public.friendships;
 create policy friendships_select on public.friendships
   for select to authenticated
   using ((select auth.uid()) = requester_id or (select auth.uid()) = addressee_id);

-- project_members
 drop policy if exists members_delete on public.project_members;
 create policy members_delete on public.project_members
   for delete to authenticated
   using ((user_id = (select auth.uid())) or is_editor());

 drop policy if exists members_insert on public.project_members;
 create policy members_insert on public.project_members
   for insert to authenticated
   with check (
     user_id = (select auth.uid())
     and not is_restricted()
     and exists (
       select 1 from public.projects p
       where p.id = project_members.project_id and p.published
     )
   );

 drop policy if exists members_select on public.project_members;
 create policy members_select on public.project_members
   for select to authenticated
   using ((user_id = (select auth.uid())) or is_editor());

-- project_submissions
 drop policy if exists submissions_delete on public.project_submissions;
 create policy submissions_delete on public.project_submissions
   for delete to authenticated
   using (user_id = (select auth.uid()) and status = 'pending'::text);

 drop policy if exists submissions_insert on public.project_submissions;
 create policy submissions_insert on public.project_submissions
   for insert to authenticated
   with check (user_id = (select auth.uid()) and not is_restricted());

 drop policy if exists submissions_select on public.project_submissions;
 create policy submissions_select on public.project_submissions
   for select to authenticated
   using ((user_id = (select auth.uid())) or is_editor());

commit;
