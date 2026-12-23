import { L, useLang } from '@/lib/lang';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '@/services/site';
import { useBranding } from '@/services/siteConfig';
import { DEFAULT_ORG_NAME } from '@/lib/siteConfig';

/** Standart qurum adı. Admin brend tənzimləməsində dəyişdirilə bilər: komponentlərdə `useBranding().orgName` istifadə edin. */
export const ORG_NAME = DEFAULT_ORG_NAME;

/** Qurum loqosu: standart olaraq rəsmi profil loqosu (public/logo-profile.png), admin başqa şəkil yükləyə, formasını seçə və ya gizlədə bilər. */
export function BrandLogo({ className = 'size-10' }: { className?: string }) {
  useLang();
  const { logoUrl, logoShape, orgName } = useBranding();
  if (logoShape === 'none') return null;
  // Standart emblem çərçivəsiz göstərilir; forma yalnız admin yüklədiyi şəklə tətbiq olunur.
  const shape = !logoUrl ? '' : `${logoShape === 'square' ? 'rounded-xl' : 'rounded-full'} bg-white ring-1 ring-line`;
  return (
    <img src={logoUrl || '/logo-profile.png?v=2'} alt={L(`${orgName} loqosu`, `${orgName} логотипі`, `${orgName} logo`)} {...(logoUrl ? {} : { width: 447, height: 447 })} decoding="async"
      className={`shrink-0 ${shape} object-contain ${className}`} />
  );
}

export function Logo({ to = '/', logoClass = 'size-10', textClass = 'text-xl' }: { to?: string; logoClass?: string; textClass?: string }) {
  useLang();
  const { siteName } = useSiteSettings();
  const { showSiteName, logoShape } = useBranding();
  // Nə loqo, nə ad göstərilirsə keçid boş qalmasın: ad məcburən görünür.
  const showName = showSiteName || logoShape === 'none';
  return (
    <Link to={to} className="inline-flex min-w-0 items-center gap-2.5" aria-label={L(`${siteName} — ana səhifə`, `${siteName} — басты бет`, `${siteName} — home page`)}>
      <BrandLogo className={logoClass} />
      {showName && <span className={`truncate font-display font-extrabold tracking-tight max-[379px]:text-base ${textClass}`}>{siteName === 'DostEdu' ? <>Dost<span className="text-brand">Edu</span></> : siteName}</span>}
    </Link>
  );
}
