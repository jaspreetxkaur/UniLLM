import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout.jsx';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { AppLayout } from '../layouts/AppLayout.jsx';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { DocsLayout } from '../layouts/DocsLayout.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { AdminRoute } from './AdminRoute.jsx';
import { PublicOnlyRoute } from './PublicOnlyRoute.jsx';
import { LoadingSpinner } from '../components/common/States.jsx';

// Eager core entry views
import LandingPage from '../pages/public/LandingPage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import SignupPage from '../pages/auth/SignupPage.jsx';

// Lazy-loaded Public pages
const PricingPage = lazy(() => import('../pages/public/PricingPage.jsx'));
const DevelopersPage = lazy(() => import('../pages/public/DevelopersPage.jsx'));
const StatusPage = lazy(() => import('../pages/public/StatusPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/public/NotFoundPage.jsx'));
const ProductPage = lazy(() =>
  import('../pages/public/MarketingPages.jsx').then((m) => ({ default: m.ProductPage }))
);
const SolutionsPage = lazy(() =>
  import('../pages/public/MarketingPages.jsx').then((m) => ({ default: m.SolutionsPage }))
);
const EnterprisePage = lazy(() =>
  import('../pages/public/MarketingPages.jsx').then((m) => ({ default: m.EnterprisePage }))
);
const SecurityPage = lazy(() =>
  import('../pages/public/MarketingPages.jsx').then((m) => ({ default: m.SecurityPage }))
);
const AboutPage = lazy(() =>
  import('../pages/public/MarketingPages.jsx').then((m) => ({ default: m.AboutPage }))
);
const CareersPage = lazy(() =>
  import('../pages/public/MarketingPages.jsx').then((m) => ({ default: m.CareersPage }))
);
const ChangelogPage = lazy(() =>
  import('../pages/public/MarketingPages.jsx').then((m) => ({ default: m.ChangelogPage }))
);
const BlogPage = lazy(() =>
  import('../pages/public/BlogPages.jsx').then((m) => ({ default: m.BlogPage }))
);
const BlogDetailPage = lazy(() =>
  import('../pages/public/BlogPages.jsx').then((m) => ({ default: m.BlogDetailPage }))
);
const ContactPage = lazy(() =>
  import('../pages/public/ContactFormsPages.jsx').then((m) => ({ default: m.ContactPage }))
);
const BookDemoPage = lazy(() =>
  import('../pages/public/ContactFormsPages.jsx').then((m) => ({ default: m.BookDemoPage }))
);
const TalkToSalesPage = lazy(() =>
  import('../pages/public/ContactFormsPages.jsx').then((m) => ({ default: m.TalkToSalesPage }))
);
const GetStartedPage = lazy(() =>
  import('../pages/public/ContactFormsPages.jsx').then((m) => ({ default: m.GetStartedPage }))
);

