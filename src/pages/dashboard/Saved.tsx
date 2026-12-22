import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLocalizedAsync } from '@/hooks/useLocalizedAsync';
import { useText } from '@/services/siteConfig';
import { useSeo } from '@/hooks/useSeo';
import { useToast } from '@/components/Toast';
import { materialsApi } from '@/services/content';
import { listSavedIds, unsaveMaterial } from '@/services/personal';
import { MaterialCard } from '@/components/cards';
import { ButtonLink, EmptyState, ErrorState, ListSkeleton, PageHeader } from '@/components/ui';
import { friendlyError } from '@/utils/errors';

export default function Saved() {
  const t = useText();
  useSeo(t('saved.seo'), undefined, { noindex: true });
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload, setData } = useLocalizedAsync(async () => {
    if (!user) return [];
    const [ids, all] = await Promise.all([listSavedIds(user.uid), materialsApi.list()]);
    return all.filter((m) => ids.includes(m.id));
  }, [user?.uid]);

  const remove = async (id: string) => {
    if (!user) return;
    const prev = data;
    setData((d) => (d ?? []).filter((m) => m.id !== id));
    try { await unsaveMaterial(user.uid, id); toast.success(t('saved.removed')); }
    catch (e) { setData(prev ?? []); toast.error(friendlyError(e)); }
  };

  return (
    <>
      <PageHeader title={t('saved.title')} text={t('saved.text')} />
      {loading ? <ListSkeleton rows={3} /> : error ? <ErrorState message={error} onRetry={reload} /> :
        data?.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{data.map((m) => <MaterialCard key={m.id} m={m} signedIn saved onToggle={() => remove(m.id)} />)}</div> :
          <EmptyState icon={<Bookmark className="size-7" aria-hidden />} title={t('saved.empty')} text={t('saved.emptyText')} action={<ButtonLink to="/materials">{t('saved.browse')}</ButtonLink>} />}
      <p className="sr-only"><Link to="/materials">{t('saved.link')}</Link></p>
    </>
  );
}
