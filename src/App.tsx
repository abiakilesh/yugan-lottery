import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';

const Home          = lazy(() => import('./pages/Home'));
const Today         = lazy(() => import('./pages/Today'));
const Results       = lazy(() => import('./pages/Results'));
const LiveDraw      = lazy(() => import('./pages/LiveDraw'));
const Winners       = lazy(() => import('./pages/Winners'));
const Gallery       = lazy(() => import('./pages/Gallery'));
const About         = lazy(() => import('./pages/About'));
const Contact       = lazy(() => import('./pages/Contact'));
const Auth          = lazy(() => import('./pages/Auth'));
const Admin         = lazy(() => import('./pages/Admin'));
const Dashboard     = lazy(() => import('./pages/admin/Dashboard'));
const AdminResults  = lazy(() => import('./pages/admin/Results'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));
const NotFound      = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center">Loading…</div>}>
      <Routes>
        <Route path="/"        element={<Home />} />
        <Route path="/today"   element={<Today />} />
        <Route path="/results" element={<Results />} />
        <Route path="/live-draw" element={<LiveDraw />} />
        <Route path="/winners" element={<Winners />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/about"   element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/auth"    element={<Auth />} />
        <Route path="/admin"   element={<Admin />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="results"   element={<AdminResults />} />
          <Route path="settings"  element={<AdminSettings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
