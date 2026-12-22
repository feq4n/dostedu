grant insert (i18n), update (i18n) on public.faq_items, public.footer_links, public.team_members to authenticated;

-- İctimai görüş və nailiyyət siyahıları RPC ilə gəlir; tərcümələr yalnız dərc olunmuş qeydlər üçün verilir.
create or replace function public.public_content_i18n()
returns table (id uuid, i18n jsonb)
language sql stable security definer set search_path = '' as $$
  select m.id, m.i18n from public.meetings m where m.published
  union all
  select a.id, a.i18n from public.achievements a where a.published
$$;
revoke all on function public.public_content_i18n() from public;
grant execute on function public.public_content_i18n() to anon, authenticated;
