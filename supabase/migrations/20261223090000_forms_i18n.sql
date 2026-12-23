-- Forma başlığı və təsvirinin tərcümələri. Sual tərcümələri `fields` jsonb-nin içindədir.
alter table public.forms add column if not exists i18n jsonb not null default '{}'::jsonb;
alter table public.forms drop constraint if exists forms_i18n_object;
alter table public.forms add constraint forms_i18n_object check (jsonb_typeof(i18n) = 'object' and pg_column_size(i18n) <= 65536);
grant insert (i18n), update (i18n) on public.forms to authenticated;
