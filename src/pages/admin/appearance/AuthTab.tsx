import { L, useLang } from '@/lib/lang';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { DOMAIN_RE, type AuthConfig } from '@/lib/siteConfig';
import { ALLOWED_EMAIL_DOMAINS } from '@/config/site';
import { Panel, selectCls, type TabProps } from './shared';

export function AuthTab({ draft, update }: TabProps) {
  useLang();
  const a = draft.auth;
  const set = (p: Partial<AuthConfig>) => update((d) => ({ ...d, auth: { ...d.auth, ...p } }));
  const norm = (x: string) => x.trim().toLowerCase().replace(/^@/, '');
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title={L('İcazəli e-poçt domenləri', 'Рұқсат етілген эл. пошта домендері', 'Allowed email domains')} text={L('Doldurulubsa yalnız bu domenlərdən olan e-poçtla qeydiyyat mümkündür (məs. adpk.edu.az). Siyahı boşdursa serverin VITE_ALLOWED_EMAIL_DOMAINS dəyəri qüvvədədir.', 'Толтырылса, тек осы домендердегі эл. поштамен тіркелуге болады (мыс. adpk.edu.az). Тізім бос болса, сервердің VITE_ALLOWED_EMAIL_DOMAINS мәні қолданылады.', 'If filled in, only emails from these domains can register (e.g. adpk.edu.az). If empty, the server’s VITE_ALLOWED_EMAIL_DOMAINS value applies.')}>
        <ul className="grid gap-2">
          {a.allowedDomains.map((d, i) => {
            const invalid = Boolean(d.trim()) && !DOMAIN_RE.test(norm(d));
            return (
              <li key={i} className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <input aria-label={L(`Domen ${i + 1}`, `Домен ${i + 1}`, `Domain ${i + 1}`)} value={d} maxLength={100} placeholder="adpk.edu.az" onChange={(e) => set({ allowedDomains: a.allowedDomains.map((x, j) => (j === i ? e.target.value : x)) })} className={`${selectCls} ${invalid ? 'border-danger' : ''}`} />
                  {invalid && <p role="alert" className="mt-1 text-xs font-semibold text-danger">{L('Düzgün domen yazın (məs. adpk.edu.az)', 'Дұрыс домен жазыңыз (мыс. adpk.edu.az)', 'Enter a valid domain (e.g. adpk.edu.az)')}</p>}
                </div>
                <button type="button" aria-label={L(`Domen ${i + 1}: sil`, `Домен ${i + 1}: жою`, `Domain ${i + 1}: delete`)} onClick={() => set({ allowedDomains: a.allowedDomains.filter((_, j) => j !== i) })} className="grid size-11 place-items-center rounded-lg border border-line text-muted transition hover:text-danger"><Trash2 className="size-4" aria-hidden /></button>
              </li>
            );
          })}
        </ul>
        <div><Button variant="secondary" disabled={a.allowedDomains.length >= 20} onClick={() => set({ allowedDomains: [...a.allowedDomains, ''] })}><Plus className="size-4" aria-hidden />{L('Domen əlavə et', 'Домен қосу', 'Add domain')}</Button></div>
        <p className="text-xs text-muted">
          {a.allowedDomains.length ? L('Yalnız yuxarıdakı domenlər qəbul edilir.', 'Тек жоғарыдағы домендер қабылданады.', 'Only the domains above are accepted.') : ALLOWED_EMAIL_DOMAINS.length ? L(`Hazırda serverin siyahısı qüvvədədir: ${ALLOWED_EMAIL_DOMAINS.join(', ')}.`, `Қазір сервер тізімі қолданылады: ${ALLOWED_EMAIL_DOMAINS.join(', ')}.`, `The server list currently applies: ${ALLOWED_EMAIL_DOMAINS.join(', ')}.`) : L('Hazırda məhdudiyyət yoxdur: istənilən e-poçt qəbul edilir.', 'Қазір шектеу жоқ: кез келген эл. пошта қабылданады.', 'There is currently no restriction: any email is accepted.')}
          {' '}{L('Bu yoxlama qeydiyyat formunda aparılır; ciddi məhdudiyyət üçün Supabase Auth tərəfində də qayda qurun.', 'Бұл тексеру тіркелу формасында орындалады; қатаң шектеу үшін Supabase Auth жағында да ереже орнатыңыз.', 'This check runs in the registration form; for a strict limit, also add a rule in Supabase Auth.')}
        </p>
      </Panel>
    </div>
  );
}
