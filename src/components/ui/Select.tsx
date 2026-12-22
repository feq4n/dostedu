import { Children, Fragment, forwardRef, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode, type Ref, type SelectHTMLAttributes } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { L, useLang } from '@/lib/lang';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

const DEFAULT_LOOK = 'w-full rounded-xl border border-field-line bg-field px-3.5 py-2.5 text-[0.95rem] text-ink transition focus:border-brand disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted';

interface Opt { value: string; label: string; disabled: boolean }

const textOf = (n: ReactNode): string => Children.toArray(n).map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : isValidElement(c) ? textOf((c.props as { children?: ReactNode }).children) : '')).join('');

/** <option> siyahısını çıxarır. <optgroup> və ya başqa element varsa null qaytarır (onda standart select istifadə olunur). */
function parseOptions(children: ReactNode): Opt[] | null {
  const out: Opt[] = [];
  let ok = true;
  const walk = (nodes: ReactNode) => {
    Children.forEach(nodes, (c) => {
      if (!ok || !isValidElement(c)) return;
      const el = c as ReactElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>;
      if (el.type === Fragment) { walk(el.props.children); return; }
      if (el.type === 'option') {
        const label = textOf(el.props.children);
        out.push({ value: el.props.value !== undefined ? String(el.props.value) : label, label, disabled: !!el.props.disabled });
        return;
      }
      ok = false;
    });
  };
  walk(children);
  return ok ? out : null;
}

/** "Seçin…" kimi boş dəyərli yer tutucu. "Hamısı" kimi real boş seçimlər buraya düşmür. */
const isPlaceholder = (o: Opt) => o.value === '' && /(…|\.\.\.)$/.test(o.label.trim());

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> {
  /** Seçim düyməsinin görünüşü. Verilməsə standart sahə görünüşü işlənir. */
  className?: string;
  /** Düyməni əhatə edən qutunun sinifləri (məs. kiçik cədvəl xanası üçün "inline-block"). */
  wrapperClassName?: string;
}

