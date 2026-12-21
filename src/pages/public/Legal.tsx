import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useSeo } from '@/hooks/useSeo';
import { PageHeader } from '@/components/ui';
import { LEGAL } from '@/config/legalI18n';
import { useLang } from '@/lib/lang';
import { useText } from '@/services/siteConfig';

/** Yekun mətn hər iki kollecin hüquqşünası tərəfindən təsdiq edilməlidir; təsdiqdən sonra false edin. */
const NEEDS_LEGAL_REVIEW = true;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="mb-6"><h2 className="mb-2 text-lg font-bold">{title}</h2>{children}</section>;
}
const Ul = ({ items }: { items: string[] }) => <ul className="grid list-disc gap-1 pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul>;

function LegalPage({ kind }: { kind: 'privacy' | 'rules' }) {
  const lang = useLang();
  const t = useText();
  const { draftNote, ...docs } = LEGAL[lang];
  const doc = docs[kind];
  useSeo(doc.title, doc.seo);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader title={doc.title} text={doc.text} />
      {NEEDS_LEGAL_REVIEW && <p role="note" className="mb-6 rounded-lg border border-current/20 p-3 text-sm">{draftNote}</p>}
      {doc.sections.map((s) => (
        <Section key={s.title} title={s.title}>
          {s.p && <p>{s.p}</p>}
          {s.items && <Ul items={s.items} />}
          {s.contact && <p className={s.items ? 'mt-2' : undefined}>{s.contact[0]}<Link to="/contact" className="underline">{t('page.contact.title')}</Link>{s.contact[1]}</p>}
        </Section>
      ))}
    </div>
  );
}

export const Privacy = () => <LegalPage kind="privacy" />;
export const Rules = () => <LegalPage kind="rules" />;
