-- Kollec koordinatorları: hər məsul şəxsin kolleci (komanda səhifəsində qruplaşdırma üçün).
alter table public.team_members add column college text check (college in ('az', 'kz'));
grant select (college) on public.team_members to anon, authenticated;
grant insert (college), update (college) on public.team_members to authenticated;
