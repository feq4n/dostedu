import { describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';

// Supabase qoşulubsa test girişi (admin / admin) SÖNÜLÜ olmalıdır: real saytda arxa qapı yaranmasın.
const h = vi.hoisted(() => ({ signIn: vi.fn() }));
vi.mock('@/lib/supabase', () => ({
  isConfigured: true,
  supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }), signInWithPassword: h.signIn, signOut: vi.fn() } },
  NotConfiguredError: class NotConfiguredError extends Error {},
}));
vi.mock('@/services/profiles', () => ({ fetchProfile: vi.fn(), updateOwnProfile: vi.fn() }));

import { AuthProvider, useAuth } from '@/context/AuthContext';

let ctx: ReturnType<typeof useAuth>;
function Probe(): ReactNode { ctx = useAuth(); return <div data-testid="state">{ctx.user ? `user:${ctx.user.uid}` : 'guest'}</div>; }

describe('test girişi (Supabase qoşulub)', () => {
  it('admin / admin sessiya açmır, sorğu Supabase-ə gedir', async () => {
    localStorage.setItem('dostedu-demo-session', '1');
    h.signIn.mockResolvedValue({ error: new Error('Invalid login credentials') });
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByTestId('state')).toHaveTextContent('guest');
    await act(async () => { await expect(ctx.login('admin', 'admin')).rejects.toThrow('Invalid login credentials'); });
    expect(h.signIn).toHaveBeenCalledWith({ email: 'admin', password: 'admin' });
    expect(screen.getByTestId('state')).toHaveTextContent('guest');
  });
});
