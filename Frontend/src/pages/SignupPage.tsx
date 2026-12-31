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

const NAME_REGEX = /^[A-Za-z\s'-]+$/
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/
const MOBILE_REGEX = /^[+]?[0-9]{10,15}$/

const PASSWORD_CHECKS = [
  { label: '8–72 chars', test: (v: string) => v.length >= 8 && v.length <= 72 },
  { label: 'Uppercase', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'Lowercase', test: (v: string) => /[a-z]/.test(v) },
  { label: 'Number', test: (v: string) => /\d/.test(v) },
  { label: 'Special char', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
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

  const updateField = <K extends keyof SignupForm>(
    key: K,
    value: SignupForm[K],
  ) => {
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
      next.firstName =
        "Use 2–100 characters (letters, spaces, -, or ' only)."
    }
    if (last.length < 1 || last.length > 100 || !NAME_REGEX.test(last)) {
      next.lastName = "Use 1–100 characters (letters, spaces, -, or ' only)."
    }
    if (
      !email ||
      email.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      next.email = 'Enter a valid email address (max 100 chars).'
    }
    if (!/^\d{11}$/.test(acct)) {
      next.accountNumber = 'Account number must be exactly 11 digits.'
    }
    if (!MOBILE_REGEX.test(mobile)) {
      next.mobileNumber = 'Enter 10–15 digits (optional leading +).'
    }
    if (addr.length < 5 || addr.length > 255) {
      next.address = 'Address must be 5–255 characters.'
    }
    if (!PASSWORD_REGEX.test(form.password)) {
      next.password = 'Password must meet all rules listed below.'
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
        if (err.body.validationErrors) {
          setErrors(err.body.validationErrors)
        }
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
        if (err.body.validationErrors) {
          setErrors(err.body.validationErrors)
        }
        setFormError(err.body.message)
      } else {
        setFormError('Email OTP verification failed. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = (field: string) =>
    `w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#17243A] transition-colors outline-none placeholder:text-slate-400 focus:border-[#F36F21] focus:ring-2 focus:ring-[#F36F21]/15 ${
      errors[field] ? 'border-[#B42318]' : 'border-[#D5DCE6]'
    }`

  return (
    <AuthLayout
      title={step === 'form' ? 'Open an Account' : 'Verify Your Email'}
      subtitle={
        step === 'form'
          ? 'Register to receive your unique BZ User ID and verify your email via OTP.'
          : 'Enter the 6-digit verification code sent to your email address.'
      }
      panelHeading="Start your digital credit card journey."
      panelDescription="Your account receives a server-generated BZXXXXXX User ID and is activated once your email verification OTP is confirmed."
    >
      {/* 2-step indicator */}
      <div className="mb-5 flex items-center gap-2 text-xs font-bold">
        <span
          className={`rounded-md px-2.5 py-1 ${
            step === 'form'
              ? 'bg-[#17243A] text-white'
              : 'bg-[#ECFDF5] text-[#0E7A4D]'
          }`}
        >
          1. Account Details
        </span>
        <span className="h-px w-6 bg-[#D5DCE6]" aria-hidden="true" />
        <span
          className={`rounded-md px-2.5 py-1 ${
            step === 'verify'
              ? 'bg-[#17243A] text-white'
              : 'bg-[#F6F7F9] text-[#526074]'
          }`}
        >
          2. Email OTP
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

      {step === 'form' ? (
        <form onSubmit={handleRegister} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="signup-first-name"
                className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
              >
                First Name
              </label>
              <input
                id="signup-first-name"
                type="text"
                placeholder="Aarav"
                value={form.firstName}
                onChange={(e) => updateField('firstName', e.target.value)}
                className={inputClass('firstName')}
                aria-invalid={Boolean(errors.firstName)}
              />
              {errors.firstName && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.firstName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-last-name"
                className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
              >
                Last Name
              </label>
              <input
                id="signup-last-name"
                type="text"
                placeholder="Sharma"
                value={form.lastName}
                onChange={(e) => updateField('lastName', e.target.value)}
                className={inputClass('lastName')}
                aria-invalid={Boolean(errors.lastName)}
              />
              {errors.lastName && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.lastName}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="signup-email"
                className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
              >
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="aarav@example.com"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                className={inputClass('email')}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-mobile"
                className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
              >
                Mobile Number
              </label>
              <input
                id="signup-mobile"
                type="tel"
                inputMode="tel"
                maxLength={16}
                placeholder="9876543210"
                value={form.mobileNumber}
                onChange={(e) =>
                  updateField(
                    'mobileNumber',
                    e.target.value.replace(/[^\d+]/g, ''),
                  )
                }
                className={inputClass('mobileNumber')}
                aria-invalid={Boolean(errors.mobileNumber)}
              />
              {errors.mobileNumber && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.mobileNumber}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-account"
              className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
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
              className={inputClass('accountNumber')}
              aria-invalid={Boolean(errors.accountNumber)}
            />
            {errors.accountNumber && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.accountNumber}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-address"
              className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
            >
              Residential Address
            </label>
            <textarea
              id="signup-address"
              rows={2}
              placeholder="123 MG Road, Bengaluru"
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
              className={inputClass('address')}
              aria-invalid={Boolean(errors.address)}
            />
            {errors.address && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.address}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="signup-password"
                className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  className={`${inputClass('password')} pr-10`}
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
                <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-confirm-password"
                className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
              >
                Confirm Password
              </label>
              <input
                id="signup-confirm-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                className={inputClass('confirmPassword')}
                aria-invalid={Boolean(errors.confirmPassword)}
              />
              {errors.confirmPassword && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-xl bg-[#F6F7F9] px-3.5 py-2.5 text-[11px]">
            {PASSWORD_CHECKS.map((rule) => {
              const passed = rule.test(form.password)
              return (
                <span
                  key={rule.label}
                  className={`inline-flex items-center gap-1 font-semibold ${
                    passed ? 'text-[#0E7A4D]' : 'text-[#526074]'
                  }`}
                >
                  <Check
                    className={`h-3 w-3 ${passed ? 'opacity-100' : 'opacity-30'}`}
                    aria-hidden="true"
                  />
                  {rule.label}
                </span>
              )
            })}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F36F21] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D95E16] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            {submitting ? 'Creating Account…' : 'Create Account & Send Email OTP'}
          </button>

          <button
            type="button"
            onClick={() => {
              enterDemoMode()
              showToast('Entered UI Demo Mode (no backend required).', 'info')
              navigate('/dashboard')
            }}
            className="w-full rounded-lg border border-[#17243A]/20 bg-[#F6F7F9] px-5 py-2.5 text-xs font-bold text-[#17243A] transition-colors hover:border-[#17243A] hover:bg-white"
          >
            Skip Backend & Preview Full Portal (UI Demo Mode)
          </button>

          <p className="pt-1 text-center text-sm text-[#526074]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-[#17243A] underline decoration-[#F36F21] decoration-2 underline-offset-4 hover:text-[#F36F21]"
            >
              Login
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={handleVerify} noValidate className="space-y-5">
          {registration && (
            <div className="rounded-xl border border-[#17243A]/15 bg-[#17243A] p-4 text-white">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10.5px] font-bold tracking-[0.08em] text-[#FFB380] uppercase">
                    Your New Login User ID (Save This)
                  </p>
                  <p className="tabular-nums mt-0.5 text-2xl font-extrabold tracking-[0.08em]">
                    {registration.userId}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold">
                  <Clock className="h-3.5 w-3.5 text-[#F36F21]" aria-hidden="true" />
                  <span className="tabular-nums">
                    {countdown.isExpired ? 'Expired' : countdown.formatted}
                  </span>
                </div>
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-300">
                <MailCheck className="h-3.5 w-3.5 text-[#4ADE80]" />
                Email OTP sent to{' '}
                <strong className="text-white">{registration.email}</strong>
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="verify-email-otp"
              className="mb-1.5 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
            >
              6-Digit Email OTP
            </label>
            <input
              id="verify-email-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="333444"
              value={emailOtp}
              onChange={(e) => {
                setEmailOtp(e.target.value.replace(/\D/g, ''))
                if (errors.emailOtp) setErrors({})
              }}
              className={`${inputClass('emailOtp')} tabular-nums text-center text-lg font-extrabold tracking-[0.35em]`}
            />
            {errors.emailOtp && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-[#B42318]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.emailOtp}
              </p>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-[#F36F21]/25 bg-[#FFF4EC] px-3.5 py-2.5 text-xs text-[#202B3C]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21]" aria-hidden="true" />
            <span>
              In local dev without SMTP, check backend logs for{' '}
              <code className="font-mono font-semibold">[DEV EMAIL]</code>.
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
            {submitting ? 'Verifying…' : 'Verify Email & Activate Account'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
