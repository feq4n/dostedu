-- Keep SECURITY DEFINER RPC helpers limited to signed-in users.
-- These functions are used by authenticated application flows or RLS policies;
-- anonymous callers do not need direct RPC access.

revoke execute on function public.is_super_admin_id(uuid) from anon;
revoke execute on function public.is_staff_message_participant(uuid) from anon;
revoke execute on function public.count_unread_staff_replies(boolean) from anon;
revoke execute on function public.mark_all_notifications_read() from anon;
revoke execute on function public.mark_staff_replies_read(uuid) from anon;

-- Intentionally public SECURITY DEFINER functions are left unchanged:
-- public_content_i18n, public_achievements, public_achievement_images,
-- project_member_counts, list_meetings, verify_certificate, submit_form,
-- and get_site_preview have public-facing product use cases.
