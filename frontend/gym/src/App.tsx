import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import React, { lazy, Suspense } from "react";
import "./App.css";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "./context/ThemeContext";

// Lazy load pages for code splitting
const LandingPage = lazy(() => import("./components/LandingPage"));
const LoginPage = lazy(() => import("./components/auth/LoginPage"));
const RegisterPage = lazy(() => import("./components/auth/RegisterPage"));
const AccountVerification = lazy(() => import("./components/auth/AccountVerification"));
const ForgotPassword = lazy(() => import("./components/auth/ForgotPassword"));
const GymSetupPage = lazy(() => import("./components/setup/GymSetupPage"));
const DashboardLayout = lazy(() => import("./components/layout/DashboardLayout"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Members = lazy(() => import("./pages/Members"));
const Trainers = lazy(() => import("./pages/Trainers"));


// Loading fallback component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="text-center">
      <div className="inline-block w-12 h-12 mb-4 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
      <p className="font-medium text-gray-600">Loading...</p>
    </div>
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Toaster />
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/demo" element={<Navigate to="/register" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-account" element={<AccountVerification />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/setup" element={<GymSetupPage />} />

            {/* Protected Pages with Layout */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/members" element={<Members />} />
              <Route path="/trainers" element={<Trainers />} />
            </Route>
          </Routes>
        </Suspense>
      </Router>
    </ThemeProvider>
  );
}

export default App;
