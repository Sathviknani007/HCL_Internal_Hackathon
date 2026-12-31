import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Check, Eye, EyeOff, Info, Loader2, MailCheck } from 'lucide-react'
import { ApiError, authApi } from '../api/auth.ts'
import { AuthLayout } from '../components/AuthLayout.tsx'
import { useToast } from '../components/ToastContext.tsx'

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
      next.email = 'Enter a valid email address.'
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
      setResetToken('')
      setErrors({})
      setStep('reset')
      showToast('Check your email for the reset token.', 'success')
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.body.validationErrors) setErrors(err.body.validationErrors)
        setFormError(err.body.message)
      } else {
        setFormError('Unable to initiate password reset.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const next: Record<string, string> = {}
    if (!resetToken.trim()) next.resetToken = 'Paste the reset token from email.'
    if (!PASSWORD_REGEX.test(newPassword)) {
      next.newPassword = 'Password must meet all rules below.'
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
        setFormError('Unable to reset password.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title={step === 'request' ? 'Forgot Password' : 'Reset Password'}
      subtitle={
        step === 'request'
          ? 'Verify your registered mobile number and email to receive a reset token.'
          : 'Paste the reset token from your email and choose a new password.'
      }
      panelHeading="Account recovery."
      panelDescription="Reset tokens expire after 15 minutes and revoking old sessions secures your account immediately."
    >
      <div className="mb-5 flex gap-6 border-b border-white/15 text-[11px] font-bold tracking-[0.12em] uppercase">
        <span
          className={`pb-2.5 ${
            step === 'request'
              ? 'border-b-2 border-[#E8631A] text-white'
              : 'text-white/45'
          }`}
        >
          01 Request
        </span>
        <span
          className={`pb-2.5 ${
            step === 'reset'
              ? 'border-b-2 border-[#E8631A] text-white'
              : 'text-white/45'
          }`}
        >
          02 New Password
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

      {step === 'request' ? (
        <form onSubmit={handleRequestReset} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="fp-mobile"
              className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
            >
              Registered Mobile Number
            </label>
            <input
              id="fp-mobile"
              type="tel"
              maxLength={16}
              placeholder="9876543210"
              value={mobileNumber}
              onChange={(e) => {
                setMobileNumber(e.target.value.replace(/[^\d+]/g, ''))
                setErrors((prev) => ({ ...prev, mobileNumber: '' }))
              }}
              className={`bz-input ${errors.mobileNumber ? 'bz-input-error' : ''}`}
            />
            {errors.mobileNumber && (
              <p className="mt-1 text-xs text-[#E8631A]">{errors.mobileNumber}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="fp-email"
              className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
            >
              Registered Email
            </label>
            <input
              id="fp-email"
              type="email"
              placeholder="aarav@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setErrors((prev) => ({ ...prev, email: '' }))
              }}
              className={`bz-input ${errors.email ? 'bz-input-error' : ''}`}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#E8631A]">{errors.email}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#E8631A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C95212] disabled:opacity-65"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Sending…' : 'Send Reset Token'}
          </button>
          <p className="pt-1 text-center text-sm text-white/60">
            Remembered it?{' '}
            <Link
              to="/login"
              className="font-bold text-white underline decoration-[#E8631A] decoration-2 underline-offset-4 hover:text-[#E8631A]"
            >
              Back to login
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} noValidate className="space-y-4">
          <div className="flex items-start gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-3 text-xs text-white/80">
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E8631A]" />
            <span>
              Check your email{submittedUserId ? ` (${submittedUserId})` : ''}{' '}
              for the 15-minute reset token.
            </span>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-white/10 bg-[#0B1422] px-3.5 py-2.5 text-xs text-white/60">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E8631A]" />
            <span>
              In dev without SMTP, check backend logs for{' '}
              <code className="font-mono text-white">[DEV EMAIL]</code>.
            </span>
          </div>
          <div>
            <label
              htmlFor="rp-token"
              className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
            >
              Reset Token
            </label>
            <textarea
              id="rp-token"
              rows={2}
              placeholder="Paste token from email"
              value={resetToken}
              onChange={(e) => {
                setResetToken(e.target.value)
                setErrors((prev) => ({ ...prev, resetToken: '' }))
              }}
              className={`bz-input font-mono text-xs ${errors.resetToken ? 'bz-input-error' : ''}`}
            />
            {errors.resetToken && (
              <p className="mt-1 text-xs text-[#E8631A]">{errors.resetToken}</p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="rp-new-password"
                className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="rp-new-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="NewStrong@123"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value)
                    setErrors((prev) => ({ ...prev, newPassword: '' }))
                  }}
                  className={`bz-input pr-10 ${errors.newPassword ? 'bz-input-error' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-white/55 hover:text-white"
                  aria-label="Toggle password"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.newPassword && (
                <p className="mt-1 text-xs text-[#E8631A]">{errors.newPassword}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="rp-confirm"
                className="mb-1 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
              >
                Confirm Password
              </label>
              <input
                id="rp-confirm"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  setErrors((prev) => ({ ...prev, confirmPassword: '' }))
                }}
                className={`bz-input ${errors.confirmPassword ? 'bz-input-error' : ''}`}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-[#E8631A]">{errors.confirmPassword}</p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 pt-3 text-[11px]">
            {PASSWORD_CHECKS.map((rule) => {
              const passed = rule.test(newPassword)
              return (
                <span
                  key={rule.label}
                  className={`inline-flex items-center gap-1 ${passed ? 'text-white' : 'text-white/40'}`}
                >
                  <Check className={`h-3 w-3 ${passed ? 'text-[#E8631A]' : 'opacity-30'}`} />
                  {rule.label}
                </span>
              )
            })}
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setStep('request')}
              className="rounded-md border border-white/20 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#E8631A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C95212] disabled:opacity-65"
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
