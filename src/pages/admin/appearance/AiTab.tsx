import { L, useLang } from '@/lib/lang';
import { Plus, Trash2 } from 'lucide-react';
import { Button, SelectField, TextArea, TextField } from '@/components/ui';
import { AI_TONE_OPTIONS, DEFAULT_AI_GREETING, DEFAULT_AI_NAME, DEFAULT_AI_SAMPLES, type AiConfig, type AiTone } from '@/lib/siteConfig';
import { Panel, selectCls, type TabProps } from './shared';

export function AiTab({ draft, update }: TabProps) {
  useLang();
  const a = draft.ai;
  const set = (p: Partial<AiConfig>) => update((d) => ({ ...d, ai: { ...d.ai, ...p } }));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title={L('Ad, salam və üslub', 'Атауы, сәлемдесу және стиль', 'Name, greeting and style')} text={L('Boş sahə standart dəyəri saxlayır. Ad və üslub server tərəfdə də tətbiq olunur (təxminən bir dəqiqə ərzində).', 'Бос өріс әдепкі мәнді сақтайды. Атау мен стиль серверде де қолданылады (шамамен бір минут ішінде).', 'An empty field keeps the default. Name and style also apply on the server (within about a minute).')}>
        <TextField label={L('Köməkçinin adı', 'Көмекшінің атауы', 'Assistant name')} maxLength={40} placeholder={DEFAULT_AI_NAME} value={a.name} onChange={(e) => set({ name: e.target.value })} hint={L('Söhbət pəncərəsinin başlığı və düymənin adı. Yalnız hərf, rəqəm, boşluq və tire.', 'Чат терезесінің тақырыбы және түйме атауы. Тек әріп, сан, бос орын және дефис.', 'Chat window title and button name. Letters, digits, spaces and hyphens only.')} />
        <TextArea label={L('Salamlama mətni', 'Сәлемдесу мәтіні', 'Greeting text')} rows={5} maxLength={600} placeholder={DEFAULT_AI_GREETING} value={a.greeting} onChange={(e) => set({ greeting: e.target.value })} hint={`${a.greeting.length} / 600`} />
        <SelectField label={L('Cavab üslubu', 'Жауап стилі', 'Answer style')} value={a.tone} onChange={(e) => set({ tone: e.target.value as AiTone })}>
          {AI_TONE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </SelectField>
        <p className="text-xs text-muted">{L('Üslub köməkçinin cavab tərzinə təsir edir; mənbələr, mövzu istiqaməti və təhlükəsizlik qaydaları dəyişmir (onlar AI_ASSISTANT.md və serverdədir).', 'Стиль көмекшінің жауап беру мәнеріне әсер етеді; дереккөздер, тақырып бағыты және қауіпсіздік ережелері өзгермейді (олар AI_ASSISTANT.md мен серверде).', 'Style affects how the assistant answers; sources, topic scope and safety rules do not change (they live in AI_ASSISTANT.md and on the server).')}</p>
      </Panel>
      <Panel title={L('Nümunə suallar', 'Үлгі сұрақтар', 'Sample questions')} text={L('Söhbət boşdurkən düymə kimi göstərilir. Ən çox 6. Siyahı boşdursa standart suallar göstərilir.', 'Чат бос кезде түйме ретінде көрсетіледі. Ең көбі 6. Тізім бос болса, әдепкі сұрақтар шығады.', 'Shown as buttons while the chat is empty. Up to 6. Default questions are used if the list is empty.')}>
        <ul className="grid gap-2">
          {a.samples.map((s, i) => (
            <li key={i} className="flex items-center gap-2">
              <input aria-label={L(`Nümunə sual ${i + 1}`, `Үлгі сұрақ ${i + 1}`, `Sample question ${i + 1}`)} value={s} maxLength={120} onChange={(e) => set({ samples: a.samples.map((x, j) => (j === i ? e.target.value : x)) })} className={selectCls} />
              <button type="button" aria-label={L(`Nümunə sual ${i + 1}: sil`, `Үлгі сұрақ ${i + 1}: жою`, `Sample question ${i + 1}: delete`)} onClick={() => set({ samples: a.samples.filter((_, j) => j !== i) })} className="grid size-11 shrink-0 place-items-center rounded-lg border border-line text-muted transition hover:text-danger"><Trash2 className="size-4" aria-hidden /></button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={a.samples.length >= 6} onClick={() => set({ samples: [...a.samples, ''] })}><Plus className="size-4" aria-hidden />{L('Sual əlavə et', 'Сұрақ қосу', 'Add question')}</Button>
          {!a.samples.length && <Button variant="ghost" onClick={() => set({ samples: [...DEFAULT_AI_SAMPLES] })}>{L('Standartdan başla', 'Әдепкіден бастау', 'Start from defaults')}</Button>}
        </div>
        <div className="rounded-2xl border border-line bg-surface-2/50 p-4" aria-label={L('Önizləmə', 'Алдын ала қарау', 'Preview')}>
          <p className="mb-2 text-sm font-bold">{a.name.trim() || DEFAULT_AI_NAME}</p>
          <p className="max-w-[92%] rounded-2xl rounded-bl-md bg-surface px-3.5 py-2.5 text-[0.92rem] leading-relaxed">{a.greeting.trim() || DEFAULT_AI_GREETING}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(a.samples.filter((s) => s.trim()).length ? a.samples.filter((s) => s.trim()) : DEFAULT_AI_SAMPLES).map((s, i) => <span key={i} className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium">{s}</span>)}
          </div>
        </div>
      </Panel>
    </div>
  );
}
