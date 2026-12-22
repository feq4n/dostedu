import { useLocalizedAsync } from '@/hooks/useLocalizedAsync';
import { useMemo } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useSeo } from '@/hooks/useSeo';
import { useContactInfo } from '@/services/site';
import { useText } from '@/services/siteConfig';
import { teamApi } from '@/services/content';
import { SocialLinks } from '@/components/SocialLinks';
import { Card, ErrorState, PageHeader, Skeleton } from '@/components/ui';
import { StaffMessageForm, type MessageTarget } from '@/components/StaffMessageForm';
import { useT } from '@/lib/ui18n';

export default function Contact() {
  const contact = useContactInfo();
  const t = useText();
  const u = useT();
  useSeo(t('page.contact.title'), u('contact.seo'));
  const { data, loading, error, reload } = useLocalizedAsync(() => teamApi.list(), []);
  const recipients = useMemo<MessageTarget[]>(
    () => (data ?? []).filter((m) => m.active && m.profileId).map((m) => ({ profileId: String(m.profileId), name: m.fullName, jobTitle: m.jobTitle })),
    [data],
  );
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader title={t('page.contact.title')} text={t('page.contact.text')} />
      <Card className="p-6 sm:p-8">
        {contact.has ? (
          <ul className="grid gap-4 text-base">
            {contact.email && <li className="flex gap-3"><Mail className="mt-1 size-5 shrink-0 text-brand" aria-hidden /><a className="break-all hover:underline" href={`mailto:${contact.email}`}>{contact.email}</a></li>}
            {contact.phone && <li className="flex gap-3"><Phone className="mt-1 size-5 shrink-0 text-brand" aria-hidden /><a className="hover:underline" href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a></li>}
            {contact.address && <li className="flex gap-3"><MapPin className="mt-1 size-5 shrink-0 text-brand" aria-hidden /><span>{contact.address}</span></li>}
          </ul>
        ) : <p className="text-muted">{u('contact.noInfo')}</p>}
        <SocialLinks className="mt-5" />
      </Card>

      <section className="mt-8" aria-labelledby="contact-message-title">
        <Card className="p-6 sm:p-8">
          <h2 id="contact-message-title" className="text-xl font-extrabold">{t('page.contact.messageTitle')}</h2>
          <p className="mb-5 mt-1 text-sm text-muted">{t('page.contact.messageText')}</p>
          {loading ? <Skeleton className="h-64" />
            : error ? <ErrorState message={error} onRetry={reload} />
            : recipients.length ? <StaffMessageForm recipients={recipients} />
            : <p className="text-muted">{u('contact.noRecipients')}</p>}
        </Card>
      </section>
    </div>
  );
}
