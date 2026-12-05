import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import type { Role } from '@/types';

const h = vi.hoisted(() => ({
  auth: { user: null as unknown, profile: null as unknown, role: 'student' as Role, loading: false },
  register: vi.fn(),
}));

vi.mock('@/context/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({
    ...h.auth, configured: false,
    login: vi.fn(), register: h.register, logout: vi.fn(), resetPassword: vi.fn(), updatePassword: vi.fn(), updateProfile: vi.fn(),
  }),
}));

import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/components/Toast';
import AppRoutes from '@/routes/AppRoutes';

const renderAt = (path: string) => render(
  <MemoryRouter initialEntries={[path]}>
    <ThemeProvider><ToastProvider><AppRoutes /></ToastProvider></ThemeProvider>
  </MemoryRouter>,
);

const signedOut = () => (h.register.mockReset(), Object.assign(h.auth, { user: null, profile: null, role: 'student', loading: false }));
const signIn = (role: Role) => Object.assign(h.auth, {
  user: { uid: 'u1', email: 'a@b.az' },
  profile: { uid: 'u1', firstName: 'Aysel', lastName: 'Məmmədova', email: 'a@b.az', role },
  role, loading: false,
});

beforeEach(signedOut);

describe('ictimai səhifələr', () => {
  const cases: [string, RegExp][] = [
    ['/', /İki kollec, bir rəqəmsal körpü/],
    ['/announcements', /^Elanlar$/],
    ['/materials', /Tədris materialları/],
    ['/events', /^Tədbirlər$/],
    ['/about', /^Haqqımızda$/],
    ['/contact', /^Əlaqə$/],
    ['/login', /^Daxil ol$/],
    ['/register', /^Qeydiyyat$/],
    ['/forgot-password', /Şifrənin bərpası/],
  ];
  it.each(cases)('%s render olunur', async (path, heading) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });

  it('naməlum ünvan 404 göstərir', async () => {
    renderAt('/yoxdur-bele-seyfe');
    expect(await screen.findByText('Səhifə tapılmadı')).toBeInTheDocument();
  });

  it('elan və tədbir detalı nümunə məlumatla açılır, olmayan id isə boş vəziyyət göstərir', async () => {
    const a = renderAt('/announcements/sample-a1');
    expect(await screen.findByRole('heading', { level: 1, name: /imtahan cədvəli/ })).toBeInTheDocument();
    a.unmount();
    renderAt('/events/yoxdur');
    expect(await screen.findByText('Tədbir tapılmadı')).toBeInTheDocument();
  });

  it('layihə adı yalnız “DostEdu” kimi görünür', async () => {
    renderAt('/');
    await screen.findByRole('heading', { level: 1 });
    expect(document.body.textContent).not.toMatch(/Social Work|DostEdu Hub|Hub/);
    expect(document.title).toBe('DostEdu');
  });
});

describe('axtarış və filtr', () => {
  it('elanlarda axtarış nəticəni süzür və boş vəziyyət göstərir', async () => {
    const user = userEvent.setup();
    renderAt('/announcements');
    await screen.findByText(/Nümunə: Təcrübə yerləri/);
    await user.type(screen.getByLabelText('Axtarış'), 'tecrube');
    expect(screen.queryByText(/imtahan cədvəli/)).not.toBeInTheDocument();
    expect(screen.getByText(/Təcrübə yerləri/)).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Axtarış'));
    await user.type(screen.getByLabelText('Axtarış'), 'zzzz');
    expect(await screen.findByText('Uyğun elan tapılmadı')).toBeInTheDocument();
  });
});

describe('əlaqə səhifəsi', () => {
  it('rəsmi əlaqə məlumatları göstərilir; mesaj üçün əməkdaş yoxdursa forma əvəzinə izahat çıxır, giriş tələb olunmur', async () => {
    renderAt('/contact');
    expect(await screen.findByRole('heading', { level: 1, name: 'Əlaqə' })).toBeInTheDocument();
    expect(await screen.findByText('Mesaj göndərmək üçün hazırda əməkdaş əlavə olunmayıb.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Göndər' })).not.toBeInTheDocument();
    expect(screen.queryByText(/giriş edin/i)).not.toBeInTheDocument();
  });
});
