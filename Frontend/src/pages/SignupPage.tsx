import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Check,
  Clock,
  Eye,
  EyeOff,
  Info,
  Loader2,
  MailCheck,
  ShieldCheck,
} from 'lucide-react'
import { ApiError, authApi, type RegisterResponse } from '../api/auth.ts'
import { AuthLayout } from '../components/AuthLayout.tsx'
import { useToast } from '../components/ToastContext.tsx'
import { useAuth } from '../context/AuthContext.tsx'
import { useCountdown } from '../hooks/useCountdown.ts'

interface SignupForm {
  firstName: string
  lastName: string
  email: string
  accountNumber: string
  mobileNumber: string
  address: string
  password: string
  confirmPassword: string
}

type FieldErrors = Record<string, string>

/* Matches RegisterRequest.java exactly */
const NAME_REGEX = /^[A-Za-z\s'-]+$/
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+=-]).{8,72}$/
const MOBILE_REGEX = /^[+]?[0-9]{10,15}$/

const PASSWORD_CHECKS = [
  { label: '8–72 chars', test: (v: string) => v.length >= 8 && v.length <= 72 },
  { label: 'Uppercase', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'Lowercase', test: (v: string) => /[a-z]/.test(v) },
  { label: 'Number', test: (v: string) => /\d/.test(v) },
  { label: 'Special (@$!%*?&#^()_+=-)', test: (v: string) => /[@$!%*?&#^()_+=-]/.test(v) },
]

export function SignupPage() {
  const navigate = useNavigate()
  const { setSession, enterDemoMode } = useAuth()
  const { showToast } = useToast()
  const countdown = useCountdown()

  const [step, setStep] = useState<'form' | 'verify'>('form')
  const [form, setForm] = useState<SignupForm>({
    firstName: '',
    lastName: '',
    email: '',
    accountNumber: '',
    mobileNumber: '',
    address: '',
    password: '',
    confirmPassword: '',
  })
  const [registration, setRegistration] = useState<RegisterResponse | null>(null)
  const [emailOtp, setEmailOtp] = useState('')

  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const updateField = <K extends keyof SignupForm>(key: K, value: SignupForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
    if (formError) setFormError(null)
  }

  const validateSignup = () => {
    const next: FieldErrors = {}
    const first = form.firstName.trim()
    const last = form.lastName.trim()
    const email = form.email.trim()
    const acct = form.accountNumber.trim()
    const mobile = form.mobileNumber.trim()
    const addr = form.address.trim()

    if (first.length < 2 || first.length > 100 || !NAME_REGEX.test(first)) {
      next.firstName = "Use 2–100 chars (letters, spaces, -, or ')."
    }
    if (last.length < 1 || last.length > 100 || !NAME_REGEX.test(last)) {
      next.lastName = "Use 1–100 chars (letters, spaces, -, or ')."
    }
    if (!email || email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Enter a valid email (max 100 chars).'
    }
    if (!/^\d{11}$/.test(acct)) {
      next.accountNumber = 'Must be exactly 11 digits.'
    }
    if (!MOBILE_REGEX.test(mobile)) {
      next.mobileNumber = 'Enter 10–15 digits (optional leading +).'
    }
    if (addr.length < 5 || addr.length > 255) {
      next.address = 'Address must be 5–255 characters.'
    }
    if (!PASSWORD_REGEX.test(form.password)) {
      next.password = 'Password must meet all rules below.'
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    if (!validateSignup()) return

    setSubmitting(true)
    try {
      const result = await authApi.register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        accountNumber: form.accountNumber.trim(),
        mobileNumber: form.mobileNumber.trim(),
        address: form.address.trim(),
        email: form.email.trim(),
        password: form.password,
      })
      setRegistration(result)
      setEmailOtp('')
      setErrors({})
      countdown.start(result.otpExpiresInMs || 600_000)
      setStep('verify')
      showToast(`Verification email sent! User ID: ${result.userId}.`, 'success')
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.body.validationErrors) setErrors(err.body.validationErrors)
        setFormError(err.body.message)
      } else {
        setFormError('Unable to create account. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault()
    if (!registration) return
    setFormError(null)

    if (!/^\d{6}$/.test(emailOtp.trim())) {
      setErrors({ emailOtp: 'Enter the 6-digit email OTP.' })
      return
    }
    setErrors({})

    setSubmitting(true)
    try {
      const session = await authApi.verifyRegistration({
        userId: registration.userId,
        emailOtp: emailOtp.trim(),
      })
      setSession(session)
      showToast('Account verified! Welcome to Bank Zenith.', 'success')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.body.validationErrors) setErrors(err.body.validationErrors)
        setFormError(err.body.message)
      } else {
        setFormError('Email OTP verification failed.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title={step === 'form' ? 'Open an Account' : 'Verify Your Email'}
      subtitle={
        step === 'form'
          ? 'Register to receive your unique BZ User ID and verify your email via OTP.'
          : 'Enter the 6-digit verification code sent to your email address.'
      }
      panelHeading="Start your journey."
      panelDescription="Your account receives a server-generated BZXXXXXX User ID and activates once your email OTP is verified."
    >
      <div className="mb-5 flex gap-6 border-b border-white/15 text-[11px] font-bold tracking-[0.12em] uppercase">
        <span
          className={`pb-2.5 ${
            step === 'form'
              ? 'border-b-2 border-[#E8631A] text-white'
              : 'text-white/45'
          }`}
        >
          01 Details
        </span>
        <span
          className={`pb-2.5 ${
            step === 'verify'
              ? 'border-b-2 border-[#E8631A] text-white'
              : 'text-white/45'
          }`}
        >
          02 Email OTP
        </span>
      </div>

      {formError && (
        <div
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#E8631A]/45 bg-[#E8631A]/12 px-3.5 py-3 text-xs font-medium text-white"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E8631A]" />
          <span>{formError}</span>
        </div>
      )}

      {step === 'form' ? (
        <form onSubmit={handleRegister} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="signup-first-name"
                className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
              >
                First Name
              </label>
              <input
                id="signup-first-name"
                type="text"
                placeholder="Aarav"
                value={form.firstName}
                onChange={(e) => updateField('firstName', e.target.value)}
                className={`bz-input ${errors.firstName ? 'bz-input-error' : ''}`}
              />
              {errors.firstName && (
                <p className="mt-1 text-xs text-[#E8631A]">{errors.firstName}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="signup-last-name"
                className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
              >
                Last Name
              </label>
              <input
                id="signup-last-name"
                type="text"
                placeholder="Sharma"
                value={form.lastName}
                onChange={(e) => updateField('lastName', e.target.value)}
                className={`bz-input ${errors.lastName ? 'bz-input-error' : ''}`}
              />
              {errors.lastName && (
                <p className="mt-1 text-xs text-[#E8631A]">{errors.lastName}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="signup-email"
                className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
              >
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                placeholder="aarav@example.com"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                className={`bz-input ${errors.email ? 'bz-input-error' : ''}`}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[#E8631A]">{errors.email}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="signup-mobile"
                className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
              >
                Mobile Number
              </label>
              <input
                id="signup-mobile"
                type="tel"
                maxLength={16}
                placeholder="9876543210"
                value={form.mobileNumber}
                onChange={(e) =>
                  updateField('mobileNumber', e.target.value.replace(/[^\d+]/g, ''))
                }
                className={`bz-input ${errors.mobileNumber ? 'bz-input-error' : ''}`}
              />
              {errors.mobileNumber && (
                <p className="mt-1 text-xs text-[#E8631A]">{errors.mobileNumber}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-account"
              className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
            >
              Account Number (11 digits)
            </label>
            <input
              id="signup-account"
              type="text"
              inputMode="numeric"
              maxLength={11}
              placeholder="12345678901"
              value={form.accountNumber}
              onChange={(e) =>
                updateField('accountNumber', e.target.value.replace(/\D/g, ''))
              }
              className={`bz-input tabular-nums ${errors.accountNumber ? 'bz-input-error' : ''}`}
            />
            {errors.accountNumber && (
              <p className="mt-1 text-xs text-[#E8631A]">{errors.accountNumber}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-address"
              className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
            >
              Residential Address
            </label>
            <textarea
              id="signup-address"
              rows={2}
              placeholder="123 MG Road, Bengaluru"
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
              className={`bz-input ${errors.address ? 'bz-input-error' : ''}`}
            />
            {errors.address && (
              <p className="mt-1 text-xs text-[#E8631A]">{errors.address}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="signup-password"
                className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="StrongPass@123"
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  className={`bz-input pr-10 ${errors.password ? 'bz-input-error' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-white/55 hover:text-white"
                  aria-label="Toggle password"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[#E8631A]">{errors.password}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="signup-confirm"
                className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
              >
                Confirm Password
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                className={`bz-input ${errors.confirmPassword ? 'bz-input-error' : ''}`}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-[#E8631A]">{errors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-white/10 pt-3 text-[11px]">
            {PASSWORD_CHECKS.map((rule) => {
              const passed = rule.test(form.password)
              return (
                <span
                  key={rule.label}
                  className={`inline-flex items-center gap-1 font-medium ${
                    passed ? 'text-white' : 'text-white/40'
                  }`}
                >
                  <Check
                    className={`h-3 w-3 ${passed ? 'text-[#E8631A]' : 'opacity-30'}`}
                  />
                  {rule.label}
                </span>
              )
            })}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#E8631A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C95212] disabled:opacity-65"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Creating Account…' : 'Create Account & Send Email OTP'}
          </button>

          <button
            type="button"
            onClick={() => {
              enterDemoMode()
              showToast('Entered UI Demo Mode.', 'info')
              navigate('/dashboard')
            }}
            className="w-full rounded-md border border-white/20 px-5 py-2.5 text-xs font-semibold text-white/85 transition-colors hover:border-[#E8631A] hover:text-white"
          >
            Preview Full Portal Without Backend (Demo Mode)
          </button>

          <p className="pt-1 text-center text-sm text-white/60">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-white underline decoration-[#E8631A] decoration-2 underline-offset-4 hover:text-[#E8631A]"
            >
              Log in
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={handleVerify} noValidate className="space-y-5">
          {registration && (
            <div className="rounded-xl border border-white/15 bg-[#0B1422] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.14em] text-[#E8631A] uppercase">
                    Your Login User ID
                  </p>
                  <p className="tabular-nums mt-0.5 text-2xl font-extrabold tracking-[0.08em] text-white">
                    {registration.userId}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white/80">
                  <Clock className="h-3.5 w-3.5 text-[#E8631A]" />
                  <span className="tabular-nums">
                    {countdown.isExpired ? 'Expired' : countdown.formatted}
                  </span>
                </div>
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-white/60">
                <MailCheck className="h-3.5 w-3.5 text-[#E8631A]" />
                Sent to <strong className="text-white">{registration.email}</strong>
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="verify-email-otp"
              className="mb-1.5 block text-[11px] font-bold tracking-[0.08em] text-white/75 uppercase"
            >
              6-Digit Email OTP
            </label>
            <input
              id="verify-email-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="333444"
              value={emailOtp}
              onChange={(e) => {
                setEmailOtp(e.target.value.replace(/\D/g, ''))
                if (errors.emailOtp) setErrors({})
              }}
              className={`bz-input tabular-nums text-center text-lg font-extrabold tracking-[0.35em] ${
                errors.emailOtp ? 'bz-input-error' : ''
              }`}
            />
            {errors.emailOtp && (
              <p className="mt-1.5 text-xs text-[#E8631A]">{errors.emailOtp}</p>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white/70">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E8631A]" />
            <span>
              In dev without SMTP, check backend logs for{' '}
              <code className="font-mono text-white">[DEV EMAIL]</code>.
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || countdown.isExpired}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#E8631A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C95212] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            {submitting ? 'Verifying…' : 'Verify & Activate Account'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
