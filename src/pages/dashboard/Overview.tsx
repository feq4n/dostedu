import { Link } from 'react-router-dom';
import { ArrowRight, Bell, GraduationCap } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAsync } from '@/hooks/useAsync';
import { useLang } from '@/lib/lang';
import { localize } from '@/lib/localize';
import { useSeo } from '@/hooks/useSeo';
import { useNotifications } from '@/hooks/useNotifications';
import { announcementsApi, eventsApi, materialsApi, projectsApi } from '@/services/content';
import { recommend } from '@/lib/recommend';
import { formsApi } from '@/services/forms';
import { useText } from '@/services/siteConfig';
import { formatDateTime } from '@/utils/format';
import { colleges, roleLabels } from '@/utils/labels';
import { AnnouncementCard, EventCard, MaterialCard } from '@/components/cards';
import { Badge, Card, EmptyState, ErrorState, ListSkeleton, PageHeader } from '@/components/ui';

const SECTIONS: Record<string, { title: string; links: [string, string][] }> = {
  student: { title: 'ov.section.student', links: [['/dashboard/project-submissions', 'ov.link.submit'], ['/events', 'ov.link.register'], ['/projects', 'ov.link.projects'], ['/dashboard/certificates', 'ov.link.certificates']] },
  teacher: { title: 'ov.section.teacher', links: [['/materials', 'ov.link.materials'], ['/dashboard/project-submissions', 'ov.link.propose'], ['/projects', 'ov.link.joint'], ['/dashboard/participants', 'ov.link.colleagues']] },
  staff: { title: 'ov.section.staff', links: [['/events', 'ov.link.events'], ['/announcements', 'ov.link.announcements'], ['/dashboard/participants', 'ov.link.participants'], ['/staff', 'ov.link.staff']] },
};

