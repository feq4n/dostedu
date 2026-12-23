import { L, useLang } from '@/lib/lang';
import { useState } from 'react';
import { Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAsync } from '@/hooks/useAsync';
import { useRealtime } from '@/hooks/useRealtime';
import { useSeo } from '@/hooks/useSeo';
import { Button, ButtonLink, Card, EmptyState, ErrorState, ListSkeleton, PageHeader } from '@/components/ui';
import { StaffMessageDialog, StaffMessageStatusBadge } from '@/components/StaffMessageViews';
import { listSentMessages } from '@/services/staffMessages';
import { fromRow } from '@/services/db';
import { formatDateTime } from '@/utils/format';
import type { StaffMessage } from '@/types';

/** Tələbənin göndərdiyi mesajlar. Yalnız oxumaq olar: redaktə, silmə və yönləndirmə yoxdur. */
export default function SentMessages() {
  useLang();
  useSeo(L('Göndərdiyim mesajlar', 'Жіберген хабарламаларым', 'My sent messages'), undefined, { noindex: true });
  const { user } = useAuth();
  const { data, loading, error, reload, refresh, setData } = useAsync(() => (user ? listSentMessages(user.uid) : Promise.resolve([] as StaffMessage[])), [user?.uid]);
  const [open, setOpen] = useState<StaffMessage | null>(null);

  // Əməkdaş mesajı açan kimi «Göndərildi» → «Oxundu» səhifə yenilənmədən dəyişir.
  useRealtime<Record<string, unknown>>({ table: 'staff_messages', filter: user ? `sender_id=eq.${user.uid}` : undefined, enabled: !!user }, (c) => {
    if (c.eventType === 'DELETE') { const id = String(c.old.id ?? ''); setData((p) => (p ?? []).filter((m) => m.id !== id)); setOpen((cur) => (cur?.id === id ? null : cur)); return; }
    const m = fromRow<StaffMessage>(c.new, ['createdAt', 'readAt']);
    setData((p) => {
      const prev = p ?? [];
      return prev.some((x) => x.id === m.id) ? prev.map((x) => (x.id === m.id ? { ...x, ...m } : x)) : [m, ...prev];
    });
    setOpen((cur) => (cur?.id === m.id ? { ...cur, ...m } : cur));
  }, refresh);

  return (
    <>
      <PageHeader title={L('Göndərdiyim mesajlar', 'Жіберген хабарламаларым', 'My sent messages')} text={L('Əməkdaşlara göndərdiyiniz müraciətlər və onların oxunma vəziyyəti.', 'Қызметкерлерге жіберген өтініштеріңіз және олардың оқылу күйі.', 'Messages you sent to staff and their read status.')} />
      {loading ? <ListSkeleton rows={3} /> : error ? <ErrorState message={error} onRetry={reload} /> :
        data?.length ? (
          <ul className="grid gap-3">
            {data.map((m) => (
              <li key={m.id}>
                <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center" data-testid={`sent-${m.id}`}>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                      <StaffMessageStatusBadge status={m.status} />
                      <time dateTime={m.createdAt}>{formatDateTime(m.createdAt)}</time>
                    </div>
                    <p className="mt-1 break-words font-bold">{m.subject}</p>
                    <p className="break-words text-sm text-muted">{L(`Kimə: ${m.recipientName}`, `Кімге: ${m.recipientName}`, `To: ${m.recipientName}`)}</p>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => setOpen(m)} aria-label={L(`Mesajı aç: ${m.subject}`, `Хабарламаны ашу: ${m.subject}`, `Open message: ${m.subject}`)}>{L('Mesajı aç', 'Хабарламаны ашу', 'Open message')}</Button>
                </Card>
              </li>
            ))}
          </ul>
        ) : <EmptyState icon={<Send className="size-7" aria-hidden />} title={L('Hələ mesaj göndərməmisiniz', 'Әзірге хабарлама жібермедіңіз', 'You have not sent any messages yet')} text={L('Əməkdaşlar səhifəsində əməkdaşın kartındakı «Mesaj göndər» düyməsindən istifadə edin.', 'Қызметкерлер бетіндегі қызметкер картасындағы «Хабарлама жіберу» түймесін пайдаланыңыз.', 'Use the “Send message” button on a staff member’s card on the Staff page.')}
            action={<ButtonLink to="/staff">{L('Əməkdaşlara bax', 'Қызметкерлерді көру', 'View staff')}</ButtonLink>} />}
      <StaffMessageDialog message={open} perspective="sender" viewerId={user?.uid} onClose={() => setOpen(null)} />
    </>
  );
}
