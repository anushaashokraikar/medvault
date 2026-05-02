/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import PatientDashboard from './pages/PatientDashboard';
import PatientUpload from './pages/PatientUpload';
import PatientTimeline from './pages/PatientTimeline';
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorPatientView from './pages/DoctorPatientView';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';

function ProtectedRoute({ children, role }: { children: React.ReactNode, role?: 'patient' | 'doctor' }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-gray-500">Securing session...</p>
        </div>
      </div>
    );
  }

  // 1. Not logged in -> Login
  if (!user) return <Navigate to="/login" replace />;

  // 2. Logged in but profile missing or not onboarded
  if (profile) {
    // If NOT onboarded and NOT on onboarding page -> Force Onboarding
    if (!profile.onboarded && location.pathname !== '/onboarding') {
      return <Navigate to="/onboarding" replace />;
    }
    
    // If ALREADY onboarded and ON onboarding page -> Go to Dashboard
    if (profile.onboarded && location.pathname === '/onboarding') {
      return <Navigate to={profile.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard'} replace />;
    }

    // 3. Role Restriction
    if (role && profile.role !== role) {
      return <Navigate to={profile.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard'} replace />;
    }
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { profile } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-md">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/onboarding" element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          } />
          
          {/* Patient Routes */}
          <Route path="/patient/dashboard" element={
            <ProtectedRoute role="patient">
              <PatientDashboard />
            </ProtectedRoute>
          } />
          <Route path="/patient/upload" element={
            <ProtectedRoute role="patient">
              <PatientUpload />
            </ProtectedRoute>
          } />
          <Route path="/patient/timeline" element={
            <ProtectedRoute role="patient">
              <PatientTimeline />
            </ProtectedRoute>
          } />

          {/* Doctor Routes */}
          <Route path="/doctor/dashboard" element={
            <ProtectedRoute role="doctor">
              <DoctorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/doctor/patient/:id" element={
            <ProtectedRoute role="doctor">
              <DoctorPatientView />
            </ProtectedRoute>
          } />

          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </main>
      <Chatbot />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

