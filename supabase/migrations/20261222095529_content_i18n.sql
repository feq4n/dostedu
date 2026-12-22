-- Məzmun tərcümələri: {"kk":{"title":"…"},"en":{"title":"…"}}. Boş olduqda azərbaycanca mətn göstərilir.
do $$
declare t text;
begin
  foreach t in array array['announcements','events','materials','projects','meetings','achievements','culture_posts','faq_items','footer_links','team_members'] loop
    execute format('alter table public.%I add column if not exists i18n jsonb not null default ''{}''::jsonb', t);
    execute format('alter table public.%I drop constraint if exists %I', t, t || '_i18n_object');
    execute format('alter table public.%I add constraint %I check (jsonb_typeof(i18n) = ''object'' and pg_column_size(i18n) <= 65536)', t, t || '_i18n_object');
  end loop;
end $$;
