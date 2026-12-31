import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './components/ToastContext.tsx'
import { LandingPage } from './pages/LandingPage.tsx'
import { PlaceholderRoutePage } from './pages/PlaceholderRoutePage.tsx'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/login"
            element={
              <PlaceholderRoutePage
                title="Customer Login"
                subtitle="Sign in with your Bank Zenith User ID (BZXXXXXX) and password once authentication is enabled."
                routePath="/login"
              />
            }
          />
          <Route
            path="/signup"
            element={
              <PlaceholderRoutePage
                title="Open an Account"
                subtitle="Create your Bank Zenith profile to begin your digital credit card application."
                routePath="/signup"
              />
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PlaceholderRoutePage
                title="Reset Your Password"
                subtitle="Verify your identity to securely reset your Bank Zenith account password."
                routePath="/forgot-password"
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
