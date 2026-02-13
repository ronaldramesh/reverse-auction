import { lazy } from 'react';

// Lazy load heavy components
export const LazyAdminDashboard = lazy(() => import('../pages/AdminDashboard'));
export const LazyRequestDetails = lazy(() => import('../pages/RequestDetails'));
export const LazyAnalytics = lazy(() => import('../components/admin/Analytics'));