import { Award, BookOpen, BookOpenCheck, CalendarDays, CircleHelp, ClipboardList, FileCheck, Flag, FolderKanban, HeartHandshake, History, Inbox, LayoutDashboard, ListChecks, Mail, Medal, Megaphone, PanelBottom, Palette, Settings, StickyNote, TrendingUp, Trophy, UserRound, Users, Video } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStaffUnread } from '@/hooks/useStaffUnread';
import { useText } from '@/services/siteConfig';
import AppShell, { type NavItem } from './AppShell';

export default function AdminLayout() {
  const { role } = useAuth();
  const t = useText();
  const unreadMessages = useStaffUnread();
  const items: NavItem[] = [
    { to: '/admin', label: t('admin.nav.stats'), icon: <LayoutDashboard className="size-5" />, end: true },
    { to: '/admin/announcements', label: t('admin.nav.announcements'), icon: <Megaphone className="size-5" /> },
    { to: '/admin/materials', label: t('admin.nav.materials'), icon: <BookOpen className="size-5" /> },
    { to: '/admin/events', label: t('admin.nav.events'), icon: <CalendarDays className="size-5" /> },
    { to: '/admin/inbox', label: t('admin.nav.inbox'), icon: <Inbox className="size-5" />, badge: unreadMessages },
    ...(role === 'admin' ? [
      { to: '/admin/forms', label: t('admin.nav.forms'), icon: <ClipboardList className="size-5" /> },
      { to: '/admin/team', label: t('admin.nav.team'), icon: <UserRound className="size-5" /> },
      { to: '/admin/projects', label: 'Layihələr', icon: <FolderKanban className="size-5" /> },
      { to: '/admin/certificates', label: 'Sertifikatlar', icon: <Award className="size-5" /> },
      { to: '/admin/project-submissions', label: 'Layihə təqdimləri', icon: <FileCheck className="size-5" /> },
      { to: '/admin/registrants', label: 'İştirakçı siyahıları', icon: <ListChecks className="size-5" /> },
      { to: '/admin/culture', label: 'Mədəniyyət və dostluq', icon: <HeartHandshake className="size-5" /> },
      { to: '/admin/achievements', label: 'Nailiyyətlər', icon: <Trophy className="size-5" /> },
      { to: '/admin/winners', label: 'Qaliblər', icon: <Medal className="size-5" /> },
      { to: '/admin/stats', label: 'Statistika', icon: <TrendingUp className="size-5" /> },
      { to: '/admin/reports', label: 'Mesaj şikayətləri', icon: <Flag className="size-5" /> },
      { to: '/admin/meetings', label: 'Canlı görüşlər', icon: <Video className="size-5" /> },
      { to: '/admin/faq', label: t('admin.nav.faq'), icon: <CircleHelp className="size-5" /> },
      { to: '/admin/footer', label: t('admin.nav.footer'), icon: <PanelBottom className="size-5" /> },
      { to: '/admin/appearance', label: t('admin.nav.appearance'), icon: <Palette className="size-5" /> },
      { to: '/admin/activity', label: t('admin.nav.activity'), icon: <History className="size-5" /> },
      { to: '/admin/pages', label: t('admin.nav.pages'), icon: <StickyNote className="size-5" /> },
      { to: '/admin/site', label: t('admin.nav.site'), icon: <Settings className="size-5" /> },
      { to: '/admin/users', label: t('admin.nav.users'), icon: <Users className="size-5" /> },
      { to: '/admin/messages', label: t('admin.nav.messages'), icon: <Mail className="size-5" /> },
    ] : []),
    { to: '/admin/guide', label: t('admin.nav.guide'), icon: <BookOpenCheck className="size-5" /> },
  ];
  return <AppShell items={items} title={t('admin.title')} />;
}
