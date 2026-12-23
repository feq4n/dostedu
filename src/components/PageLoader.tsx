import { L, useLang } from '@/lib/lang';
import { BrandLogo } from './Logo';

export function PageLoader() {
  useLang();
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-label={L('Yüklənir', 'Жүктелуде', 'Loading')}>
      <div className="flex flex-col items-center gap-3">
        <BrandLogo className="size-12 animate-pulse" />
        <span className="text-sm text-muted">{L('Yüklənir…', 'Жүктелуде…', 'Loading…')}</span>
      </div>
    </div>
  );
}
