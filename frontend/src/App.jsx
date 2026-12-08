import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';

import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const FeaturesPage = lazy(() => import('./pages/FeaturesPage'));
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardHome = lazy(() => import('./pages/app/DashboardHome'));
const BusinessProfilePage = lazy(() => import('./pages/app/BusinessProfilePage'));
const ProductsPage = lazy(() => import('./pages/app/ProductsPage'));
const ContentWriterPage = lazy(() => import('./pages/app/ContentWriterPage'));
const CampaignPlannerPage = lazy(() => import('./pages/app/CampaignPlannerPage'));
const CustomerSegmentsPage = lazy(() => import('./pages/app/CustomerSegmentsPage'));
const OffersPage = lazy(() => import('./pages/app/OffersPage'));
const AnalyticsPage = lazy(() => import('./pages/app/AnalyticsPage'));
const MarketingDoctorPage = lazy(() => import('./pages/app/MarketingDoctorPage'));

function RouteLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6"
    >
      <div className="h-9 w-9 rounded-full border-4 border-teal-500/30 border-t-teal-500 animate-spin" />
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
        Loading MarketMate AI…
      </p>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <Suspense fallback={<RouteLoader />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="profile" element={<BusinessProfilePage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="content" element={<ContentWriterPage />} />
            <Route path="campaigns" element={<CampaignPlannerPage />} />
            <Route path="segments" element={<CustomerSegmentsPage />} />
            <Route path="offers" element={<OffersPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="doctor" element={<MarketingDoctorPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <AnimatedRoutes />
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
