import React, { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'
import MobileNav from './components/MobileNav'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

const Dashboard        = lazy(() => import('./pages/Dashboard'))
const SOSPage          = lazy(() => import('./pages/SOSPage'))
const EmergencyContacts= lazy(() => import('./pages/EmergencyContacts'))
const AccidentReport   = lazy(() => import('./pages/AccidentReport'))
const Profile          = lazy(() => import('./pages/Profile'))
const NearbyServicesPage = lazy(() => import('./pages/NearbyServicesPage'))
const AIAssistantPage  = lazy(() => import('./pages/AIAssistantPage'))

function PageLoader() {
  return (
    <div className="flex h-screen items-center justify-center" style={{ background: '#0B0F1E' }}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm" style={{ color: '#6B8BAE' }}>Loading...</span>
      </div>
    </div>
  )
}

function AppRoutes() {
  const location = useLocation()
  const isProtected = !['/login', '/register', '/forgot-password', '/reset-password', '/'].includes(location.pathname)
  return (
    <ErrorBoundary key={location.pathname}>
      <Routes>
        <Route path="/"                element={<Landing />} />
        <Route path="/login"           element={<Login />} />
        <Route path="/register"        element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password"  element={<ResetPassword />} />

        <Route path="/dashboard" element={<ProtectedRoute><Suspense fallback={<PageLoader />}><Dashboard /></Suspense></ProtectedRoute>} />
        <Route path="/sos"       element={<ProtectedRoute><Suspense fallback={<PageLoader />}><SOSPage /></Suspense></ProtectedRoute>} />
        <Route path="/contacts"  element={<ProtectedRoute><Suspense fallback={<PageLoader />}><EmergencyContacts /></Suspense></ProtectedRoute>} />
        <Route path="/report"    element={<ProtectedRoute><Suspense fallback={<PageLoader />}><AccidentReport /></Suspense></ProtectedRoute>} />
        <Route path="/profile"   element={<ProtectedRoute><Suspense fallback={<PageLoader />}><Profile /></Suspense></ProtectedRoute>} />
        <Route path="/services"  element={<ProtectedRoute><Suspense fallback={<PageLoader />}><NearbyServicesPage /></Suspense></ProtectedRoute>} />
        <Route path="/ai"        element={<ProtectedRoute><Suspense fallback={<PageLoader />}><AIAssistantPage /></Suspense></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {isProtected && <MobileNav />}
    </ErrorBoundary>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
