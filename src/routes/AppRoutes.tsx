import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '@/layouts/PublicLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import AdminLayout from '@/layouts/AdminLayout';
import { PageLoader } from '@/components/PageLoader';
import { GuestOnly, RequireAuth, RequireRole } from './guards';
import { useAuth } from '@/context/AuthContext';
import { useFeatures } from '@/services/siteConfig';
import { useLocation } from 'react-router-dom';
import Home from '@/pages/public/Home';

const named = <T extends Record<string, unknown>, K extends keyof T>(imp: Promise<T>, k: K) => imp.then((m) => ({ default: m[k] as React.ComponentType }));

const Announcements = lazy(() => named(import('@/pages/public/Announcements'), 'Announcements'));
const AnnouncementDetail = lazy(() => named(import('@/pages/public/Announcements'), 'AnnouncementDetail'));
const Materials = lazy(() => named(import('@/pages/public/Materials'), 'Materials'));
const MaterialDetail = lazy(() => named(import('@/pages/public/Materials'), 'MaterialDetail'));
const Projects = lazy(() => import('@/pages/public/Projects'));
const AdminProjects = lazy(() => named(import('@/pages/admin/Site'), 'AdminProjects'));
const Events = lazy(() => named(import('@/pages/public/Events'), 'Events'));
const EventDetail = lazy(() => named(import('@/pages/public/Events'), 'EventDetail'));
const About = lazy(() => import('@/pages/public/About'));
const Contact = lazy(() => import('@/pages/public/Contact'));
const Staff = lazy(() => import('@/pages/public/Staff'));
const Maintenance = lazy(() => import('@/pages/public/Maintenance'));
const CustomPage = lazy(() => import('@/pages/public/CustomPage'));
const NotFound = lazy(() => import('@/pages/public/NotFound'));

const Login = lazy(() => import('@/pages/auth/Login'));
const Register = lazy(() => import('@/pages/auth/Register'));
const ForgotPassword = lazy(() => import('@/pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/auth/ResetPassword'));

const Overview = lazy(() => import('@/pages/dashboard/Overview'));
const Profile = lazy(() => import('@/pages/dashboard/Profile'));
const Participants = lazy(() => import('@/pages/dashboard/Participants'));
const MyCertificates = lazy(() => named(import('@/pages/Certificates'), 'MyCertificates'));
const AdminCertificates = lazy(() => named(import('@/pages/Certificates'), 'AdminCertificates'));
const VerifyCertificate = lazy(() => named(import('@/pages/Certificates'), 'VerifyCertificate'));
const MySubmissions = lazy(() => named(import('@/pages/ProjectSubmissions'), 'MySubmissions'));
const AdminSubmissions = lazy(() => named(import('@/pages/ProjectSubmissions'), 'AdminSubmissions'));
const Registrants = lazy(() => import('@/pages/admin/Registrants'));
const Culture = lazy(() => import('@/pages/public/Culture'));
const AdminCulture = lazy(() => named(import('@/pages/admin/Site'), 'AdminCulture'));
const Achievements = lazy(() => import('@/pages/public/Achievements'));
const Winners = lazy(() => import('@/pages/admin/Winners'));
const AdminAchievements = lazy(() => named(import('@/pages/admin/Site'), 'AdminAchievements'));
const StatsPage = lazy(() => import('@/pages/admin/Stats'));
const Privacy = lazy(() => named(import('@/pages/public/Legal'), 'Privacy'));
const Rules = lazy(() => named(import('@/pages/public/Legal'), 'Rules'));
const Friends = lazy(() => import('@/pages/dashboard/Friends'));
const Chat = lazy(() => import('@/pages/dashboard/Chat'));
const Reports = lazy(() => import('@/pages/admin/Reports'));
const Meetings = lazy(() => import('@/pages/public/Meetings'));
const AdminMeetings = lazy(() => named(import('@/pages/admin/Site'), 'AdminMeetings'));
const Saved = lazy(() => import('@/pages/dashboard/Saved'));
const Notifications = lazy(() => import('@/pages/dashboard/Notifications'));
const SentMessages = lazy(() => import('@/pages/dashboard/SentMessages'));

const AdminOverview = lazy(() => import('@/pages/admin/Overview'));
const AdminGuide = lazy(() => import('@/pages/admin/Guide'));
const AdminAnnouncements = lazy(() => named(import('@/pages/admin/Content'), 'AdminAnnouncements'));
const AdminMaterials = lazy(() => named(import('@/pages/admin/Content'), 'AdminMaterials'));
const AdminEvents = lazy(() => named(import('@/pages/admin/Content'), 'AdminEvents'));
const AdminUsers = lazy(() => named(import('@/pages/admin/People'), 'AdminUsers'));
const AdminMessages = lazy(() => named(import('@/pages/admin/People'), 'AdminMessages'));
const AdminSite = lazy(() => named(import('@/pages/admin/Site'), 'AdminSite'));
const AdminFaq = lazy(() => named(import('@/pages/admin/Site'), 'AdminFaq'));
const AdminFooter = lazy(() => named(import('@/pages/admin/Site'), 'AdminFooter'));
const AdminAppearance = lazy(() => import('@/pages/admin/Appearance'));
const AdminActivity = lazy(() => named(import('@/pages/admin/Activity'), 'AdminActivity'));
const AdminPages = lazy(() => named(import('@/pages/admin/Pages'), 'AdminPages'));
const AdminInbox = lazy(() => named(import('@/pages/admin/Inbox'), 'AdminInbox'));
const AdminTeam = lazy(() => named(import('@/pages/admin/Team'), 'AdminTeam'));
const AdminForms = lazy(() => named(import('@/pages/admin/Forms'), 'AdminForms'));
const AdminFormEditor = lazy(() => named(import('@/pages/admin/FormEditor'), 'AdminFormEditor'));
const AdminFormResponses = lazy(() => named(import('@/pages/admin/FormResponses'), 'AdminFormResponses'));
const StudentForms = lazy(() => import('@/pages/dashboard/Forms'));
const FormSubmission = lazy(() => import('@/pages/dashboard/FormSubmission'));
const FormEntry = lazy(() => import('@/pages/public/FormEntry'));

