import { L, useLang } from '@/lib/lang';
import { useMemo, useState } from 'react';
import { Mail, MailOpen, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAsync } from '@/hooks/useAsync';
import { useRealtime } from '@/hooks/useRealtime';
import { useSeo } from '@/hooks/useSeo';
import { useToast } from '@/components/Toast';
import { deleteMessage, listMessages, listUsers, markMessageRead, setUserRole } from '@/services/users';
import { ResponsiveTable, type Column } from '@/components/admin/ResponsiveTable';
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, ListSkeleton, Modal, PageHeader, Select, SelectField, TextField } from '@/components/ui';
import { friendlyError } from '@/utils/errors';
import { formatDateTime, matchesQuery } from '@/utils/format';
import { colleges, roleLabels } from '@/utils/labels';
import type { ContactMessage, Role, UserProfile } from '@/types';

const userColumns = (selfId: string | undefined, ask: (v: { u: UserProfile; role: Role }) => void): Column<UserProfile>[] => [
  { key: 'name', header: L('Ad', 'Аты', 'Name'), primary: true, cell: (u) => `${u.firstName} ${u.lastName}` },
  { key: 'email', header: L('E-poçt', 'Электрондық пошта', 'Email'), className: 'break-all', cell: (u) => u.email },
  { key: 'college', header: L('Kollec', 'Колледж', 'College'), cell: (u) => (u.college ? colleges[u.college] : '—') },
  {
    key: 'role', header: L('Rol', 'Рөл', 'Role'),
    cell: (u) => (u.isSuperAdmin ? <Badge tone="brand"><ShieldCheck className="size-3" aria-hidden />Developer{u.uid === selfId ? L(' (siz)', ' (сіз)', ' (you)') : ''}</Badge> : u.uid === selfId ? <Badge tone="brand">{roleLabels[u.role]}{L(' (siz)', ' (сіз)', ' (you)')}</Badge> : (
      <Select aria-label={L(`${u.firstName} ${u.lastName} üçün rol`, `${u.firstName} ${u.lastName} рөлі`, `Role for ${u.firstName} ${u.lastName}`)} value={u.role} onChange={(e) => ask({ u, role: e.target.value as Role })}
        wrapperClassName="inline-block" className="h-9 min-w-32 rounded-lg border border-line bg-surface px-3 text-sm [@media(pointer:coarse)]:h-11">
        {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </Select>)),
  },
];

export function AdminUsers() {
  useLang();
  useSeo(L('İstifadəçilər (admin)', 'Пайдаланушылар (admin)', 'Users (admin)'), undefined, { noindex: true });
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => listUsers(), []);
  const [q, setQ] = useState('');
  const [roleF, setRoleF] = useState('');
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<{ u: UserProfile; role: Role } | null>(null);
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => (data ?? []).filter((u) => (!roleF || u.role === roleF) && matchesQuery(q, u.firstName, u.lastName, u.email, u.college)), [data, q, roleF]);
  const pages = Math.max(1, Math.ceil(rows.length / 10));
  const cur = Math.min(page, pages);

  const apply = async () => {
    if (!pending) return;
    setBusy(true);
    try { await setUserRole(pending.u.uid, pending.role); toast.success(L('Rol yeniləndi', 'Рөл жаңартылды', 'Role updated')); setPending(null); reload(); }
    catch (e) { toast.error(friendlyError(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title={L("İstifadəçilər", "Пайдаланушылар", "Users")} text={L("İstifadəçilərin siyahısı və rolların idarə edilməsi.", "Пайдаланушылар тізімі және рөлдерді басқару.", "User list and role management.")} />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_14rem]" role="search">
        <div className="relative"><TextField label={L("Axtarış", "Іздеу", "Search")} type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className="pl-10" /><Search className="pointer-events-none absolute bottom-3 left-3 size-5 text-muted" aria-hidden /></div>
        <SelectField label={L("Rol", "Рөл", "Role")} value={roleF} onChange={(e) => { setRoleF(e.target.value); setPage(1); }}><option value="">{L("Hamısı", "Барлығы", "All")}</option>{Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</SelectField>
      </div>
      {loading ? <ListSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : !rows.length ? <EmptyState title={L("İstifadəçi tapılmadı", "Пайдаланушы табылмады", "No users found")} /> : (
        <div className="grid gap-3">
          <ResponsiveTable<UserProfile> caption={L("İstifadəçilər", "Пайдаланушылар", "Users")} rows={rows.slice((cur - 1) * 10, cur * 10)} rowKey={(u) => u.uid} columns={userColumns(user?.uid, setPending)} />
          <div className="flex items-center justify-between px-1 text-sm text-muted"><span>{rows.length} {L("istifadəçi", "пайдаланушы", "users")}</span>
            <div className="flex items-center gap-2"><Button size="sm" variant="secondary" disabled={cur <= 1} onClick={() => setPage(cur - 1)}>{L("Əvvəlki", "Алдыңғы", "Previous")}</Button><span>{cur} / {pages}</span><Button size="sm" variant="secondary" disabled={cur >= pages} onClick={() => setPage(cur + 1)}>{L("Növbəti", "Келесі", "Next")}</Button></div></div>
        </div>
      )}
      <ConfirmDialog open={!!pending} title={L("Rol dəyişdirilsin?", "Рөл өзгертілсін бе?", "Change role?")} confirmLabel={L("Dəyiş", "Өзгерту", "Change")} loading={busy} onConfirm={apply} onClose={() => setPending(null)}
        text={pending ? L(`${pending.u.firstName} ${pending.u.lastName} üçün rol “${roleLabels[pending.u.role]}” əvəzinə “${roleLabels[pending.role]}” olacaq.`, `${pending.u.firstName} ${pending.u.lastName} рөлі “${roleLabels[pending.u.role]}” орнына “${roleLabels[pending.role]}” болады.`, `The role of ${pending.u.firstName} ${pending.u.lastName} will change from “${roleLabels[pending.u.role]}” to “${roleLabels[pending.role]}”.`) : ''} />
    </>
  );
}

export function AdminMessages() {
  useLang();
  useSeo(L('Mesajlar (admin)', 'Хабарламалар (admin)', 'Messages (admin)'), undefined, { noindex: true });
  const toast = useToast();
  const { data, loading, error, reload, refresh } = useAsync(() => listMessages(), []);
  useRealtime({ table: 'contact_messages' }, refresh, refresh);
  const [open, setOpen] = useState<ContactMessage | null>(null);
  const [del, setDel] = useState<ContactMessage | null>(null);
  const [busy, setBusy] = useState(false);

  const view = async (m: ContactMessage) => {
    setOpen(m);
    if (m.status === 'new') { try { await markMessageRead(m.id, 'read'); refresh(); } catch { /* sakit */ } }
  };
  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try { await deleteMessage(del.id); toast.success(L('Mesaj silindi', 'Хабарлама жойылды', 'Message deleted')); setDel(null); reload(); }
    catch (e) { toast.error(friendlyError(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title={L("Əlaqə mesajları", "Байланыс хабарламалары", "Contact messages")} text={L("Əlaqə formasından gələn mesajlar.", "Байланыс формасынан келген хабарламалар.", "Messages received through the contact form.")} />
      {loading ? <ListSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <EmptyState icon={<Mail className="size-7" aria-hidden />} title={L("Mesaj yoxdur", "Хабарлама жоқ", "No messages")} text={L("Əlaqə formasından gələn mesajlar burada görünəcək.", "Байланыс формасынан келген хабарламалар осында көрсетіледі.", "Contact form messages will appear here.")} /> : (
        <ul className="grid gap-3">{data.map((m) => (
          <li key={m.id}><Card className="flex items-start gap-3 p-4">
            {m.status === 'new' ? <Mail className="mt-1 size-5 shrink-0 text-accent" aria-hidden /> : <MailOpen className="mt-1 size-5 shrink-0 text-muted" aria-hidden />}
            <button className="min-w-0 flex-1 text-left" onClick={() => view(m)}>
              <span className="flex flex-wrap items-center gap-2">{m.status === 'new' && <Badge tone="accent">{L("Yeni", "Жаңа", "New")}</Badge>}<span className="font-bold">{m.subject}</span></span>
              <span className="block truncate text-sm text-muted">{m.name} · {m.email} · {formatDateTime(m.createdAt)}</span>
            </button>
            <Button size="sm" variant="ghost" className="text-danger" onClick={() => setDel(m)} aria-label={`${L("Sil:", "Жою:", "Delete:")} ${m.subject}`}><Trash2 className="size-4" /></Button>
          </Card></li>))}</ul>
      )}
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.subject ?? ''} wide>
        {open && <><p className="text-sm text-muted">{open.name} · <a className="text-brand hover:underline" href={`mailto:${open.email}`}>{open.email}</a> · {formatDateTime(open.createdAt)}</p><p className="mt-4 whitespace-pre-wrap break-words leading-relaxed">{open.message}</p></>}
      </Modal>
      <ConfirmDialog open={!!del} title={L("Mesaj silinsin?", "Хабарлама жойылсын ба?", "Delete message?")} text={L("Bu mesaj həmişəlik silinəcək.", "Бұл хабарлама біржола жойылады.", "This message will be permanently deleted.")} loading={busy} onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}
