import { Link } from 'react-router-dom';
import { ArrowRight, Bell, GraduationCap } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { useNotifications } from '@/hooks/useNotifications';
import { announcementsApi, eventsApi, materialsApi, projectsApi } from '@/services/content';
import { recommend } from '@/lib/recommend';
import { formsApi } from '@/services/forms';
import { formatDateTime } from '@/utils/format';
import { colleges, roleLabels } from '@/utils/labels';
import { AnnouncementCard, EventCard, MaterialCard } from '@/components/cards';
import { Badge, Card, EmptyState, ErrorState, ListSkeleton, PageHeader } from '@/components/ui';

const SECTIONS: Record<string, { title: string; links: [string, string][] }> = {
  student: { title: 'Tələbə bölməsi', links: [['/dashboard/project-submissions', 'Layihəmi təqdim et'], ['/events', 'Tədbirlərə qeydiyyat'], ['/projects', 'Layihələr və müsabiqələr'], ['/dashboard/certificates', 'Sertifikatlarım']] },
  teacher: { title: 'Müəllim bölməsi', links: [['/materials', 'Tədris materialları'], ['/dashboard/project-submissions', 'Tələbə layihəsi təklif et'], ['/projects', 'Birgə layihələr'], ['/dashboard/participants', 'Həmkarlarla tanışlıq']] },
  staff: { title: 'İnzibati heyət bölməsi', links: [['/events', 'Tədbirlər'], ['/announcements', 'Elanlar'], ['/dashboard/participants', 'İştirakçılar'], ['/staff', 'Əməkdaşlarla əlaqə']] },
};

export default function Overview() {
  useSeo('Kabinet', undefined, { noindex: true });
  const { profile, user } = useAuth();
  const n = useNotifications();
  const data = useAsync(async () => {
    const [a, e, m, f, p] = await Promise.all([announcementsApi.list(), eventsApi.list(), materialsApi.list(), formsApi.myResponses().catch(() => []), projectsApi.list().catch(() => [])]);
    const upcoming = e.filter((x) => x.startsAt >= new Date().toISOString());
    const rec = [
      ...recommend(profile?.interests, upcoming).map((x) => ({ key: `e${x.id}`, label: x.title, kind: 'Tədbir', to: `/events/${x.id}` })),
      ...recommend(profile?.interests, p).map((x) => ({ key: `p${x.id}`, label: x.title, kind: x.kind === 'competition' ? 'Müsabiqə' : 'Layihə', to: '/projects' })),
    ];
    return { a: a.slice(0, 3), e: upcoming.slice(0, 2), m: m.slice(0, 3), f: f.slice(0, 3), rec };
  }, [profile?.interests]);

  return (
    <>
      <PageHeader title={`Xoş gəldiniz, ${profile?.firstName ?? 'dost'}!`} text="Elanlar, tədbirlər və materiallar bir yerdə." />
      {data.loading ? <ListSkeleton rows={3} /> : data.error ? <ErrorState message={data.error} onRetry={data.reload} /> : (
        <div className="grid gap-6 lg:grid-cols-3">
          {profile && (SECTIONS[profile.role] ?? SECTIONS.staff) && (
            <Card className="p-5 lg:col-span-3">
              <h2 className="text-lg font-bold">{(SECTIONS[profile.role] ?? SECTIONS.staff).title}</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {(SECTIONS[profile.role] ?? SECTIONS.staff).links.map(([to, label]) => <li key={to + label}><Link to={to} className="underline">{label}</Link></li>)}
              </ul>
            </Card>
          )}
          {data.data && data.data.rec.length > 0 && (
            <Card className="p-5 lg:col-span-3">
              <h2 className="text-lg font-bold">Sizin üçün</h2>
              <p className="mt-1 text-sm opacity-70">Profildəki maraqlarınıza görə.</p>
              <ul className="mt-3 grid gap-2">
                {data.data.rec.map((r) => <li key={r.key}><Link to={r.to} className="break-words underline">{r.label}</Link> <Badge>{r.kind}</Badge></li>)}
              </ul>
            </Card>
          )}
          <Card className="p-5 lg:col-span-3">
            <h2 className="flex items-center gap-2 text-lg font-bold"><GraduationCap className="size-5 text-brand" aria-hidden />Profil xülasəsi</h2>
            <dl className="mt-4 grid gap-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">Ad</dt><dd className="min-w-0 text-right font-semibold">{profile?.firstName} {profile?.lastName}</dd></div>
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">E-poçt</dt><dd className="min-w-0 truncate font-semibold" title={user?.email ?? undefined}>{user?.email}</dd></div>
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">Kollec</dt><dd className="min-w-0 text-right font-semibold">{profile?.college ? colleges[profile.college] : '—'}</dd></div>
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">Rol</dt><dd className="min-w-0 text-right font-semibold">{profile ? roleLabels[profile.role] : '—'}</dd></div>
            </dl>
            <Link to="/dashboard/notifications" className="mt-4 flex items-center justify-between rounded-xl bg-brand-soft px-3 py-2.5 text-sm font-semibold text-brand"><span className="flex items-center gap-2"><Bell className="size-4" aria-hidden />Bildirişlər</span>{n.unread > 0 ? <Badge tone="accent">{n.unread} yeni</Badge> : <span className="text-muted">Yeni yoxdur</span>}</Link>
          </Card>

          <section className="lg:col-span-3" aria-labelledby="my-forms-h">
            <div className="mb-3 flex items-center justify-between"><h2 id="my-forms-h" className="text-lg font-bold">Form cavablarım</h2><Link className="text-sm font-semibold text-brand hover:underline" to="/dashboard/forms">Hamısı</Link></div>
            {data.data?.f.length ? (
              <Card className="divide-y divide-line">
                {data.data.f.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                    <div className="min-w-0"><p className="truncate font-semibold">{r.title || 'Adsız form'}</p><p className="text-xs text-muted">{formatDateTime(r.submittedAt)}</p></div>
                    <div className="flex items-center gap-3"><Badge tone="success">Göndərilib</Badge><Link className="text-sm font-semibold text-brand hover:underline" to={`/dashboard/forms/${r.formId}`}>Bax</Link></div>
                  </div>
                ))}
              </Card>
            ) : <p className="rounded-2xl border border-dashed border-line px-5 py-6 text-center text-sm text-muted">Hələ heç bir formu doldurmamısınız.</p>}
          </section>
          <section className="lg:col-span-2"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Son elanlar</h2><Link className="text-sm font-semibold text-brand hover:underline" to="/announcements">Hamısı</Link></div>
            {data.data?.a.length ? <div className="grid gap-3">{data.data.a.map((a) => <AnnouncementCard key={a.id} a={a} />)}</div> : <EmptyState title="Hələ elan yoxdur" />}</section>
          <section><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Yaxın tədbirlər</h2><Link className="text-sm font-semibold text-brand hover:underline" to="/events">Hamısı</Link></div>
            {data.data?.e.length ? <div className="grid gap-3">{data.data.e.map((e) => <EventCard key={e.id} e={e} />)}</div> : <EmptyState title="Yaxın tədbir yoxdur" />}</section>
          <section className="lg:col-span-3"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Ən son materiallar</h2><Link className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline" to="/materials">Bütün materiallar <ArrowRight className="size-4" aria-hidden /></Link></div>
            {data.data?.m.length ? <div className="grid gap-3 md:grid-cols-3">{data.data.m.map((m) => <MaterialCard key={m.id} m={m} />)}</div> : <EmptyState title="Material hələ əlavə olunmayıb" />}</section>
        </div>
      )}
    </>
  );
}
