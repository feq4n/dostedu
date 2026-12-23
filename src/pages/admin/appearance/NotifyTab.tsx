import { tl } from '@/lib/adminLabels';
import { L, useLang } from '@/lib/lang';
import { RotateCcw } from 'lucide-react';
import { Button, TextField } from '@/components/ui';
import { fillTemplate, TEMPLATE_GROUPS, TEMPLATE_MAX, TEMPLATES, unknownPlaceholders } from '@/lib/siteConfig';
import { Panel, type TabProps } from './shared';

const SAMPLE: Record<'az' | 'kk' | 'en', Record<string, string>> = {
  az: { sender: 'Aysel Məmmədova', subject: 'Layihə haqqında sual', title: 'Təcrübə üzrə sorğu', text: 'Salam, cavabınız üçün təşəkkür edirəm.' },
  kk: { sender: 'Айсәуле Мәметова', subject: 'Жоба туралы сұрақ', title: 'Тәжірибе туралы өтініш', text: 'Сәлеметсіз бе, жауабыңызға рақмет.' },
  en: { sender: 'Alex Morgan', subject: 'Question about the project', title: 'Internship enquiry', text: 'Hello, thank you for your reply.' },
};

export function NotifyTab({ draft, update }: TabProps) {
  const lang = useLang();
  const set = (key: string, v: string) => update((d) => {
    const templates = { ...d.templates };
    if (v) templates[key] = v; else delete templates[key];
    return { ...d, templates };
  });
  return (
    <div className="grid gap-6">
      <p className="rounded-xl border border-line bg-surface-2/60 p-4 text-sm text-muted">
        {L("Bu mətnlər həm push bildirişdə, həm də e-poçt bildirişinin başlığında və mətnində göstərilir. Yeri gələn məlumat {sender} kimi yer tutucu ilə yazılır. Boş sahə standart mətni saxlayır. Dəyişiklik yalnız yeni bildirişlərə təsir edir. Başlıq 160, mətn 500 simvola kəsilir. Server tərəfi üçün 20261129000002_site_customization_v2.sql miqrasiyası bazada tətbiq olunmalıdır.", "Бұл мәтіндер push-хабарландыруда және электрондық пошта хабарландыруының тақырыбы мен мәтінінде көрсетіледі. Динамикалық ақпарат {sender} сияқты орынбасар арқылы беріледі. Бос өріс әдепкі мәтінді сақтайды. Өзгеріс тек жаңа хабарландыруларға әсер етеді. Тақырып 160, мәтін 500 таңбамен шектеледі. Сервер жағында 20261129000002_site_customization_v2.sql миграциясы дерекқорға қолданылуы керек.", "These templates appear in push notifications and in email notification subjects and bodies. Dynamic values use placeholders such as {sender}. Blank fields keep the default text. Changes affect new notifications only. Subjects are limited to 160 characters and bodies to 500. Apply the 20261129000002_site_customization_v2.sql migration to the database for server-side support.")}
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        {TEMPLATE_GROUPS.map((g) => {
          const defs = TEMPLATES.filter((t) => t.group === g);
          return (
            <Panel key={g} title={tl(g)}>
              {defs.map((t) => {
                const v = draft.templates[t.key] ?? '';
                const bad = unknownPlaceholders(v, t.vars);
                return (
                  <div key={t.key} className="grid gap-1.5">
                    <TextField label={tl(t.label)} maxLength={TEMPLATE_MAX} value={v} placeholder={t.default} onChange={(e) => set(t.key, e.target.value)}
                      hint={`${L("Yer tutucular", "Орынбасарлар", "Placeholders")}: ${t.vars.map((x) => `{${x}}`).join(' ')}`} error={bad.length ? `${L("Naməlum yer tutucu", "Белгісіз орынбасар", "Unknown placeholder")}: {${bad[0]}}` : undefined} />
                    <p className="text-xs text-muted">{L("Nümunə", "Мысал", "Example")}: <span className="font-semibold text-ink">{fillTemplate(v || t.default, SAMPLE[lang])}</span></p>
                    {v && <div><Button variant="ghost" size="sm" onClick={() => set(t.key, '')}><RotateCcw className="size-4" aria-hidden />{L("Standart", "Әдепкі", "Default")}</Button></div>}
                  </div>
                );
              })}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
