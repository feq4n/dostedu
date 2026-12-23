import { L, useLang } from '@/lib/lang';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { btnClass, Card } from '@/components/ui';
import { useAdminGuide } from '@/hooks/useAdminGuide';
import { GuideProgressBar } from './GuideProgressBar';

export function GuideCard() {
  useLang();
  const { progress, ready } = useAdminGuide();
  if (!ready || progress.total === 0 || progress.complete) return null;
  return (
    <Card className="mb-6 p-5 sm:p-6" aria-label={L('Admin bələdçisi', 'Әкімші нұсқаулығы', 'Admin guide')}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-1 gap-3">
          <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand"><GraduationCap className="size-6" /></span>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold">{L('Paneli öyrənin', 'Панельді үйреніңіз', 'Learn the dashboard')}</h2>
            <p className="mt-1 text-sm text-muted">{L('Hər admin bələdçini tam oxumalıdır. Hamısı oxunduqda bu kart ana ekrandan yığılacaq, bələdçi isə menyuda qalacaq.', 'Әр әкімші нұсқаулықты толық оқуы керек. Бәрі оқылғанда бұл карта басты экраннан жасырылады, ал нұсқаулық мәзірде қалады.', 'Every admin should read the whole guide. Once you finish, this card disappears from the dashboard and the guide stays in the menu.')}</p>
          </div>
        </div>
        <Link to="/admin/guide" className={`${btnClass('primary', 'md')} w-full justify-center sm:w-auto sm:shrink-0`}>{progress.done > 0 ? L('Oxumağa davam et', 'Оқуды жалғастыру', 'Continue reading') : L('Oxumağa başla', 'Оқуды бастау', 'Start reading')}<ArrowRight className="size-4" aria-hidden /></Link>
      </div>
      <div className="mt-4"><GuideProgressBar progress={progress} /></div>
    </Card>
  );
}
