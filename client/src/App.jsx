import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CitizenDashboardPage from './pages/CitizenDashboardPage';
import CitizenReportsPage from './pages/CitizenReportsPage';
import ReportCreatePage from './pages/ReportCreatePage';
import ReportDetailsPage from './pages/ReportDetailsPage';
import ReportEditPage from './pages/ReportEditPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminReportsPage from './pages/AdminReportsPage';
import AdminMapViewPage from './pages/AdminMapViewPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            {/* Public Pages */}
            <Route index element={<HomePage />} />
            <Route path="reports" element={<CitizenReportsPage />} />
            <Route path="reports/:id" element={<ReportDetailsPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />

            {/* Protected Citizen Routes */}
            <Route
              path="reports/new"
              element={
                <ProtectedRoute>
                  <ReportCreatePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="reports/:id/edit"
              element={
                <ProtectedRoute>
                  <ReportEditPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <CitizenDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Protected Admin Routes */}
            <Route
              path="admin"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin/reports"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin/map"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminMapViewPage />
                </ProtectedRoute>
              }
            />

            {/* 404 Catch-All */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
