import { useSyncExternalStore } from 'react';

export type Lang = 'az' | 'kk' | 'en';

export const LANGS: { value: Lang; label: string; name: string }[] = [
  { value: 'az', label: 'AZ', name: 'Azərbaycanca' },
  { value: 'kk', label: 'KZ', name: 'Қазақша' },
  { value: 'en', label: 'EN', name: 'English' },
];

export const LANG_STORAGE_KEY = 'dostedu.lang';

export const isLang = (v: unknown): v is Lang => v === 'az' || v === 'kk' || v === 'en';

function readStored(): Lang {
  try {
    const v = localStorage.getItem(LANG_STORAGE_KEY);
    return isLang(v) ? v : 'az';
  } catch {
    return 'az';
  }
}

function persist(l: Lang): boolean {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, l);
    return true;
  } catch {
    return false;
  }
}

function applyToDocument(l: Lang) {
  if (typeof document !== 'undefined') document.documentElement.lang = l;
}

let current: Lang = readStored();
applyToDocument(current);

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

// Keep the active language in sync across tabs and installed PWA windows.
// The browser does not fire `storage` in the tab that performed the write.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== LANG_STORAGE_KEY && event.key !== null) return;
    const next = isLang(event.newValue) ? event.newValue : 'az';
    if (next === current) return;
    current = next;
    applyToDocument(next);
    listeners.forEach((fn) => fn());
  });
}

export const getLang = (): Lang => current;

export function setLang(l: Lang) {
  if (!isLang(l) || l === current) return;
  current = l;
  applyToDocument(l);
  persist(l);
  listeners.forEach((fn) => fn());
}

export const useLang = (): Lang => useSyncExternalStore(subscribe, getLang, getLang);

/** Qısa üçdilli mətn. Komponent dil dəyişəndə yenidən çəkilsin deyə `useLang()` də çağırmalıdır. */
export const L = (az: string, kk: string, en: string): string => ({ az, kk, en })[current];
