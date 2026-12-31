import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
} from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout.tsx'
import { useToast } from '../components/ToastContext.tsx'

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

type FormErrors = Partial<Record<keyof SignupForm, string>>

const PASSWORD_CHECKS = [
  { label: '8–64 characters', test: (v: string) => v.length >= 8 && v.length <= 64 },
  { label: 'Uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'Lowercase letter', test: (v: string) => /[a-z]/.test(v) },
  { label: 'Number', test: (v: string) => /\d/.test(v) },
  { label: 'Special character', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
]

export function SignupPage() {
  const { showToast } = useToast()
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
  const [errors, setErrors] = useState<FormErrors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [demoUserId, setDemoUserId] = useState<string | null>(null)

  const updateField = <K extends keyof SignupForm>(key: K, value: SignupForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const validate = () => {
    const next: FormErrors = {}
    const first = form.firstName.trim()
    const last = form.lastName.trim()
    const email = form.email.trim()
    const acct = form.accountNumber.trim()
    const mobile = form.mobileNumber.trim()
    const addr = form.address.trim()

    if (first.length < 2 || first.length > 50) {
      next.firstName = 'First name must be 2–50 characters.'
    }
    if (last.length < 1 || last.length > 50) {
      next.lastName = 'Last name must be 1–50 characters.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Enter a valid email address.'
    }
    if (!/^[0-9]{8}$/.test(acct)) {
      next.accountNumber = 'Account number must be exactly 8 digits.'
    }
    if (!/^[6-9][0-9]{9}$/.test(mobile)) {
      next.mobileNumber = 'Enter a valid 10-digit mobile number starting with 6–9.'
    }
    if (addr.length < 10 || addr.length > 250) {
      next.address = 'Address must be 10–250 characters.'
    }
    if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/.test(
        form.password,
      )
    ) {
      next.password = 'Password must meet all requirements listed below.'
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      // Simulated frontend-only preview ID matching BZXXXXXX format
      const previewDigits = String(Math.floor(100000 + Math.random() * 900000))
      setDemoUserId(`BZ${previewDigits}`)
      showToast('Demo preview created (not saved to backend).', 'success')
    }, 750)
  }

  const inputClass = (field: keyof SignupForm) =>
    `w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#17243A] transition-colors outline-none placeholder:text-slate-400 focus:border-[#F36F21] focus:ring-2 focus:ring-[#F36F21]/15 ${
      errors[field] ? 'border-[#B42318]' : 'border-[#D5DCE6]'
    }`

  return (
    <AuthLayout
      title={demoUserId ? 'Account Preview Ready' : 'Open an Account'}
      subtitle={
        demoUserId
          ? 'Your frontend-only registration preview is complete.'
          : 'Complete your profile details to prepare for your credit card application.'
      }
      panelHeading="Start your digital credit card journey."
      panelDescription="Once connected to the Spring Boot backend, your account will receive a unique server-generated User ID in the BZXXXXXX format."
    >
      {demoUserId ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#0E7A4D]/25 bg-[#ECFDF5] p-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0E7A4D] text-white">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="mt-3 text-xs font-bold tracking-[0.08em] text-[#0E7A4D] uppercase">
              Preview User ID (BZXXXXXX Format)
            </p>
            <p className="tabular-nums mt-1 text-3xl font-extrabold tracking-[0.06em] text-[#17243A]">
              {demoUserId}
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-[#F36F21]/30 bg-[#FFF4EC] px-4 py-3 text-xs leading-relaxed text-[#202B3C]">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21]"
              aria-hidden="true"
            />
            <span>
              <strong>Frontend Demo Mode:</strong> No data was sent or saved to
              the backend. In live integration,{' '}
              <code className="font-mono font-semibold">POST /api/auth/signup</code>{' '}
              will generate and store your real unique User ID.
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link
              to="/login"
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#F36F21] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D95E16]"
            >
              Go to Login
            </Link>
            <button
              type="button"
              onClick={() => setDemoUserId(null)}
              className="rounded-lg border border-[#E3E8EF] px-5 py-3 text-sm font-semibold text-[#17243A] hover:bg-[#F6F7F9]"
            >
              Edit Form
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                placeholder="John"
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
                placeholder="Doe"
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
                placeholder="john@example.com"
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
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                value={form.mobileNumber}
                onChange={(e) =>
                  updateField('mobileNumber', e.target.value.replace(/\D/g, ''))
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
              Account Number (8 digits, demo)
            </label>
            <input
              id="signup-account"
              type="text"
              inputMode="numeric"
              maxLength={8}
              placeholder="12345678"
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
              placeholder="Street, City, State (10–250 characters)"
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

          {/* Live password rule checklist */}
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
            {submitting ? 'Validating…' : 'Create Account'}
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
      )}
    </AuthLayout>
  )
}
