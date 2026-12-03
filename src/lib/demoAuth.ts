import { isConfigured } from '@/lib/supabase';
import type { AuthUser, UserProfile } from '@/types';

/**
 * TEST GİRİŞİ (yalnız yerli baxış üçün).
 *
 * Ad `admin`, parol `admin` ilə daxil olmaq admin panelinin görünüşünə baxmağa imkan verir.
 * Bu giriş YALNIZ Supabase qoşulmayanda (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY boşdur) işləyir və
 * brauzerdən kənara çıxmır: serverdə heç bir sessiya yaranmır, verilənlər bazasına çıxış verilmir.
 * Supabase qoşulan kimi test girişi avtomatik söndürülür; real admin hesabı üçün scripts/bootstrap-super-admin.mjs istifadə olunur.
 */
export const DEMO_USERNAME = 'admin';
export const DEMO_PASSWORD = 'admin';
const KEY = 'dostedu-demo-session';

/** Test girişi yalnız baza qoşulmayanda mövcuddur. */
export const demoLoginEnabled = () => !isConfigured;

export const demoUser: AuthUser = { uid: 'demo-admin', email: DEMO_USERNAME };
export const demoProfile: UserProfile = {
  uid: 'demo-admin', firstName: 'Test', lastName: 'Admin', email: DEMO_USERNAME, role: 'admin', isSuperAdmin: true,
};

export const isDemoUsername = (login: string) => demoLoginEnabled() && login.trim().toLowerCase() === DEMO_USERNAME;
export const isDemoCredentials = (login: string, password: string) => isDemoUsername(login) && password === DEMO_PASSWORD;

export function readDemoSession(): boolean {
  if (!demoLoginEnabled()) return false;
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

export function writeDemoSession(on: boolean): void {
  try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* brauzer yaddaşı bağlıdır */ }
}
