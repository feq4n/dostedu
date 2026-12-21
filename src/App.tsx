import { lazy, Suspense } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/components/Toast';
import { InstallPrompt } from '@/components/InstallPrompt';
import { SiteConfigEffects } from '@/components/SiteConfigEffects';
import { PreviewBar } from '@/components/PreviewBar';
import { useFeatures } from '@/services/siteConfig';
import { useLang } from '@/lib/lang';
import AppRoutes from '@/routes/AppRoutes';

// DostEdu AI çatı ayrıca (lazy) yüklənir: ilk səhifə yükünə təsir etmir
const ChatWidget = lazy(() => import('@/components/chat/ChatWidget'));

/** Admin panelindən söndürülə bilən qlobal elementlər (söhbət çatı, quraşdırma təklifi). */
function GlobalWidgets() {
  const f = useFeatures();
  return (
    <>
      {f.chatWidget && <Suspense fallback={null}><ChatWidget /></Suspense>}
      {f.installPrompt && <InstallPrompt />}
    </>
  );
}

export default function App() {
  const lang = useLang();
  return (
    <BrowserRouter>
      <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <SiteConfigEffects />
          <AuthProvider>
            <ToastProvider>
              {/* Dil dəyişəndə səhifə ağacı yenidən qurulur: etiket cədvəlləri (labels.ts) və tarix formatı dərhal yenilənir. */}
              <AppRoutes key={lang} />
              <GlobalWidgets />
              <PreviewBar />
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </MotionConfig>
      </LazyMotion>
    </BrowserRouter>
  );
}
