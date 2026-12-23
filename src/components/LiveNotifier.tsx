import { L, useLang } from '@/lib/lang';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/context/AuthContext';
import { useRealtime } from '@/hooks/useRealtime';

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const short = (v: string, n = 60) => (v.length > n ? `${v.slice(0, n - 1)}…` : v);

/**
 * Kabinetdə (tələbə və idarəetmə paneli) canlı toast bildirişləri.
 * Yeni hadisə yalnız həmin istifadəçiyə RLS icazəsi olan sətirlər üçün gəlir.
 * Siyahılar, nişanlar və səhifələr öz abunəliyi ilə ayrıca yenilənir.
 */
export function LiveNotifier() {
  useLang();
  const { user, role } = useAuth();
  const toast = useToast();
  const uid = user?.uid;
  const staff = role === 'admin' || role === 'editor';

  // Əməkdaş: yeni gələn mesaj
  useRealtime({ table: 'staff_messages', event: 'INSERT', filter: uid ? `recipient_id=eq.${uid}` : undefined, enabled: !!uid && staff }, (c) => {
    toast.info(L(`Yeni mesaj: ${short(str(c.new.sender_name))} — ${short(str(c.new.subject))}`, `Жаңа хабарлама: ${short(str(c.new.sender_name))} — ${short(str(c.new.subject))}`, `New message: ${short(str(c.new.sender_name))} — ${short(str(c.new.subject))}`));
  });

  // Tələbə: göndərdiyi mesaj oxundu (bu cədvəldə yeganə dəyişən status-dur)
  useRealtime({ table: 'staff_messages', event: 'UPDATE', filter: uid ? `sender_id=eq.${uid}` : undefined, enabled: !!uid }, (c) => {
    if (str(c.new.status) === 'read') toast.info(L(`Mesajınız oxundu: ${short(str(c.new.subject))}`, `Хабарламаңыз оқылды: ${short(str(c.new.subject))}`, `Your message was read: ${short(str(c.new.subject))}`));
  });

  // Hər iki tərəf: qarşı tərəfdən yeni cavab
  useRealtime({ table: 'staff_message_replies', event: 'INSERT', enabled: !!uid }, (c) => {
    if (str(c.new.author_id) === uid) return;
    toast.info(L(`Yeni cavab: ${short(str(c.new.author_name) || L('İstifadəçi', 'Пайдаланушы', 'User'))}`, `Жаңа жауап: ${short(str(c.new.author_name) || 'İstifadəçi')}`, `New reply: ${short(str(c.new.author_name) || 'İstifadəçi')}`));
  });

  // Yeni elan / tədbir
  useRealtime({ table: 'announcements', event: 'INSERT', enabled: !!uid }, (c) => {
    if (c.new.published === true) toast.info(L(`Yeni elan: ${short(str(c.new.title))}`, `Жаңа хабарландыру: ${short(str(c.new.title))}`, `New announcement: ${short(str(c.new.title))}`));
  });
  useRealtime({ table: 'events', event: 'INSERT', enabled: !!uid }, (c) => {
    toast.info(L(`Yeni tədbir: ${short(str(c.new.title))}`, `Жаңа іс-шара: ${short(str(c.new.title))}`, `New event: ${short(str(c.new.title))}`));
  });

  // Yeni form açıldı (daimi bildiriş cədvəlindən; mesaj/cavab üçün yuxarıdakı abunəliklər kifayətdir)
  useRealtime({ table: 'notifications', event: 'INSERT', filter: uid ? `user_id=eq.${uid}` : undefined, enabled: !!uid }, (c) => {
    if (str(c.new.kind) === 'form') toast.info(`${short(str(c.new.title))}: ${short(str(c.new.body))}`);
  });

  // Admin: əlaqə formundan yeni müraciət
  useRealtime({ table: 'contact_messages', event: 'INSERT', enabled: !!uid && role === 'admin' }, (c) => {
    toast.info(L(`Yeni müraciət: ${short(str(c.new.subject))}`, `Жаңа өтініш: ${short(str(c.new.subject))}`, `New inquiry: ${short(str(c.new.subject))}`));
  });

  return null;
}
