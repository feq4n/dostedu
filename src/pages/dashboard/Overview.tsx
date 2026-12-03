import { Link } from 'react-router-dom';
import { ArrowRight, Bell, Building2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { useNotifications } from '@/hooks/useNotifications';
import { announcementsApi, eventsApi, materialsApi } from '@/services/content';
import { AnnouncementCard, EventCard, MaterialCard } from '@/components/cards';
import { Badge, Card, EmptyState, ErrorState, ListSkeleton, PageHeader } from '@/components/ui';
import { colleges, roleLabels } from '@/utils/labels';

export default function Overview() {
  useSeo('Kabinet', undefined, { noindex: true });
  const { profile, user, role } = useAuth();
  const n = useNotifications();
  const data = useAsync(async () => {
    const [a, e, m] = await Promise.all([announcementsApi.list(), eventsApi.list(), materialsApi.list()]);
    return { a: a.slice(0, 3), e: e.filter((x) => x.startsAt >= new Date().toISOString()).slice(0, 3), m: m.slice(0, 3) };
  }, []);

  return (
    <>
      <PageHeader title={`Xoş gəldiniz, ${profile?.firstName ?? 'dost'}!`} text="Bu gün üçün vacib olanlar bir yerdə." />
      {data.loading ? <ListSkeleton rows={3} /> : data.error ? <ErrorState message={data.error} onRetry={data.reload} /> : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-bold"><Building2 className="size-5 text-brand" aria-hidden />Kolleciniz</h2><Link to="/dashboard/profile" className="text-sm font-semibold text-brand hover:underline">Profil</Link></div>
            {profile?.college
              ? <p className="mt-4 rounded-xl bg-surface-2 p-4 font-semibold">{colleges[profile.college]}</p>
              : <div className="mt-4 rounded-xl bg-surface-2 p-4 text-sm text-muted">Kolleci hələ seçməmisiniz. <Link to="/dashboard/profile" className="font-semibold text-brand hover:underline">Profilə keç</Link></div>}
            {profile?.interests && <div className="mt-3 flex flex-wrap gap-2">{profile.interests.split(',').map((i) => i.trim()).filter(Boolean).map((i) => <Badge key={i}>{i}</Badge>)}</div>}
          </Card>
          <Card className="p-5">
            <h2 className="text-lg font-bold">Profil xülasəsi</h2>
            <dl className="mt-4 grid gap-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">Ad</dt><dd className="min-w-0 text-right font-semibold">{profile?.firstName} {profile?.lastName}</dd></div>
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">E-poçt</dt><dd className="min-w-0 truncate font-semibold" title={user?.email ?? undefined}>{user?.email}</dd></div>
              <div className="flex justify-between gap-3"><dt className="shrink-0 text-muted">Rol</dt><dd className="min-w-0 text-right font-semibold">{roleLabels[role]}</dd></div>
            </dl>
            <Link to="/dashboard/notifications" className="mt-4 flex items-center justify-between rounded-xl bg-brand-soft px-3 py-2.5 text-sm font-semibold text-brand"><span className="flex items-center gap-2"><Bell className="size-4" aria-hidden />Bildirişlər</span>{n.unread > 0 ? <Badge tone="accent">{n.unread} yeni</Badge> : <span className="text-muted">Yeni yoxdur</span>}</Link>
          </Card>
          <section className="lg:col-span-2"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Son xəbərlər</h2><Link className="text-sm font-semibold text-brand hover:underline" to="/announcements">Hamısı</Link></div>
            {data.data?.a.length ? <div className="grid gap-3">{data.data.a.map((a) => <AnnouncementCard key={a.id} a={a} />)}</div> : <EmptyState title="Hələ xəbər yoxdur" />}</section>
          <section><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Yaxın tədbirlər</h2><Link className="text-sm font-semibold text-brand hover:underline" to="/events">Hamısı</Link></div>
            {data.data?.e.length ? <div className="grid gap-3">{data.data.e.map((e) => <EventCard key={e.id} e={e} />)}</div> : <EmptyState title="Yaxın tədbir yoxdur" />}</section>
          <section className="lg:col-span-3"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Ən son resurslar</h2><Link className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline" to="/materials">Hamısı <ArrowRight className="size-4" aria-hidden /></Link></div>
            {data.data?.m.length ? <div className="grid gap-3 md:grid-cols-3">{data.data.m.map((m) => <MaterialCard key={m.id} m={m} />)}</div> : <EmptyState title="Resurs hələ əlavə olunmayıb" />}</section>
        </div>
      )}
    </>
  );
}