// Lazy-loaded Docs & Auth secondary pages
const DocsHomePage = lazy(() => import('../pages/documentation/DocsHomePage.jsx'));
const DocsApiPage = lazy(() => import('../pages/documentation/DocsApiPage.jsx'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage.jsx'));
const OnboardingPage = lazy(() => import('../pages/auth/OnboardingPage.jsx'));

// Lazy-loaded Developer App pages
const OverviewPage = lazy(() => import('../pages/dashboard/OverviewPage.jsx'));
const PlaygroundPage = lazy(() => import('../pages/playground/PlaygroundPage.jsx'));
const ModelsPage = lazy(() => import('../pages/models/ModelsPage.jsx'));
const ModelDetailPage = lazy(() => import('../pages/models/ModelDetailPage.jsx'));
const ArenaPage = lazy(() => import('../pages/models/ArenaPage.jsx'));
const RequestsPage = lazy(() => import('../pages/requests/RequestsPage.jsx'));
const RequestTracePage = lazy(() => import('../pages/requests/RequestTracePage.jsx'));
const AnalyticsPage = lazy(() => import('../pages/analytics/AnalyticsPage.jsx'));
const CostsPage = lazy(() => import('../pages/costs/CostsPage.jsx'));
const RoutingPage = lazy(() => import('../pages/routing/RoutingPage.jsx'));
const CachePage = lazy(() => import('../pages/cache/CachePage.jsx'));
const ApiKeysPage = lazy(() => import('../pages/api-keys/ApiKeysPage.jsx'));
const UsagePage = lazy(() => import('../pages/usage/UsagePage.jsx'));
const BillingPage = lazy(() => import('../pages/billing/BillingPage.jsx'));
const NotificationsPage = lazy(() => import('../pages/notifications/NotificationsPage.jsx'));
const SettingsPage = lazy(() => import('../pages/settings/SettingsPage.jsx'));

// Lazy-loaded Admin Console pages
const AdminOverviewPage = lazy(() => import('../pages/admin/AdminOverviewPage.jsx'));
const AdminEmployeesPage = lazy(() => import('../pages/admin/AdminEmployeesPage.jsx'));
const AdminEmployeeDetailPage = lazy(() => import('../pages/admin/AdminEmployeeDetailPage.jsx'));
const AdminReferralsPage = lazy(() => import('../pages/admin/AdminReferralsPage.jsx'));
const AdminTeamsPage = lazy(() => import('../pages/admin/AdminTeamsPage.jsx'));
const AdminTeamDetailPage = lazy(() => import('../pages/admin/AdminTeamDetailPage.jsx'));
const AdminLimitsPage = lazy(() => import('../pages/admin/AdminLimitsPage.jsx'));
const AdminAuditLogsPage = lazy(() => import('../pages/admin/AdminAuditLogsPage.jsx'));
const AdminModelsPage = lazy(() => import('../pages/admin/AdminModelsPage.jsx'));
const AdminAlertsPage = lazy(() => import('../pages/admin/AdminAlertsPage.jsx'));
const AdminSecurityPage = lazy(() => import('../pages/admin/AdminSecurityPage.jsx'));
const AdminSettingsPage = lazy(() => import('../pages/admin/AdminSettingsPage.jsx'));

function PageFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <LoadingSpinner label="Loading view..." />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public Marketing & Catalog Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/product" element={<ProductPage />} />
          <Route path="/models" element={<ModelsPage />} />
          <Route path="/models/:id" element={<ModelDetailPage />} />
          <Route path="/solutions" element={<SolutionsPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/enterprise" element={<EnterprisePage />} />
          <Route path="/developers" element={<DevelopersPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/book-demo" element={<BookDemoPage />} />
          <Route path="/talk-to-sales" element={<TalkToSalesPage />} />
          <Route path="/get-started" element={<GetStartedPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/changelog" element={<ChangelogPage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
        </Route>

        {/* Documentation Layout Routes */}
        <Route element={<DocsLayout />}>
          <Route path="/docs" element={<DocsHomePage />} />
          <Route path="/api-reference" element={<DocsApiPage />} />
        </Route>

        {/* Auth Routes (Redirect logged-in users to /app) */}
        <Route element={<PublicOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
        </Route>

        {/* Protected Onboarding */}
        <Route element={<ProtectedRoute />}>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/dashboard" element={<Navigate to="/app" replace />} />
        </Route>

        {/* Protected Developer Console */}
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="playground" element={<PlaygroundPage />} />
            <Route path="models" element={<ModelsPage />} />
            <Route path="models/:id" element={<ModelDetailPage />} />
            <Route path="arena" element={<ArenaPage />} />
            <Route path="requests" element={<RequestsPage />} />
            <Route path="requests/:id" element={<RequestTracePage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="costs" element={<CostsPage />} />
            <Route path="routing" element={<RoutingPage />} />
            <Route path="cache" element={<CachePage />} />
            <Route path="api-keys" element={<ApiKeysPage />} />
            <Route path="usage" element={<UsagePage />} />
            <Route path="billing" element={<BillingPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Organization Admin Console */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="teams" element={<AdminTeamsPage />} />
            <Route path="teams/:id" element={<AdminTeamDetailPage />} />
            <Route path="employees" element={<AdminEmployeesPage />} />
            <Route path="employees/:id" element={<AdminEmployeeDetailPage />} />
            <Route path="referrals" element={<AdminReferralsPage />} />
            <Route path="models" element={<AdminModelsPage />} />
            <Route path="policies" element={<RoutingPage />} />
            <Route path="limits" element={<AdminLimitsPage />} />
            <Route path="alerts" element={<AdminAlertsPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="api-keys" element={<ApiKeysPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="costs" element={<CostsPage />} />
            <Route path="billing" element={<BillingPage />} />
            <Route path="security" element={<AdminSecurityPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        {/* 404 Catch-all inside Public Layout */}
        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