export default function Overview() {
  const t = useText();
  const lang = useLang();
  useSeo(t('ov.seo'), undefined, { noindex: true });
  const { profile, user } = useAuth();
  const n = useNotifications();
  const data = useAsync(async () => {
    const [a, e, m, f, p] = localize(await Promise.all([announcementsApi.list(), eventsApi.list(), materialsApi.list(), formsApi.myResponses().catch(() => []), projectsApi.list().catch(() => [])]));
    const upcoming = e.filter((x) => x.startsAt >= new Date().toISOString());
    const rec = [
      ...recommend(profile?.interests, upcoming).map((x) => ({ key: `e${x.id}`, label: x.title, kind: 'ov.kind.event', to: `/events/${x.id}` })),
      ...recommend(profile?.interests, p).map((x) => ({ key: `p${x.id}`, label: x.title, kind: x.kind === 'competition' ? 'ov.kind.competition' : 'ov.kind.project', to: '/projects' })),
    ];
    return { a: a.slice(0, 3), e: upcoming.slice(0, 2), m: m.slice(0, 3), f: f.slice(0, 3), rec };
  }, [profile?.interests, lang]);

  return (
    <>
      <PageHeader title={t('ov.welcome', { name: profile?.firstName ?? t('ov.friend') })} text={t('ov.intro')} />
      {data.loading ? <ListSkeleton rows={3} /> : data.error ? <ErrorState message={data.error} onRetry={data.reload} /> : (
        <div className="grid gap-6 lg:grid-cols-3">
          {profile && (SECTIONS[profile.role] ?? SECTIONS.staff) && (
            <Card className="p-5 lg:col-span-3">
              <h2 className="text-lg font-bold">{t((SECTIONS[profile.role] ?? SECTIONS.staff).title)}</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {(SECTIONS[profile.role] ?? SECTIONS.staff).links.map(([to, label]) => <li key={to + label}><Link to={to} className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-line px-3 text-sm font-semibold transition hover:bg-surface-2">{t(label)}<ArrowRight className="size-4 shrink-0 text-brand" aria-hidden /></Link></li>)}
              </ul>
            </Card>
          )}
          {data.data && data.data.rec.length > 0 && (
            <Card className="p-5 lg:col-span-3">
              <h2 className="text-lg font-bold">{t('ov.recTitle')}</h2>
              <p className="mt-1 text-sm opacity-70">{t('ov.recText')}</p>
              <ul className="mt-3 grid gap-2">
                {data.data.rec.map((r) => <li key={r.key}><Link to={r.to} className="break-words underline">{r.label}</Link> <Badge>{t(r.kind)}</Badge></li>)}
              </ul>
            </Card>
          )}
          <Card className="p-5 lg:col-span-3">
            <h2 className="flex items-center gap-2 text-lg font-bold"><GraduationCap className="size-5 text-brand" aria-hidden />{t('ov.profile')}</h2>
            <dl className="mt-4 grid gap-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">{t('ov.name')}</dt><dd className="min-w-0 text-right font-semibold">{profile?.firstName} {profile?.lastName}</dd></div>
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">{t('ov.email')}</dt><dd className="min-w-0 truncate font-semibold" title={user?.email ?? undefined}>{user?.email}</dd></div>
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">{t('ov.college')}</dt><dd className="min-w-0 text-right font-semibold">{profile?.college ? colleges[profile.college] : '—'}</dd></div>
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">{t('ov.role')}</dt><dd className="min-w-0 text-right font-semibold">{profile ? roleLabels[profile.role] : '—'}</dd></div>
            </dl>
            <Link to="/dashboard/notifications" className="mt-4 flex items-center justify-between rounded-xl bg-brand-soft px-3 py-2.5 text-sm font-semibold text-brand"><span className="flex items-center gap-2"><Bell className="size-4" aria-hidden />{t('notif.title')}</span>{n.unread > 0 ? <Badge tone="accent">{t('ov.newCount', { count: n.unread })}</Badge> : <span className="text-muted">{t('ov.noNew')}</span>}</Link>
          </Card>

          <section className="lg:col-span-3" aria-labelledby="my-forms-h">
            <div className="mb-3 flex items-center justify-between"><h2 id="my-forms-h" className="text-lg font-bold">{t('forms.mine')}</h2><Link className="text-sm font-semibold text-brand hover:underline" to="/dashboard/forms">{t('ov.all')}</Link></div>
            {data.data?.f.length ? (
              <Card className="divide-y divide-line">
                {data.data.f.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                    <div className="min-w-0"><p className="truncate font-semibold">{r.title || t('forms.untitled')}</p><p className="text-xs text-muted">{formatDateTime(r.submittedAt)}</p></div>
                    <div className="flex items-center gap-3"><Badge tone="success">{t('forms.sent')}</Badge><Link className="text-sm font-semibold text-brand hover:underline" to={`/dashboard/forms/${r.formId}`}>{t('forms.view')}</Link></div>
                  </div>
                ))}
              </Card>
            ) : <p className="rounded-2xl border border-dashed border-line px-5 py-6 text-center text-sm text-muted">{t('forms.noMine')}</p>}
          </section>
          <section className="lg:col-span-2"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{t('ov.announcements')}</h2><Link className="text-sm font-semibold text-brand hover:underline" to="/announcements">{t('ov.all')}</Link></div>
            {data.data?.a.length ? <div className="grid gap-3">{data.data.a.map((a) => <AnnouncementCard key={a.id} a={a} />)}</div> : <EmptyState title={t('ov.noAnnouncements')} />}</section>
          <section><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{t('ov.events')}</h2><Link className="text-sm font-semibold text-brand hover:underline" to="/events">{t('ov.all')}</Link></div>
            {data.data?.e.length ? <div className="grid gap-3">{data.data.e.map((e) => <EventCard key={e.id} e={e} />)}</div> : <EmptyState title={t('ov.noEvents')} />}</section>
          <section className="lg:col-span-3"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{t('ov.materials')}</h2><Link className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline" to="/materials">{t('ov.allMaterials')} <ArrowRight className="size-4" aria-hidden /></Link></div>
            {data.data?.m.length ? <div className="grid gap-3 md:grid-cols-3">{data.data.m.map((m) => <MaterialCard key={m.id} m={m} />)}</div> : <EmptyState title={t('ov.noMaterials')} />}</section>
        </div>
      )}
    </>
  );
}
