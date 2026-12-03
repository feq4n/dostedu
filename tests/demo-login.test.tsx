import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';

// Supabase qoşulmayıb: test girişi (admin / admin) yalnız bu halda işləyir.
vi.mock('@/lib/supabase', () => ({
  isConfigured: false,
  supabase: undefined,
  NotConfiguredError: class NotConfiguredError extends Error {},
}));

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { RequireRole } from '@/routes/guards';
import Login from '@/pages/auth/Login';

let ctx: ReturnType<typeof useAuth>;
function Probe(): ReactNode { ctx = useAuth(); return <div data-testid="state">{ctx.user ? `user:${ctx.user.uid}:${ctx.role}` : 'guest'}</div>; }
const mount = () => render(<AuthProvider><Probe /></AuthProvider>);

beforeEach(() => { localStorage.clear(); });

describe('test girişi (Supabase qoşulmayıb)', () => {
  it('admin / admin ilə admin rolunda daxil olur və yenilənəndə qalır', async () => {
    const first = mount();
    expect(screen.getByTestId('state')).toHaveTextContent('guest');
    await act(async () => { await ctx.login('admin', 'admin'); });
    expect(screen.getByTestId('state')).toHaveTextContent('user:demo-admin:admin');
    expect(ctx.profile?.isSuperAdmin).toBe(true);
    first.unmount();
    mount();
    expect(screen.getByTestId('state')).toHaveTextContent('user:demo-admin:admin');
  });

  it('ad hərf registrinə həssas deyil, parol dəqiq “admin” olmalıdır', async () => {
    mount();
    await expect(ctx.login('admin', 'Admin')).rejects.toBeInstanceOf(Error);
    await expect(ctx.login('admin', 'yanlis')).rejects.toBeInstanceOf(Error);
    await expect(ctx.login('a@b.az', 'admin')).rejects.toBeInstanceOf(Error);
    expect(screen.getByTestId('state')).toHaveTextContent('guest');
    await act(async () => { await ctx.login(' ADMIN ', 'admin'); });
    expect(screen.getByTestId('state')).toHaveTextContent('user:demo-admin:admin');
  });

  it('çıxış sessiyanı təmizləyir', async () => {
    const first = mount();
    await act(async () => { await ctx.login('admin', 'admin'); });
    await act(async () => { await ctx.logout(); });
    expect(screen.getByTestId('state')).toHaveTextContent('guest');
    first.unmount();
    mount();
    expect(screen.getByTestId('state')).toHaveTextContent('guest');
  });

  it('Giriş səhifəsi “admin” adını qəbul edir və admin bölməsi açılır', async () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <ThemeProvider><AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<div>Kabinet açıldı</div>} />
            <Route element={<RequireRole roles={['admin']} />}><Route path="/admin" element={<div>Admin paneli açıldı</div>} /></Route>
          </Routes>
        </AuthProvider></ThemeProvider>
      </MemoryRouter>,
    );
    await userEvent.type(screen.getByLabelText('E-poçt ünvanı'), 'admin');
    await userEvent.type(screen.getByLabelText('Şifrə'), 'admin');
    await userEvent.click(screen.getByRole('button', { name: 'Daxil ol' }));
    await waitFor(() => expect(screen.getByText('Kabinet açıldı')).toBeInTheDocument());
  });

  it('yanlış e-poçt formatı test adı deyilsə yenə rədd edilir', async () => {
    render(<MemoryRouter><ThemeProvider><AuthProvider><Login /></AuthProvider></ThemeProvider></MemoryRouter>);
    await userEvent.type(screen.getByLabelText('E-poçt ünvanı'), 'admin2');
    await userEvent.type(screen.getByLabelText('Şifrə'), 'admin');
    await userEvent.click(screen.getByRole('button', { name: 'Daxil ol' }));
    expect(await screen.findByText('E-poçt ünvanı düzgün deyil')).toBeInTheDocument();
  });
});
