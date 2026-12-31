import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, Info, Loader2 } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout.tsx'
import { useToast } from '../components/ToastContext.tsx'

export function LoginPage() {
  const { showToast } = useToast()
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ userId?: string; password?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [demoNotice, setDemoNotice] = useState<string | null>(null)

  const validate = () => {
    const next: { userId?: string; password?: string } = {}
    const cleanedId = userId.trim().toUpperCase()
    if (!cleanedId) {
      next.userId = 'Enter your Bank Zenith User ID.'
    } else if (!/^BZ\d{6}$/.test(cleanedId)) {
      next.userId = 'User ID must match the format BZ followed by 6 digits (e.g. BZ482916).'
    }
    if (!password) {
      next.password = 'Enter your password.'
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setDemoNotice(null)
    if (!validate()) return

    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      setDemoNotice(
        'Frontend-only preview: backend authentication (POST /api/auth/login) is not connected yet, so no session was created.',
      )
      showToast('Validation passed (demo mode — API not connected).', 'info')
    }, 650)
  }

  return (
    <AuthLayout
      title="Customer Login"
      subtitle="Sign in with your Bank Zenith User ID and password."
      panelHeading="Welcome back to your credit card portal."
      panelDescription="Track your application status, view your allocated card category, and complete first-time PIN setup once live authentication is enabled."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-user-id"
            className="mb-1.5 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
          >
            User ID
          </label>
          <input
            id="login-user-id"
            type="text"
            autoComplete="username"
            placeholder="BZ482916"
            value={userId}
            onChange={(e) => {
              setUserId(e.target.value.toUpperCase())
              if (errors.userId) setErrors((prev) => ({ ...prev, userId: undefined }))
            }}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#17243A] transition-colors outline-none placeholder:text-slate-400 focus:border-[#F36F21] focus:ring-2 focus:ring-[#F36F21]/15 ${
              errors.userId ? 'border-[#B42318]' : 'border-[#D5DCE6]'
            }`}
            aria-invalid={Boolean(errors.userId)}
          />
          {errors.userId && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.userId}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-[#F36F21] hover:text-[#D95E16]"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              className={`w-full rounded-lg border px-3.5 py-2.5 pr-11 text-sm text-[#17243A] transition-colors outline-none placeholder:text-slate-400 focus:border-[#F36F21] focus:ring-2 focus:ring-[#F36F21]/15 ${
                errors.password ? 'border-[#B42318]' : 'border-[#D5DCE6]'
              }`}
              aria-invalid={Boolean(errors.password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[#526074] hover:text-[#17243A]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.password}
            </p>
          )}
        </div>

        {demoNotice && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#F36F21]/30 bg-[#FFF4EC] px-3.5 py-3 text-xs leading-relaxed text-[#202B3C]">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21]"
              aria-hidden="true"
            />
            <span>{demoNotice}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F36F21] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D95E16] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          {submitting ? 'Checking…' : 'Login'}
        </button>

        <p className="pt-2 text-center text-sm text-[#526074]">
          New to Bank Zenith?{' '}
          <Link
            to="/signup"
            className="font-bold text-[#17243A] underline decoration-[#F36F21] decoration-2 underline-offset-4 hover:text-[#F36F21]"
          >
            Open an Account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
