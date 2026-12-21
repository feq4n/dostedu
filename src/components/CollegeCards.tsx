import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { Card } from '@/components/ui';
import { useText } from '@/services/siteConfig';

const KEYS = ['az', 'kz'] as const;

/** Hər iki kollecin kartı: ana səhifədə və "Haqqımızda" səhifəsində istifadə olunur. */
export function CollegeCards() {
  const t = useText();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {KEYS.map((k) => (
        <Card key={k} className="p-5">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><Building2 className="size-5" aria-hidden /></span>
          <h3 className="mt-3 text-lg font-bold">{t(`college.${k}`)}</h3>
          <p className="mt-1.5 text-sm text-muted">{t(`college.${k}Blurb`)}</p>
          <Link to="/dashboard/participants" className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">{t('college.view')}</Link>
        </Card>
      ))}
    </div>
  );
}
