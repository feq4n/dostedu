import { Badge, Button, Modal } from '@/components/ui';
import { StaffThread } from '@/components/StaffThread';
import { formatDateTime } from '@/utils/format';
import type { StaffMessage } from '@/types';
import { useT } from '@/lib/ui18n';

export function StaffMessageStatusBadge({ status }: { status: StaffMessage['status'] }) {
  const t = useT();
  return status === 'read' ? <Badge tone="success">{t('message.read')}</Badge> : <Badge>{t('message.sent')}</Badge>;
}

/** Mesajın tam məzmunu (yalnız oxumaq üçün: redaktə, silmə və yönləndirmə yoxdur). */
export function StaffMessageDialog({ message, perspective, viewerId, onClose }: { message: StaffMessage | null; perspective: 'sender' | 'recipient'; viewerId?: string; onClose: () => void }) {
  const t = useT();
  return (
    <Modal open={!!message} onClose={onClose} title={message?.subject ?? t('message.title')} wide>
      {message && (
        <div className="grid gap-4">
          {perspective === 'recipient' ? (
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="font-semibold text-muted">{t('message.sender')}</dt><dd className="break-words"><span data-testid="staff-message-sender">{message.senderName}</span>{!message.senderVerified && <span className="ml-2" data-testid="staff-message-unverified"><Badge tone="danger">{t('message.unverified')}</Badge></span>}</dd></div>
              <div><dt className="font-semibold text-muted">{t('message.college')}</dt><dd className="break-words" data-testid="staff-message-group">{message.senderGroup || '—'}</dd></div>
              <div><dt className="font-semibold text-muted">{t('message.subject')}</dt><dd className="break-words">{message.subject}</dd></div>
              <div><dt className="font-semibold text-muted">{t('message.date')}</dt><dd>{formatDateTime(message.createdAt)}</dd></div>
              <div><dt className="font-semibold text-muted">{t('message.status')}</dt><dd className="mt-0.5"><StaffMessageStatusBadge status={message.status} /></dd></div>
              {message.readAt && <div><dt className="font-semibold text-muted">{t('message.readAt')}</dt><dd>{formatDateTime(message.readAt)}</dd></div>}
            </dl>
          ) : (
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="font-semibold text-muted">{t('message.to')}</dt><dd className="break-words">{message.recipientName}</dd></div>
              <div><dt className="font-semibold text-muted">{t('message.sentAt')}</dt><dd>{formatDateTime(message.createdAt)}</dd></div>
              <div><dt className="font-semibold text-muted">{t('message.status')}</dt><dd className="mt-0.5"><StaffMessageStatusBadge status={message.status} /></dd></div>
              {message.readAt && <div><dt className="font-semibold text-muted">{t('message.readAt')}</dt><dd>{formatDateTime(message.readAt)}</dd></div>}
            </dl>
          )}
          {perspective === 'recipient' && !message.senderVerified && <p className="rounded-xl border border-danger/40 bg-danger-soft p-3 text-sm" role="note">{t('message.guestWarning')}</p>}
          <p className="whitespace-pre-wrap break-words rounded-xl bg-surface-2 p-4" data-testid="staff-message-body">{message.message}</p>
          {viewerId && <StaffThread key={message.id} message={message} viewerId={viewerId} />}
          <div className="flex justify-end"><Button variant="secondary" onClick={onClose}>{t('message.close')}</Button></div>
        </div>
      )}
    </Modal>
  );
}
