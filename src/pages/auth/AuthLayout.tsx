import { L, useLang } from '@/lib/lang';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Card } from '@/components/ui';
import { isConfigured } from '@/lib/supabase';
import { useBranding } from '@/services/siteConfig';

export function AuthLayout({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  useLang();
  const { orgName } = useBranding();
  return (
    <div className="flex min-h-dvh flex-col px-4 pb-10 pt-4">
      <div className="flex justify-end"><ThemeToggle /></div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6">
        <div className="mb-6 flex flex-col items-center gap-2 text-center"><Logo logoClass="size-14" textClass="text-2xl" /><p className="max-w-xs text-xs font-medium text-muted">{orgName}</p></div>
        <Card className="p-6 shadow-pop sm:p-8">
          <h1 className="text-2xl font-extrabold">{title}</h1>
          {text && <p className="mt-1.5 text-sm text-muted">{text}</p>}
          {!isConfigured && <p role="alert" className="mt-4 rounded-xl bg-accent-soft p-3 text-sm text-accent-ink dark:text-accent">{L('Test rejimi: verilənlər bazası (Supabase) qoşulmayıb. Admin panelinə baxmaq üçün “Daxil ol” səhifəsində ad: admin, parol: admin yazın. Qeydiyyat və e-poçt xidmətləri bu rejimdə işləmir.', 'Сынақ режимі: дерекқор (Supabase) қосылмаған. Әкімші панелін көру үшін «Кіру» бетінде атыңызға admin, құпиясөзге admin жазыңыз. Тіркелу және эл. пошта қызметтері бұл режимде жұмыс істемейді.', 'Test mode: the database (Supabase) is not connected. To view the admin panel, enter admin as both name and password on the “Log in” page. Registration and email do not work in this mode.')}</p>}
          <div className="mt-6">{children}</div>
        </Card>
        <p className="mt-6 text-center text-sm text-muted"><Link to="/" className="hover:text-brand">{L('← Ana səhifəyə qayıt', '← Басты бетке оралу', '← Back to home')}</Link></p>
      </div>
    </div>
  );
}
