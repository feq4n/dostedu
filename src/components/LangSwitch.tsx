import { useEffect } from 'react';
import { cx } from '@/components/ui';
import { LANGS, setLang, useLang } from '@/lib/lang';
import { useText } from '@/services/siteConfig';
import { useAuth } from '@/context/AuthContext';
import { savePrefs } from '@/services/notifications';

export function LangSwitch({ className }: { className?: string }) {
  const lang = useLang();
  const { user } = useAuth();
  const uid = user?.uid;
  const chooseLanguage = (value: (typeof LANGS)[number]['value']) => setLang(value);
  useEffect(() => {
    if (uid) void savePrefs(uid, { lang }).catch(() => {});
  }, [uid, lang]);
  const t = useText();
  const idx = Math.max(0, LANGS.findIndex((l) => l.value === lang));
  const current = LANGS[idx];
  const next = LANGS[(idx + 1) % LANGS.length];
  return (
    <>
      <button type="button" onClick={() => chooseLanguage(next.value)} aria-label={`${t('lang.label')}: ${current.name}. ${next.name}`} title={current.name}
        className={cx('grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-surface text-xs font-bold text-brand transition hover:bg-surface-2 active:scale-95 sm:hidden', className)}>
        {current.label}
      </button>
      <div role="radiogroup" aria-label={t('lang.label')} className={cx('hidden h-11 items-center gap-0.5 rounded-xl border border-line bg-surface p-0.5 sm:inline-flex', className)}>
        {LANGS.map(({ value, label, name }) => {
          const on = lang === value;
          return (
            <button key={value} type="button" role="radio" aria-checked={on} aria-label={name} title={name} lang={value} onClick={() => chooseLanguage(value)}
              className={cx('grid h-9 min-w-9 place-items-center rounded-[0.6rem] px-1.5 text-xs font-bold transition', on ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-surface-2 hover:text-ink')}>
              {label}
            </button>
          );
        })}
      </div>
    </>
  );
}
