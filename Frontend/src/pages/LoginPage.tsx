import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Clock,
  Eye,
  EyeOff,
  Info,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import { ApiError, authApi, type LoginChallengeResponse } from '../api/auth.ts'
import { AuthLayout } from '../components/AuthLayout.tsx'
import { useToast } from '../components/ToastContext.tsx'
import { useAuth } from '../context/AuthContext.tsx'
import { useCountdown } from '../hooks/useCountdown.ts'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setSession } = useAuth()
  const { showToast } = useToast()
  const countdown = useCountdown()

  const redirectTo =
    (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [step, setStep] = useState<'credentials' | 'otp'>('credentials')
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  /* loginChallengeToken strictly held in React memory */
  const [challenge, setChallenge] = useState<LoginChallengeResponse | null>(null)
  const [otp, setOtp] = useState('')

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleCredentialsSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const next: Record<string, string> = {}
    const cleanedId = userId.trim().toUpperCase()
    if (!cleanedId) {
      next.userId = 'Enter your Bank Zenith User ID.'
    } else if (!/^BZ\d{6}$/.test(cleanedId)) {
      next.userId = 'User ID must match BZ followed by 6 digits (e.g. BZ482913).'
    }
    if (!password) {
      next.password = 'Enter your password.'
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      const res = await authApi.login({ userId: cleanedId, password })
      setChallenge(res)
      setOtp('')
      setErrors({})
      countdown.start(res.expiresInMs || 300_000)
      setStep('otp')
      showToast(`OTP sent to ${res.mobileNumber}.`, 'info')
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

  const handleOtpSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!challenge) return
    setFormError(null)

    if (!/^\d{6}$/.test(otp.trim())) {
      setErrors({ otp: 'Enter the 6-digit OTP.' })
      return
    }
    setErrors({})

    setSubmitting(true)
    try {
      const session = await authApi.verifyLoginOtp({
        loginChallengeToken: challenge.loginChallengeToken,
        otp: otp.trim(),
      })
      setSession(session)
      setChallenge(null)
      showToast(`Welcome back, ${session.user.firstName}!`, 'success')
      navigate(redirectTo, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setChallenge(null)
          setOtp('')
          countdown.reset()
          setStep('credentials')
          setFormError('Your login challenge expired. Please sign in again.')
        } else {
          if (err.body.validationErrors) setErrors(err.body.validationErrors)
          setFormError(err.body.message)
        }
      } else {
        setFormError('OTP verification failed. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const resetToCredentials = () => {
    setChallenge(null)
    setOtp('')
    setErrors({})
    setFormError(null)
    countdown.reset()
    setStep('credentials')
  }

  return (
    <AuthLayout
      title={step === 'credentials' ? 'Customer Login' : 'Enter Login OTP'}
      subtitle={
        step === 'credentials'
          ? 'Sign in with your BZ User ID and password.'
          : 'Complete the second step of authentication to access your dashboard.'
      }
      panelHeading="Welcome back to your credit card portal."
      panelDescription="Two-step login protects your account using your unique BZ User ID, password, and a time-limited mobile OTP."
    >
      {/* 2-step indicator */}
      <div className="mb-5 flex items-center gap-2 text-xs font-bold">
        <span
          className={`rounded-md px-2.5 py-1 ${
            step === 'credentials'
              ? 'bg-[#17243A] text-white'
              : 'bg-[#ECFDF5] text-[#0E7A4D]'
          }`}
        >
          1. Credentials
        </span>
        <span className="h-px w-6 bg-[#D5DCE6]" aria-hidden="true" />
        <span
          className={`rounded-md px-2.5 py-1 ${
            step === 'otp'
              ? 'bg-[#17243A] text-white'
              : 'bg-[#F6F7F9] text-[#526074]'
          }`}
        >
          2. Verify OTP
        </span>
      </div>

      {formError && (
        <div
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#B42318]/25 bg-[#FEF3F2] px-3.5 py-3 text-xs font-medium text-[#B42318]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {step === 'credentials' ? (
        <form onSubmit={handleCredentialsSubmit} noValidate className="space-y-4">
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
              placeholder="BZ482913"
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
            {submitting ? 'Verifying Credentials…' : 'Continue to OTP'}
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
      ) : (
        <form onSubmit={handleOtpSubmit} noValidate className="space-y-4">
          {challenge && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#17243A]/15 bg-[#F6F7F9] px-4 py-3 text-xs">
              <div>
                <p className="font-bold text-[#17243A]">
                  OTP sent to {challenge.mobileNumber}
                </p>
                <p className="text-[#526074]">User ID: {challenge.userId}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 font-bold text-[#17243A] shadow-2xs">
                <Clock className="h-3.5 w-3.5 text-[#F36F21]" aria-hidden="true" />
                <span className="tabular-nums">
                  {countdown.isExpired ? 'Expired' : countdown.formatted}
                </span>
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="login-otp"
              className="mb-1.5 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
            >
              6-Digit Mobile OTP
            </label>
            <input
              id="login-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, ''))
                if (errors.otp) setErrors({})
              }}
              className={`tabular-nums w-full rounded-lg border px-3.5 py-3 text-center text-lg font-extrabold tracking-[0.35em] text-[#17243A] outline-none placeholder:tracking-[0.25em] placeholder:text-slate-300 focus:border-[#F36F21] focus:ring-2 focus:ring-[#F36F21]/15 ${
                errors.otp ? 'border-[#B42318]' : 'border-[#D5DCE6]'
              }`}
            />
            {errors.otp && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {errors.otp}
              </p>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-[#F36F21]/25 bg-[#FFF4EC] px-3.5 py-2.5 text-xs text-[#202B3C]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21]" aria-hidden="true" />
            <span>
              In local dev, the OTP is printed in the backend console as{' '}
              <code className="font-mono font-semibold">[DEV SMS OTP]</code>.
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || countdown.isExpired}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F36F21] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D95E16] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            )}
            {submitting ? 'Verifying OTP…' : 'Verify & Login'}
          </button>

          <button
            type="button"
            onClick={resetToCredentials}
            className="w-full rounded-lg border border-[#E3E8EF] px-4 py-2.5 text-xs font-semibold text-[#17243A] transition-colors hover:bg-[#F6F7F9]"
          >
            Back to login (request new OTP)
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
