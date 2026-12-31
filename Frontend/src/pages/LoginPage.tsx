import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react'
import { ApiError, authApi } from '../api/auth.ts'
import { AuthLayout } from '../components/AuthLayout.tsx'
import { useToast } from '../components/ToastContext.tsx'
import { useAuth } from '../context/AuthContext.tsx'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setSession, enterDemoMode } = useAuth()
  const { showToast } = useToast()

  const redirectTo =
    (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  /* Single-step login matching Auth-Branch API_DOCUMENTATION.md */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const next: Record<string, string> = {}
    const cleanedId = userId.trim().toUpperCase()
    if (!cleanedId) {
      next.userId = 'Enter your Bank Zenith User ID.'
    } else if (!/^BZ\d{6}$/.test(cleanedId)) {
      next.userId = 'User ID must match BZ followed by 6 digits (e.g. BZ482910).'
    }
    if (!password) {
      next.password = 'Enter your password.'
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      const session = await authApi.login({ userId: cleanedId, password })
      setSession(session)
      showToast(`Welcome back, ${session.user.firstName}!`, 'success')
      navigate(redirectTo, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.body.validationErrors) {
          setErrors(err.body.validationErrors)
        }
        setFormError(
          err.status === 401
            ? 'Invalid user ID or password'
            : err.body.message,
        )
      } else {
        setFormError('Unable to sign in. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleEnterDemo = () => {
    enterDemoMode()
    showToast('Entered UI Demo Mode — explore all 4 flows!', 'info')
    navigate(redirectTo, { replace: true })
  }

  return (
    <AuthLayout
      title="Customer Login"
      subtitle="Sign in with your Bank Zenith User ID (BZXXXXXX) and password."
      panelHeading="Welcome back to your credit card portal."
      panelDescription="Apply for a credit card, view your credit rating & decision, activate your card with first-time PIN setup, and inspect the audit trail."
    >
      {formError && (
        <div
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#B42318]/25 bg-[#FEF3F2] px-3.5 py-3 text-xs font-medium text-[#B42318]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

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
            placeholder="BZ482910"
            value={userId}
            onChange={(e) => {
              setUserId(e.target.value.toUpperCase())
              if (errors.userId) setErrors((prev) => ({ ...prev, userId: '' }))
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
                  setErrors((prev) => ({ ...prev, password: '' }))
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

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F36F21] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D95E16] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          {submitting ? 'Signing In…' : 'Login'}
        </button>

        {/* Quick UI Demo Mode launcher */}
        <div className="relative flex items-center py-1">
          <div className="flex-1 border-t border-[#E3E8EF]" />
          <span className="mx-3 text-[11px] font-semibold text-[#526074] uppercase">
            or preview without backend
          </span>
          <div className="flex-1 border-t border-[#E3E8EF]" />
        </div>

        <button
          type="button"
          onClick={handleEnterDemo}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#17243A] bg-white px-5 py-2.5 text-sm font-bold text-[#17243A] transition-colors hover:bg-[#17243A] hover:text-white"
        >
          <Sparkles className="h-4 w-4 text-[#F36F21]" aria-hidden="true" />
          Explore UI Demo Mode
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
