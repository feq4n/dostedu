import { useSeo } from '@/hooks/useSeo';
import { PageHeader } from '@/components/ui';
import { CollegeCards } from '@/components/CollegeCards';
import { useBranding, useText } from '@/services/siteConfig';

export default function About() {
  useSeo('Haqqımızda', 'DostEdu — Azərbaycan Dövlət Pedaqoji Kolleci ilə J.K. Bukenov adına Qaraqanda kollecinin birgə rəqəmsal əməkdaşlıq platforması.');
  const t = useText();
  const { orgName } = useBranding();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title={t('page.about.title')} text={t('page.about.text', { org: orgName })} />
      <CollegeCards />
    </div>
  );
}