/**
 * Tətbiqin öz seçim komponenti: mobildə aşağıdan açılan siyahı, masaüstündə dropdown.
 * Altında gizli standart <select> qalır, ona görə react-hook-form (ref/onChange), label və testlər əvvəlki kimi işləyir.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ className, wrapperClassName, children, ...rest }, ref) {
  const opts = parseOptions(children);
  if (!opts || rest.multiple || (rest.size ?? 0) > 1) return <select ref={ref} className={className ?? DEFAULT_LOOK} {...rest}>{children}</select>;
  return <CustomSelect opts={opts} selectRef={ref} className={className} wrapperClassName={wrapperClassName} {...rest}>{children}</CustomSelect>;
});

type CustomProps = Omit<SelectProps, 'children'> & { opts: Opt[]; selectRef: Ref<HTMLSelectElement>; children: ReactNode };
type Pos = { top?: number; bottom?: number; left: number; width: number; maxH: number };

function CustomSelect({ opts, selectRef, className, wrapperClassName, children, id, ...native }: CustomProps) {
  const { 'aria-label': ariaLabel, 'aria-describedby': describedBy, 'aria-invalid': ariaInvalid, onFocus, ...nativeRest } = native;
  useLang();
  const uid = useId();
  const inner = useRef<HTMLSelectElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const setRefs = useCallback((node: HTMLSelectElement | null) => {
    inner.current = node;
    if (typeof selectRef === 'function') selectRef(node);
    else if (selectRef) (selectRef as { current: HTMLSelectElement | null }).current = node;
  }, [selectRef]);

  const [current, setCurrent] = useState(() => String(native.value ?? native.defaultValue ?? ''));
  const [labelText, setLabelText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState<Pos | null>(null);

  /* Dəyər həmişə gizli select-dən oxunur (react-hook-form və nəzarət olunan dəyərlər eyni yolla işləyir). */
  useLayoutEffect(() => {
    const v = inner.current?.value ?? '';
    setCurrent((p) => (p === v ? p : v));
    if (id) {
      const l = Array.from(document.getElementsByTagName('label')).find((x) => x.htmlFor === id);
      const t = l?.textContent?.trim() ?? '';
      setLabelText((p) => (p === t ? p : t));
    }
  });

  const sel = opts.find((o) => o.value === current);
  const shown = sel?.label ?? '';
  const disabled = !!nativeRest.disabled;
  const name = ariaLabel ?? labelText;
  /* Heç nə seçilməyibsə yer tutucu siyahıda göstərilmir; seçimdən sonra sıfırlamaq üçün görünür. */
  const items = current === '' ? opts.filter((o) => !isPlaceholder(o)) : opts;

  const openList = () => {
    if (disabled) return;
    const r = triggerRef.current?.getBoundingClientRect();
    if (r && window.matchMedia?.('(min-width: 640px)')?.matches) {
      const below = window.innerHeight - r.bottom - 12;
      const above = r.top - 12;
      const up = below < 200 && above > below;
      const maxH = Math.max(120, Math.min(288, up ? above : below));
      setPos(up ? { bottom: window.innerHeight - r.top + 4, left: r.left, width: r.width, maxH } : { top: r.bottom + 4, left: r.left, width: r.width, maxH });
    } else setPos(null);
    setActive(Math.max(0, items.findIndex((o) => o.value === current)));
    setOpen(true);
  };

  const closeList = (refocus = true) => { setOpen(false); if (refocus) triggerRef.current?.focus(); };

  const choose = (i: number) => {
    const o = items[i];
    if (!o || o.disabled) return;
    closeList();
    const el = inner.current;
    if (el && el.value !== o.value) { el.value = o.value; el.dispatchEvent(new Event('change', { bubbles: true })); }
    setCurrent(o.value);
  };

  useEffect(() => { if (open) listRef.current?.focus(); }, [open]);
  useEffect(() => { if (open) document.getElementById(`${uid}-o${active}`)?.scrollIntoView({ block: 'nearest' }); }, [open, active, uid]);
  /* Mobil panel açıq olanda arxadakı səhifə sürüşməsin. */
  useEffect(() => {
    if (!open || pos) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open, pos]);
  useEffect(() => {
    if (!open || !pos) return;
    const close = (e: Event) => { if (e.type === 'scroll' && listRef.current?.contains(e.target as Node)) return; setOpen(false); };
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => { window.removeEventListener('resize', close); window.removeEventListener('scroll', close, true); };
  }, [open, pos]);

  const step = (from: number, dir: 1 | -1) => {
    const n = items.length;
    for (let k = 1; k <= n; k++) { const i = (from + dir * k + n * k) % n; if (!items[i].disabled) return i; }
    return from;
  };
  const onListKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = items.length;
    if (!n) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeList(); } return; }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setActive((a) => step(a, 1)); break;
      case 'ArrowUp': e.preventDefault(); setActive((a) => step(a, -1)); break;
      case 'Home': e.preventDefault(); setActive(step(-1, 1)); break;
      case 'End': e.preventDefault(); setActive(step(n, -1)); break;
      case 'Enter': case ' ': e.preventDefault(); choose(active); break;
      case 'Escape': e.preventDefault(); e.stopPropagation(); closeList(); break;
      case 'Tab': closeList(false); break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const ch = e.key.toLowerCase();
          const hit = Array.from({ length: n }, (_, k) => (active + 1 + k) % n).find((i) => !items[i].disabled && items[i].label.toLowerCase().startsWith(ch));
          if (hit !== undefined) setActive(hit);
        }
    }
  };

  return (
    <div className={cx('relative', wrapperClassName)}>
      <select ref={setRefs} id={id} aria-label={ariaLabel} aria-hidden="true" tabIndex={-1} className="sr-only" onFocus={(e) => { triggerRef.current?.focus(); onFocus?.(e); }} {...nativeRest}>{children}</select>
      <button ref={triggerRef} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${uid}-list` : undefined}
        aria-label={name ? `${name}: ${shown || '—'}` : undefined} aria-describedby={describedBy} aria-invalid={ariaInvalid} disabled={disabled}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openList(); } }}
        className={cx('flex items-center justify-between gap-2 text-left', className ?? DEFAULT_LOOK)}>
        <span className={cx('min-w-0 flex-1 truncate', !current && 'text-placeholder')}>{shown || '\u00A0'}</span>
        <ChevronDown className={cx('size-4 shrink-0 text-muted transition', open && 'rotate-180')} aria-hidden />
      </button>
      {open && createPortal(
        <div className={cx('fixed inset-0 z-[80]', !pos && 'bg-overlay')} onPointerDown={(e) => { if (e.target === e.currentTarget) closeList(false); }}>
          <div ref={listRef} id={`${uid}-list`} role="listbox" tabIndex={-1} aria-label={name || undefined} aria-activedescendant={items.length ? `${uid}-o${active}` : undefined} onKeyDown={onListKey}
            style={pos ? { position: 'fixed', top: pos.top, bottom: pos.bottom, left: pos.left, width: pos.width, maxHeight: pos.maxH } : undefined}
            className={cx('overflow-y-auto overscroll-contain bg-surface p-1.5 text-ink shadow-pop outline-none', pos ? 'rounded-xl border border-line' : 'absolute inset-x-0 bottom-0 max-h-[70dvh] rounded-t-3xl px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2')}>
            {!pos && <div role="presentation" className="mx-auto mb-2 h-1 w-10 rounded-full bg-line" />}
            {!pos && name && <p role="presentation" className="px-3 pb-2 text-sm font-semibold text-muted">{name}</p>}
            {!items.length && <p role="presentation" className="px-3 py-2 text-sm text-muted">{L('Seçim yoxdur', 'Таңдау жоқ', 'No options')}</p>}
            {items.map((o, i) => (
              <div key={`${o.value}-${i}`} id={`${uid}-o${i}`} role="option" aria-selected={o.value === current} aria-disabled={o.disabled || undefined}
                onPointerEnter={() => { if (!o.disabled) setActive(i); }} onClick={() => choose(i)}
                className={cx('flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-[0.95rem]', o.disabled && 'cursor-not-allowed opacity-50', i === active && 'bg-surface-2', o.value === current && 'font-semibold text-brand')}>
                <span className="min-w-0 break-words">{o.label || '—'}</span>
                {o.value === current && <Check className="size-4 shrink-0" aria-hidden />}
              </div>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
