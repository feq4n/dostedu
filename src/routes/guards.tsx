import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ButtonLink, EmptyState } from '@/components/ui';
import { PageLoader } from '@/components/PageLoader';
import type { Role } from '@/types';
import { useT } from '@/lib/ui18n';

export function RequireAuth() {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: `${loc.pathname}${loc.search}${loc.hash}` }} />;
  return <Outlet />;
}

/** Yalnız interfeys üçün: həqiqi icazələr Postgres RLS siyasətləri ilə serverdə yoxlanılır. */
export function RequireRole({ roles }: { roles: Role[] }) {
  const t = useT();
  const { role, profile, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!profile || !roles.includes(role)) {
    return (
      <div className="mx-auto max-w-lg py-16">
        <EmptyState icon={<ShieldAlert className="size-7" aria-hidden />} title={t('guard.denied')}
          text={t('guard.text')} action={<ButtonLink to="/dashboard">{t('guard.back')}</ButtonLink>} />
      </div>
    );
  }
  return <Outlet />;
}

export function GuestOnly() {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <PageLoader />;
  if (user) return <Navigate to={(loc.state as { from?: string } | null)?.from ?? '/dashboard'} replace />;
  return <Outlet />;
}
