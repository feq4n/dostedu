import { L, useLang } from '@/lib/lang';
import { useSeo } from '@/hooks/useSeo';
import { PageHeader } from '@/components/ui';
import { CollegeCards } from '@/components/CollegeCards';
import { useBranding, useText } from '@/services/siteConfig';

export default function About() {
  useLang();
  useSeo(L('Haqqımızda', 'Біз туралы', 'About us'), L('DostEdu — Azərbaycan Dövlət Pedaqoji Kolleci ilə J.K. Bukenov adına Qaraqanda kollecinin birgə rəqəmsal əməkdaşlıq platforması.', 'DostEdu — Әзірбайжан мемлекеттік педагогикалық колледжі мен Ж.Қ. Бүкенов атындағы Қарағанды колледжінің бірлескен цифрлық ынтымақтастық платформасы.', 'DostEdu is the joint digital collaboration platform of Azerbaijan State Pedagogical College and J.K. Bukenov Karaganda College.'));
  const t = useText();
  const { orgName } = useBranding();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title={t('page.about.title')} text={t('page.about.text', { org: orgName })} />
      <CollegeCards />
    </div>
  );
}
