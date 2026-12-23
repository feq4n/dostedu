-- Persist each user's preferred language for push and email notification chrome.
alter table public.notification_prefs
  add column if not exists language text not null default 'az';

alter table public.notification_prefs
  drop constraint if exists notification_prefs_language_check;
alter table public.notification_prefs
  add constraint notification_prefs_language_check
  check (language in ('az', 'kk', 'en'));

-- Keep column-level privileges aligned with the existing owner-only RLS policies.
grant insert (user_id, push_on, email_on, language),
      update (user_id, push_on, email_on, language)
  on public.notification_prefs to authenticated;
