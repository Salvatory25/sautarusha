import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, Link } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { ProgrammeDetailPage } from './pages/ProgrammeDetailPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { ResearchPage } from './pages/ResearchPage';
import { StudentLifePage } from './pages/StudentLifePage';
import { InternationalPage } from './pages/InternationalPage';
import { NewsPage } from './pages/NewsPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ContactPage } from './pages/ContactPage';
import { AccessibilityPage, PrivacyPolicyPage } from './pages/LegalPage';

// Code-split the protected /admin bundle so public visitors never download CMS code
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-28 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-[#0052B4]">404 — Page Not Found</p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#003580]">The requested page could not be found</h1>
      <p className="mt-3 text-sm text-slate-600">
        The URL may have changed during the modernization of the SAUT Arusha Centre website. Use the links below to continue.
      </p>
      <div className="mt-7 flex justify-center gap-3">
        <Link to="/" className="rounded-md bg-[#003580] px-5 py-2.5 text-sm font-bold text-white">
          Return Home
        </Link>
        <Link to="/academics" className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-bold text-[#003580]">
          Browse Programmes
        </Link>
      </div>
    </div>
  );
}

export function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          {/* Protected CMS Route — Hidden custom path (/ingia), code-split */}
          <Route
            path="/ingia/*"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen flex items-center justify-center bg-[#042159] text-slate-300 text-sm">
                    Loading SAUT Arusha CMS...
                  </div>
                }
              >
                <AdminDashboardPage />
              </Suspense>
            }
          />

          {/* Public University Website Routes */}
          <Route
            path="*"
            element={
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/academics" element={<AcademicsPage />} />
                  <Route path="/academics/:slug" element={<ProgrammeDetailPage />} />
                  <Route path="/admissions" element={<AdmissionsPage />} />
                  <Route path="/research" element={<ResearchPage />} />
                  <Route path="/student-life" element={<StudentLifePage />} />
                  <Route path="/international" element={<InternationalPage />} />
                  <Route path="/news" element={<NewsPage />} />
                  <Route path="/news/:slug" element={<ArticleDetailPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/accessibility" element={<AccessibilityPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Layout>
            }
          />
        </Routes>
      </BrowserRouter>
    </SiteProvider>
  );
}

export default App;
