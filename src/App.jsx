import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import CanvasBackground from './components/layout/CanvasBackground';
import VisitorTracker from "./components/layout/VisitorTracker";
import PageTransition from './components/layout/PageTransition';
import PageLoader from './components/layout/PageLoader';
import RouteErrorBoundary from './components/layout/RouteErrorBoundary';
import PageLayout from './components/layout/PageLayout';
import HomePage from './pages/HomePage';
import siteConfig from './data/siteConfig.json';
import { useTranslation } from './hooks/translation';
import { THEME_COLORS } from './theme';

// Sayfalar ve ağır bileşenler (framer-motion sayfaları) ilk pakette değil, ihtiyaç anında yüklenir
const pageLoaders = {
  about: () => import('./pages/AboutPage'),
  skills: () => import('./pages/SkillsPage'),
  education: () => import('./pages/EducationPage'),
  experience: () => import('./pages/ExperiencePage'),
  projects: () => import('./pages/ProjectsPage'),
  certifications: () => import('./pages/CertificationsPage'),
  json: () => import('./pages/JsonEndpointPage'),
  guestbook: () => import('./pages/GuestbookPage'),
  admin: () => import('./pages/AdminPage'),
  workWithMe: () => import('./pages/WorkWithMePage'),
};
const AboutPage = lazy(pageLoaders.about);
const SkillsPage = lazy(pageLoaders.skills);
const EducationPage = lazy(pageLoaders.education);
const ExperiencePage = lazy(pageLoaders.experience);
const ProjectsPage = lazy(pageLoaders.projects);
const CertificationsPage = lazy(pageLoaders.certifications);
const JsonEndpointPage = lazy(pageLoaders.json);
const GuestbookPage = lazy(pageLoaders.guestbook);
const AdminPage = lazy(pageLoaders.admin);
const WorkWithMePage = lazy(pageLoaders.workWithMe);

import { startBackgroundPreload, boostRoute } from './lib/preload';

// Not read from document.title: deep-link HTML files carry their own page's title.
const DEFAULT_TITLE = 'Emre Tiryaki — Backend Developer';
// Paths whose tab title uses the matching navbar label (nav.<key>)
const TITLED_PAGES = ['about', 'skills', 'education', 'experience', 'projects', 'certifications', 'guestbook'];
// Real routes that keep DEFAULT_TITLE; any other path is the not-found view
const UNTITLED_ROUTES = ['admin', 'json'];

function NotFound() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  return (
    <PageLayout title={t('notFound.title')} subtitle={pathname}>
      <Link to="/" className="self-center underline" style={{ color: THEME_COLORS.accent.primary }}>
        {t('notFound.back')}
      </Link>
    </PageLayout>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    const key = location.pathname.replace(/^\/|\/$/g, '');
    if (key === '') document.title = `Emre Tiryaki — ${t('home.role')}`;
    else if (TITLED_PAGES.includes(key)) document.title = `${t(`nav.${key}`)} — Emre Tiryaki`;
    else document.title = UNTITLED_ROUTES.includes(key) ? DEFAULT_TITLE : `${t('notFound.title')} — Emre Tiryaki`;
  }, [location.pathname, t]);

  return (
    <AnimatePresence mode="wait">
      <RouteErrorBoundary key={location.pathname}>
      <Suspense fallback={<PageLoader />}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
        <Route path="/about" element={<PageTransition><AboutPage /></PageTransition>} />
        <Route path="/skills" element={<PageTransition><SkillsPage /></PageTransition>} />
        <Route path="/education" element={<PageTransition><EducationPage /></PageTransition>} />
        <Route path="/experience" element={<PageTransition><ExperiencePage /></PageTransition>} />
        <Route path="/projects" element={<PageTransition><ProjectsPage /></PageTransition>} />
        <Route path="/certifications" element={<PageTransition><CertificationsPage /></PageTransition>} />
        {siteConfig.showGuestbook && (
          <Route path="/guestbook" element={<PageTransition><GuestbookPage /></PageTransition>} />
        )}
        {/* Gizli yönetim sayfası: navbar'da yok, Firebase Auth + rules ile korunur */}
        <Route path="/admin" element={<PageTransition><AdminPage /></PageTransition>} />
        {/* JSON endpoint: herkese açık, ham JSON yanıtı döner (sayfa değil) */}
        <Route path="/json" element={<JsonEndpointPage />} />
        {/* Unknown paths (GitHub Pages serves them via 404.html) keep their URL and say the link is wrong */}
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
      </Suspense>
      </RouteErrorBoundary>
    </AnimatePresence>
  );
}

function MainLayout() {
  return (
    <main
      id="main"
      tabIndex={-1}
      style={{
        outline: "none" /* focused only as the skip link target */,
        position: "relative",
        zIndex: 10,
        width: "100%",
        height: "100dvh" /* mobil tarayıcı adres çubuğunu hesaba katar */,
        paddingTop: "calc(5rem + env(safe-area-inset-top))" /* clears floating navbar */,
        paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom))",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        justifyContent: "flex-start",
        boxSizing: "border-box",
      }}
    >
      <VisitorTracker />
      <AnimatedRoutes />
    </main>
  );
}

function AppContent() {
  const location = useLocation();
  const { t } = useTranslation();
  const isWorkWithMe = location.pathname.replace(/\/$/, '') === '/work-with-me';

  // Görselleri ve GitHub verisini arka planda, öncelik sırasıyla ön yükle
  useEffect(() => {
    if (isWorkWithMe) return;
    startBackgroundPreload(location.pathname);
    // Tarayıcı boştayken diğer sayfaların kodunu önceden indir (gezinme anında gecikme olmasın)
    const prefetch = () => {
      const { about, skills, education, experience, projects, certifications } = pageLoaders;
      [about, skills, education, experience, projects, certifications].forEach((load) => load().catch(() => {}));
    };
    const id = typeof requestIdleCallback === 'function'
      ? requestIdleCallback(prefetch, { timeout: 4000 })
      : setTimeout(prefetch, 2500);
    return () => (typeof cancelIdleCallback === 'function' ? cancelIdleCallback(id) : clearTimeout(id));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Kullanıcı bir sayfaya geçince o sayfanın bekleyen yüklemeleri öne alınır
  useEffect(() => {
    boostRoute(location.pathname);
  }, [location.pathname]);

  if (isWorkWithMe) {
    return (
      <RouteErrorBoundary>
        <Suspense fallback={null}>
          <WorkWithMePage />
        </Suspense>
      </RouteErrorBoundary>
    );
  }

  return (
    <div style={{ position: 'relative', minHeight: '100dvh', overflow: 'hidden' }}>
      {/* If the canvas fails, only the background is dropped; the site stays up */}
      <RouteErrorBoundary fallback={null}>
        <CanvasBackground />
      </RouteErrorBoundary>
      {/* A plain #main link would change the URL hash; moving focus directly keeps the route untouched */}
      <a
        href="#main"
        className="skip-link"
        style={{ background: THEME_COLORS.accent.primary, color: THEME_COLORS.background.primary }}
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main').focus();
        }}
      >
        {t('common.skipToContent')}
      </a>
      <Navbar />
      <MainLayout />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      {/* İşletim sisteminde "hareketi azalt" açıksa framer-motion animasyonları sadeleşir */}
      <MotionConfig reducedMotion="user">
        <AppContent />
      </MotionConfig>
    </BrowserRouter>
  );
}

export default App;
