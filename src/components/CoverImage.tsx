import { coverUrl } from '@/services/contentImages';
import { cx } from './ui';

export function CoverImage({ path, className }: { path?: string | null; className?: string }) {
  const src = coverUrl(path);
  if (!src) return null;
  return <img src={src} alt="" loading="lazy" className={cx('aspect-[16/9] w-full object-cover', className)} />;
}
