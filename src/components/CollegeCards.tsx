import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { Card } from '@/components/ui';
import { colleges } from '@/utils/labels';

const blurbs: Record<'az' | 'kz', string> = {
  az: 'Bakı şəhərində pedaqoji kadr hazırlığı üzrə kollec. Platformanın birgə təsisçisi və idarəedicisi.',
  kz: 'Qazaxıstanın Qaraqanda şəhərində fəaliyyət göstərən kollec. Platformanın birgə təsisçisi və idarəedicisi.',
};

/** Hər iki kollecin kartı: ana səhifədə və "Haqqımızda" səhifəsində istifadə olunur. */
export function CollegeCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(Object.keys(colleges) as Array<'az' | 'kz'>).map((k) => (
        <Card key={k} className="p-5">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><Building2 className="size-5" aria-hidden /></span>
          <h3 className="mt-3 text-lg font-bold">{colleges[k]}</h3>
          <p className="mt-1.5 text-sm text-muted">{blurbs[k]}</p>
          <Link to="/dashboard/participants" className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">İştirakçılara bax</Link>
        </Card>
      ))}
    </div>
  );
}
