import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Check, Eye, EyeOff, Info, Loader2, MailCheck } from 'lucide-react'
import { ApiError, authApi } from '../api/auth.ts'
import { AuthLayout } from '../components/AuthLayout.tsx'
import { useToast } from '../components/ToastContext.tsx'

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+=-]).{8,72}$/
const MOBILE_REGEX = /^\+?\d{10,15}$/

const PASSWORD_CHECKS = [
  { label: '8–72 chars', test: (v: string) => v.length >= 8 && v.length <= 72 },
  { label: 'Uppercase', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'Lowercase', test: (v: string) => /[a-z]/.test(v) },
  { label: 'Number', test: (v: string) => /\d/.test(v) },
  { label: 'Special', test: (v: string) => /[@$!%*?&#^()_+=-]/.test(v) },
]

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { showToast } = useToast()

  const tokenFromUrl = searchParams.get('token') ?? ''

  const [step, setStep] = useState<'request' | 'reset'>(
    tokenFromUrl ? 'reset' : 'request',
  )
  const [mobileNumber, setMobileNumber] = useState('')
  const [email, setEmail] = useState('')
  const [resetToken, setResetToken] = useState(tokenFromUrl)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submittedUserId, setSubmittedUserId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const handleRequestReset = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const next: Record<string, string> = {}

    if (!MOBILE_REGEX.test(mobileNumber.trim())) {
      next.mobileNumber = 'Enter 10–15 digits (optional leading +).'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid registered email address.'
    }

    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      const res = await authApi.forgotPassword({
        mobileNumber: mobileNumber.trim(),
        email: email.trim(),
      })
      setSubmittedUserId(res.userId)
      setResetToken('') // Never auto-fill token from API response
      setErrors({})
      setStep('reset')
      showToast('Check your email for the password reset token.', 'success')
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.body.validationErrors) setErrors(err.body.validationErrors)
        setFormError(err.body.message)
      } else {
        setFormError('Unable to initiate password reset. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const next: Record<string, string> = {}

    if (!resetToken.trim()) {
      next.resetToken = 'Paste the reset token sent to your email.'
    }
    if (!PASSWORD_REGEX.test(newPassword)) {
      next.newPassword = 'Password must meet all requirements below.'
    }
    if (confirmPassword !== newPassword) {
      next.confirmPassword = 'Passwords do not match.'
    }

    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      await authApi.resetPassword({
        resetToken: resetToken.trim(),
        newPassword,
      })
      showToast('Password reset successfully. Please log in.', 'success')
      navigate('/login', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.body.validationErrors) setErrors(err.body.validationErrors)
        setFormError(err.body.message)
      } else {
        setFormError('Unable to reset password. Please try again.')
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
      title={step === 'request' ? 'Forgot Password' : 'Reset Your Password'}
      subtitle={
        step === 'request'
          ? 'Enter your registered mobile number and email to receive a reset token.'
          : 'Paste the token from your email and choose a new password.'
      }
      panelHeading="Account recovery made clear."
      panelDescription="Reset tokens are emailed to your registered address and expire after 15 minutes. Completing a reset revokes all active sessions."
    >
      <div className="mb-5 flex items-center gap-2 text-xs font-bold">
        <span
          className={`rounded-md px-2.5 py-1 ${
            step === 'request'
              ? 'bg-[#17243A] text-white'
              : 'bg-[#ECFDF5] text-[#0E7A4D]'
          }`}
        >
          1. Request Reset
        </span>
        <span className="h-px w-6 bg-[#D5DCE6]" aria-hidden="true" />
        <span
          className={`rounded-md px-2.5 py-1 ${
            step === 'reset'
              ? 'bg-[#17243A] text-white'
              : 'bg-[#F6F7F9] text-[#526074]'
          }`}
        >
          2. Set New Password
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

      {step === 'request' ? (
        <form onSubmit={handleRequestReset} noValidate className="space-y-4">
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
              inputMode="tel"
              maxLength={16}
              placeholder="9876543210"
              value={mobileNumber}
              onChange={(e) => {
                setMobileNumber(e.target.value.replace(/[^\d+]/g, ''))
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
              placeholder="asha@example.com"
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
            {submitting ? 'Sending Reset Email…' : 'Send Reset Token'}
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
        <form onSubmit={handleResetPassword} noValidate className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-[#0E7A4D]/25 bg-[#ECFDF5] px-3.5 py-3 text-xs leading-relaxed text-[#0E7A4D]">
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Check your email</strong>
              {submittedUserId ? ` (User ID: ${submittedUserId})` : ''}. Paste
              the reset token from your email below. It expires in 15 minutes.
            </span>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-[#F36F21]/25 bg-[#FFF4EC] px-3.5 py-2.5 text-xs text-[#202B3C]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21]" aria-hidden="true" />
            <span>
              In local dev, the reset token email is printed in the backend
              console as <code className="font-mono font-semibold">[DEV EMAIL]</code>.
            </span>
          </div>

          <div>
            <label
              htmlFor="rp-token"
              className="mb-1 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
            >
              Reset Token (from email)
            </label>
            <textarea
              id="rp-token"
              rows={2}
              placeholder="Paste the reset token from your email"
              value={resetToken}
              onChange={(e) => {
                setResetToken(e.target.value)
                setErrors((prev) => ({ ...prev, resetToken: '' }))
              }}
              className={`${inputClass('resetToken')} font-mono text-xs`}
            />
            {errors.resetToken && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.resetToken}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
                  placeholder="Create a strong password"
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
                placeholder="Re-enter password"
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
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-xl bg-[#F6F7F9] px-3.5 py-2.5 text-[11px]">
            {PASSWORD_CHECKS.map((rule) => {
              const passed = rule.test(newPassword)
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

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                setErrors({})
                setFormError(null)
                setStep('request')
              }}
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
              {submitting ? 'Resetting…' : 'Reset Password'}
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  )
}
