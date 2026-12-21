import { useSeo } from '@/hooks/useSeo';
import { ButtonLink } from '@/components/ui';
import { useT } from '@/lib/ui18n';

export default function NotFound() {
  const t = useT();
  useSeo(t('notFound.title'), undefined, { noindex: true });
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-lg place-items-center px-4 text-center">
      <div>
        <p className="font-display text-8xl font-extrabold text-brand">404</p>
        <h1 className="mt-2 text-2xl font-extrabold">{t('notFound.title')}</h1>
        <p className="mt-2 text-muted">{t('notFound.text')}</p>
        <div className="mt-6 flex justify-center gap-3"><ButtonLink to="/">{t('notFound.home')}</ButtonLink><ButtonLink to="/announcements" variant="secondary">{t('notFound.announcements')}</ButtonLink></div>
      </div>
    </div>
  );
}