/** Texniki iş rejimi: admin/redaktordan başqa hamıya növbə səhifəsi; giriş və şifrə bərpası yolları açıq qalır. */
const OPEN_DURING_MAINTENANCE = /^\/(login|forgot-password|reset-password)\/?$/;
function useMaintenanceBlocked() {
  const { maintenance } = useFeatures();
  const { role, user, loading } = useAuth();
  const { pathname } = useLocation();
  if (!maintenance.enabled || OPEN_DURING_MAINTENANCE.test(pathname)) return false;
  if (loading) return false;
  return !(user && (role === 'admin' || role === 'editor'));
}

export default function AppRoutes() {
  const blocked = useMaintenanceBlocked();
  if (blocked) return <Suspense fallback={<PageLoader />}><Maintenance /></Suspense>;
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="announcements/:id" element={<AnnouncementDetail />} />
          <Route path="materials" element={<Materials />} />
          <Route path="materials/:id" element={<MaterialDetail />} />
          <Route path="projects" element={<Projects />} />
          <Route path="culture" element={<Culture />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="meetings" element={<Meetings />} />
          <Route path="verify" element={<VerifyCertificate />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="about" element={<About />} />
          <Route path="staff" element={<Staff />} />
          <Route path="team" element={<Navigate to="/staff" replace />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="rules" element={<Rules />} />
          <Route path="p/:slug" element={<CustomPage />} />
        </Route>

        <Route element={<GuestOnly />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
        </Route>

        {/* Şifrə bərpası keçidi istifadəçini müvəqqəti sessiya ilə daxil edir, ona görə GuestOnly xaricindədir */}
        <Route path="reset-password" element={<ResetPassword />} />

        {/* Formun paylaşım linki: giriş tələb etmir. Qonaq ad, soyad və e-poçt yazıb davam edir; məhdud auditoriyalı formlar yenə də giriş istəyir. */}
        <Route element={<PublicLayout />}><Route path="f/:slug" element={<FormEntry />} /></Route>

        <Route element={<RequireAuth />}>
          <Route path="dashboard" element={<DashboardLayout />}>
            <Route index element={<Overview />} />
            <Route path="profile" element={<Profile />} />
            <Route path="participants" element={<Participants />} />
            <Route path="certificates" element={<MyCertificates />} />
            <Route path="project-submissions" element={<MySubmissions />} />
            <Route path="friends" element={<Friends />} />
            <Route path="chat/:id" element={<Chat />} />
            <Route path="saved" element={<Saved />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="forms" element={<StudentForms />} />
            <Route path="forms/:formId" element={<FormSubmission />} />
            <Route path="messages" element={<SentMessages />} />
          </Route>

          <Route element={<RequireRole roles={['admin', 'editor']} />}>
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<AdminOverview />} />
              <Route path="announcements" element={<AdminAnnouncements />} />
              <Route path="materials" element={<AdminMaterials />} />
              <Route path="events" element={<AdminEvents />} />
              <Route path="inbox" element={<AdminInbox />} />
              <Route path="guide" element={<AdminGuide />} />
              <Route element={<RequireRole roles={['admin']} />}>
                <Route path="team" element={<AdminTeam />} />
                <Route path="faq" element={<AdminFaq />} />
                <Route path="meetings" element={<AdminMeetings />} />
                <Route path="reports" element={<Reports />} />
                <Route path="stats" element={<StatsPage />} />
                <Route path="achievements" element={<AdminAchievements />} />
                <Route path="winners" element={<Winners />} />
                <Route path="culture" element={<AdminCulture />} />
                <Route path="registrants" element={<Registrants />} />
                <Route path="project-submissions" element={<AdminSubmissions />} />
                <Route path="certificates" element={<AdminCertificates />} />
                <Route path="projects" element={<AdminProjects />} />
                <Route path="footer" element={<AdminFooter />} />
                <Route path="site" element={<AdminSite />} />
                <Route path="appearance" element={<AdminAppearance />} />
                <Route path="activity" element={<AdminActivity />} />
                <Route path="pages" element={<AdminPages />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="messages" element={<AdminMessages />} />
                <Route path="forms" element={<AdminForms />} />
                <Route path="forms/new" element={<AdminFormEditor />} />
                <Route path="forms/:id" element={<AdminFormEditor />} />
                <Route path="forms/:id/responses" element={<AdminFormResponses />} />
              </Route>
            </Route>
          </Route>
        </Route>

        <Route element={<PublicLayout />}><Route path="*" element={<NotFound />} /></Route>
      </Routes>
    </Suspense>
  );
}
