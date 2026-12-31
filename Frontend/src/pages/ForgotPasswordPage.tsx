import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, Info, Loader2 } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout.tsx'
import { useToast } from '../components/ToastContext.tsx'

type Step = 'verify' | 'reset'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [step, setStep] = useState<Step>('verify')
  const [userId, setUserId] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleVerify = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}

    if (!/^BZ\d{6}$/.test(userId.trim().toUpperCase())) {
      next.userId = 'Enter a valid User ID (e.g. BZ482916).'
    }
    if (!/^[6-9][0-9]{9}$/.test(mobileNumber.trim())) {
      next.mobileNumber = 'Enter a valid 10-digit mobile number starting with 6–9.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.'
    }

    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      setStep('reset')
      showToast('Identity fields validated (demo preview).', 'info')
    }, 600)
  }

  const handleReset = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}

    if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/.test(
        newPassword,
      )
    ) {
      next.newPassword =
        'Use 8–64 chars with uppercase, lowercase, number, and special character.'
    }
    if (confirmPassword !== newPassword) {
      next.confirmPassword = 'Passwords do not match.'
    }

    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      showToast('Password reset preview complete. Returning to Login.', 'success')
      navigate('/login')
    }, 650)
  }

  const inputClass = (field: string) =>
    `w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#17243A] transition-colors outline-none placeholder:text-slate-400 focus:border-[#F36F21] focus:ring-2 focus:ring-[#F36F21]/15 ${
      errors[field] ? 'border-[#B42318]' : 'border-[#D5DCE6]'
    }`

  return (
    <AuthLayout
      title={step === 'verify' ? 'Forgot Password' : 'Set a New Password'}
      subtitle={
        step === 'verify'
          ? 'Verify your registered Bank Zenith details to continue.'
          : 'Choose a new strong password for your account.'
      }
      panelHeading="Account recovery made clear."
      panelDescription="In production integration, identity verification uses a short-lived, single-use reset token or OTP issued by the Spring Boot backend."
    >
      {/* Compact 2-step indicator */}
      <div className="mb-5 flex items-center gap-2 text-xs font-bold">
        <span
          className={`rounded-md px-2.5 py-1 ${
            step === 'verify'
              ? 'bg-[#17243A] text-white'
              : 'bg-[#ECFDF5] text-[#0E7A4D]'
          }`}
        >
          1. Verify Identity
        </span>
        <span className="h-px w-6 bg-[#D5DCE6]" aria-hidden="true" />
        <span
          className={`rounded-md px-2.5 py-1 ${
            step === 'reset'
              ? 'bg-[#17243A] text-white'
              : 'bg-[#F6F7F9] text-[#526074]'
          }`}
        >
          2. Reset Password
        </span>
      </div>

      {step === 'verify' ? (
        <form onSubmit={handleVerify} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="fp-user-id"
              className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
            >
              User ID
            </label>
            <input
              id="fp-user-id"
              type="text"
              placeholder="BZ482916"
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value.toUpperCase())
                setErrors((prev) => ({ ...prev, userId: '' }))
              }}
              className={inputClass('userId')}
            />
            {errors.userId && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.userId}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="fp-mobile"
              className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
            >
              Registered Mobile Number
            </label>
            <input
              id="fp-mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="9876543210"
              value={mobileNumber}
              onChange={(e) => {
                setMobileNumber(e.target.value.replace(/\D/g, ''))
                setErrors((prev) => ({ ...prev, mobileNumber: '' }))
              }}
              className={inputClass('mobileNumber')}
            />
            {errors.mobileNumber && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.mobileNumber}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="fp-email"
              className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
            >
              Registered Email
            </label>
            <input
              id="fp-email"
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setErrors((prev) => ({ ...prev, email: '' }))
              }}
              className={inputClass('email')}
            />
            {errors.email && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.email}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F36F21] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D95E16] disabled:opacity-70"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Verifying…' : 'Verify Identity'}
          </button>

          <p className="pt-1 text-center text-sm text-[#526074]">
            Remembered your password?{' '}
            <Link
              to="/login"
              className="font-bold text-[#17243A] underline decoration-[#F36F21] decoration-2 underline-offset-4 hover:text-[#F36F21]"
            >
              Back to Login
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={handleReset} noValidate className="space-y-4">
          <div className="flex items-start gap-2 rounded-xl border border-[#F36F21]/30 bg-[#FFF4EC] px-3.5 py-2.5 text-xs text-[#202B3C]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21]" />
            <span>
              Frontend demo preview: live password resets require a verified,
              single-use token from{' '}
              <code className="font-mono font-semibold">
                POST /api/auth/forgot-password/verify
              </code>
              .
            </span>
          </div>

          <div>
            <label
              htmlFor="rp-new-password"
              className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="rp-new-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter a strong password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value)
                  setErrors((prev) => ({ ...prev, newPassword: '' }))
                }}
                className={`${inputClass('newPassword')} pr-10`}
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
            {errors.newPassword && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.newPassword}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="rp-confirm-password"
              className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
            >
              Confirm New Password
            </label>
            <input
              id="rp-confirm-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                setErrors((prev) => ({ ...prev, confirmPassword: '' }))
              }}
              className={inputClass('confirmPassword')}
            />
            {errors.confirmPassword && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setStep('verify')}
              className="rounded-lg border border-[#E3E8EF] px-4 py-3 text-sm font-semibold text-[#17243A] hover:bg-[#F6F7F9]"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F36F21] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D95E16] disabled:opacity-70"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Updating…' : 'Reset Password'}
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  )
}
