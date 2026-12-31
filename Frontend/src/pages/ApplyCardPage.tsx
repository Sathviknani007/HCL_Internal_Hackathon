import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  Copy,
  Eye,
  EyeOff,
  FileWarning,
  KeyRound,
  Loader2,
  Sparkles,
} from 'lucide-react'
import { formatCardNumber } from '../api/auth.ts'
import { CreditCardVisual } from '../components/CreditCardVisual.tsx'
import { PortalLayout } from '../components/PortalLayout.tsx'
import { useToast } from '../components/ToastContext.tsx'
import { useAuth } from '../context/AuthContext.tsx'
import {
  useBanking,
  type ApplicationSubmission,
  type CreditApplicationRecord,
  type DocumentType,
  type EmploymentStatus,
} from '../context/BankingContext.tsx'

type WizardStep = 1 | 2 | 3 | 'evaluating' | 'decision'

const SAMPLE_PROFILES: Array<{
  label: string
  badge: string
  patch: Partial<ApplicationSubmission>
}> = [
  {
    label: 'Platinum Path',
    badge: 'Score 500',
    patch: {
      employmentStatus: 'SALARIED',
      employerName: 'Vertex Global Systems',
      annualSalaryUsd: 245000,
      existingCardCount: 1,
      documentType: 'PASSPORT',
      documentNumber: 'P7849201',
    },
  },
  {
    label: 'Gold Path',
    badge: 'Score 300',
    patch: {
      employmentStatus: 'SALARIED',
      employerName: 'Horizon Cloud Labs',
      annualSalaryUsd: 110000,
      existingCardCount: 2,
      documentType: 'NATIONAL_ID',
      documentNumber: 'NID904812',
    },
  },
  {
    label: 'Visa Path',
    badge: 'Score 150',
    patch: {
      employmentStatus: 'SALARIED',
      employerName: 'Atlas FinTech',
      annualSalaryUsd: 85000,
      existingCardCount: 0,
      documentType: 'DRIVERS_LICENSE',
      documentNumber: 'DL442908',
    },
  },
  {
    label: 'Docs Required',
    badge: 'Score 50',
    patch: {
      employmentStatus: 'CONTRACTOR',
      employerName: 'Independent Studio',
      annualSalaryUsd: 38000,
      existingCardCount: 0,
      documentType: 'NATIONAL_ID',
      documentNumber: 'NID331709',
    },
  },
]

export function ApplyCardPage() {
  const { user } = useAuth()
  const { submitApplication } = useBanking()
  const { showToast } = useToast()

  const [step, setStep] = useState<WizardStep>(1)
  const [form, setForm] = useState<ApplicationSubmission>({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    email: user?.email ?? '',
    mobileNumber: user?.mobileNumber ?? '',
    address: user?.address ?? '',
    employmentStatus: 'SALARIED',
    employerName: '',
    annualSalaryUsd: 95000,
    existingCardCount: 0,
    documentType: 'PASSPORT',
    documentNumber: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [result, setResult] = useState<CreditApplicationRecord | null>(null)
  const [showFullNumber, setShowFullNumber] = useState(false)
  const [showDefaultPin, setShowDefaultPin] = useState(true)

  const update = <K extends keyof ApplicationSubmission>(
    key: K,
    val: ApplicationSubmission[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const applySample = (patch: Partial<ApplicationSubmission>, label: string) => {
    setForm((prev) => ({ ...prev, ...patch }))
    setErrors({})
    showToast(`Loaded "${label}" sample applicant.`, 'info')
  }

  const validateStep1 = () => {
    const next: Record<string, string> = {}
    if (form.firstName.trim().length < 2) next.firstName = 'Required (min 2 chars).'
    if (form.lastName.trim().length < 1) next.lastName = 'Required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email required.'
    }
    if (!/^[+]?[0-9]{10,15}$/.test(form.mobileNumber.trim())) {
      next.mobileNumber = 'Enter 10–15 digits.'
    }
    if (form.address.trim().length < 5) next.address = 'Address required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const validateStep2 = () => {
    const next: Record<string, string> = {}
    if (form.employerName.trim().length < 2) {
      next.employerName = 'Enter your employer or business name.'
    }
    if (!Number.isFinite(form.annualSalaryUsd) || form.annualSalaryUsd < 0) {
      next.annualSalaryUsd = 'Enter a valid annual salary in USD.'
    }
    if (!Number.isInteger(form.existingCardCount) || form.existingCardCount < 0) {
      next.existingCardCount = 'Enter 0 or more.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const validateStep3 = () => {
    const next: Record<string, string> = {}
    if (!/^[A-Za-z0-9-]{5,25}$/.test(form.documentNumber.trim())) {
      next.documentNumber =
        'Enter 5–25 alphanumeric characters (letters, digits, or -).'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2)
    else if (step === 2 && validateStep2()) setStep(3)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!validateStep3()) return

    setStep('evaluating')
    window.setTimeout(() => {
      const record = submitApplication({
        ...form,
        documentNumber: form.documentNumber.trim().toUpperCase(),
      })
      setResult(record)
      setStep('decision')
      showToast(
        record.decision === 'APPROVED'
          ? `Approved for ${record.card?.cardType} card!`
          : 'Additional documents requested (Score 50).',
        record.decision === 'APPROVED' ? 'success' : 'info',
      )
    }, 1150)
  }

  const copyText = (value: string, label: string) => {
    navigator.clipboard?.writeText(value).catch(() => {})
    showToast(`${label} copied.`, 'success')
  }

  const inputClass = (field: string) =>
    `w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#17243A] transition-colors outline-none placeholder:text-slate-400 focus:border-[#F36F21] focus:ring-2 focus:ring-[#F36F21]/15 ${
      errors[field] ? 'border-[#B42318]' : 'border-[#D5DCE6]'
    }`

  return (
    <PortalLayout>
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#F36F21] uppercase">
              Flow 1 → Flow 3 · Credit Card Application
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-[#17243A] sm:text-3xl">
              Apply for a Bank Zenith Card
            </h1>
          </div>

          {typeof step === 'number' && (
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PROFILES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => applySample(sample.patch, sample.label)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E3E8EF] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#17243A] transition-colors hover:border-[#F36F21] hover:text-[#F36F21]"
                >
                  <Sparkles className="h-3 w-3 text-[#F36F21]" />
                  {sample.badge}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Step indicator */}
        {typeof step === 'number' && (
          <div className="mt-6 grid grid-cols-3 gap-2.5">
            {[
              { n: 1, title: 'Basic Details' },
              { n: 2, title: 'Employment & Cards' },
              { n: 3, title: 'Identity & Submit' },
            ].map((s) => {
              const active = step === s.n
              const done = step > s.n
              return (
                <div
                  key={s.n}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-xs font-bold ${
                    active
                      ? 'border-[#17243A] bg-[#17243A] text-white'
                      : done
                        ? 'border-[#0E7A4D]/30 bg-[#ECFDF5] text-[#0E7A4D]'
                        : 'border-[#E3E8EF] bg-white text-[#526074]'
                  }`}
                >
                  <span
                    className={`tabular-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                      active
                        ? 'bg-[#F36F21] text-white'
                        : done
                          ? 'bg-[#0E7A4D] text-white'
                          : 'bg-[#F6F7F9] text-[#17243A]'
                    }`}
                  >
                    {s.n}
                  </span>
                  <span className="truncate">{s.title}</span>
                </div>
              )
            })}
          </div>
        )}

        {/* Form card */}
        {typeof step === 'number' && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="animate-panel-in mt-5 rounded-2xl border border-[#E3E8EF] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
          >
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#17243A]">
                  1. Basic User Information
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={form.firstName}
                      onChange={(e) => update('firstName', e.target.value)}
                      className={inputClass('firstName')}
                    />
                    {errors.firstName && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.firstName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={form.lastName}
                      onChange={(e) => update('lastName', e.target.value)}
                      className={inputClass('lastName')}
                    />
                    {errors.lastName && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.lastName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                      Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => update('email', e.target.value)}
                      className={inputClass('email')}
                    />
                    {errors.email && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.email}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={form.mobileNumber}
                      onChange={(e) =>
                        update('mobileNumber', e.target.value.replace(/[^\d+]/g, ''))
                      }
                      className={inputClass('mobileNumber')}
                    />
                    {errors.mobileNumber && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.mobileNumber}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                    Residential Address
                  </label>
                  <textarea
                    rows={2}
                    value={form.address}
                    onChange={(e) => update('address', e.target.value)}
                    className={inputClass('address')}
                  />
                  {errors.address && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.address}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#17243A]">
                  2. Employment Information & Credit Profile
                </h2>
                <p className="text-xs text-[#526074]">
                  Used by Flow 2 to calculate your credit score if no existing
                  score is found.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                      Employment Status
                    </label>
                    <select
                      value={form.employmentStatus}
                      onChange={(e) =>
                        update('employmentStatus', e.target.value as EmploymentStatus)
                      }
                      className={inputClass('employmentStatus')}
                    >
                      <option value="SALARIED">Salaried</option>
                      <option value="SELF_EMPLOYED">Self-Employed</option>
                      <option value="CONTRACTOR">Contractor</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                      Employer / Company Name
                    </label>
                    <input
                      type="text"
                      placeholder="Atlas FinTech"
                      value={form.employerName}
                      onChange={(e) => update('employerName', e.target.value)}
                      className={inputClass('employerName')}
                    />
                    {errors.employerName && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.employerName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                      Annual Salary (USD)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={form.annualSalaryUsd}
                      onChange={(e) =>
                        update('annualSalaryUsd', Number(e.target.value))
                      }
                      className={`${inputClass('annualSalaryUsd')} tabular-nums`}
                    />
                    {errors.annualSalaryUsd && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.annualSalaryUsd}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                      Existing Credit Cards Held
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={form.existingCardCount}
                      onChange={(e) =>
                        update('existingCardCount', Number(e.target.value))
                      }
                      className={`${inputClass('existingCardCount')} tabular-nums`}
                    />
                    {errors.existingCardCount && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.existingCardCount}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="text-lg font-extrabold text-[#17243A]">
                  3. Identity Document & Review
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                      Identity Document Type
                    </label>
                    <select
                      value={form.documentType}
                      onChange={(e) =>
                        update('documentType', e.target.value as DocumentType)
                      }
                      className={inputClass('documentType')}
                    >
                      <option value="PASSPORT">Passport</option>
                      <option value="NATIONAL_ID">National ID</option>
                      <option value="DRIVERS_LICENSE">Driver&apos;s License</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#17243A] uppercase">
                      Document Number
                    </label>
                    <input
                      type="text"
                      placeholder="P7849201"
                      value={form.documentNumber}
                      onChange={(e) =>
                        update('documentNumber', e.target.value.toUpperCase())
                      }
                      className={`${inputClass('documentNumber')} font-mono`}
                    />
                    {errors.documentNumber && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.documentNumber}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-[#526074]">
                      Save this ID — it is required again in Flow 4 (PIN Setup).
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E3E8EF] bg-[#F6F7F9] p-4 text-xs">
                  <p className="font-bold text-[#17243A] uppercase">
                    Application Summary
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    <div>
                      <span className="text-[#526074]">Applicant:</span>{' '}
                      <strong className="text-[#17243A]">
                        {form.firstName} {form.lastName}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#526074]">Salary:</span>{' '}
                      <strong className="tabular-nums text-[#17243A]">
                        {form.annualSalaryUsd.toLocaleString('en-US')} USD
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#526074]">Existing Cards:</span>{' '}
                      <strong className="tabular-nums text-[#17243A]">
                        {form.existingCardCount}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Footer actions */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3E8EF] pt-5">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E8EF] px-4 py-2.5 text-sm font-semibold text-[#17243A] hover:bg-[#F6F7F9] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#17243A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#223452]"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F36F21] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#D95E16]"
                >
                  Submit & Evaluate Score
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </form>
        )}

        {/* Evaluating transition (Flow 2) */}
        {step === 'evaluating' && (
          <div className="animate-panel-in mt-6 rounded-2xl border border-[#E3E8EF] bg-white p-12 text-center shadow-[var(--shadow-card)]">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#F36F21]" />
            <h2 className="mt-4 text-xl font-extrabold text-[#17243A]">
              Evaluating Your Credit Rating…
            </h2>
            <p className="mt-2 text-sm text-[#526074]">
              Checking existing score records and applying Flow 2 rating rules.
            </p>
          </div>
        )}

        {/* Decision Screen (Flow 3) */}
        {step === 'decision' && result && (
          <div className="animate-panel-in mt-6 space-y-5">
            {result.decision === 'APPROVED' && result.card ? (
              <div className="rounded-2xl border border-[#0E7A4D]/25 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
                <div className="grid items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-6">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#0E7A4D]">
                      <CheckCircle2 className="h-4 w-4" />
                      Application Approved
                    </span>
                    <h2 className="mt-3 text-2xl font-extrabold text-[#17243A]">
                      Zenith {result.card.cardType} Card Issued!
                    </h2>
                    <p className="mt-2 text-sm text-[#526074]">
                      Credit Score:{' '}
                      <strong className="tabular-nums text-[#17243A]">
                        {result.creditScore}
                      </strong>{' '}
                      ({result.scoreReason}). Limit:{' '}
                      <strong className="tabular-nums text-[#17243A]">
                        {result.card.creditLimitUsd.toLocaleString('en-US')} USD
                      </strong>
                      .
                    </p>

                    {/* Credentials box */}
                    <div className="mt-5 space-y-2.5 rounded-xl border border-[#E3E8EF] bg-[#F6F7F9] p-4 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#526074]">
                          Generated Card Number:
                        </span>
                        <div className="flex items-center gap-1.5">
                          <code className="tabular-nums font-bold text-[#17243A]">
                            {showFullNumber
                              ? formatCardNumber(result.card.cardNumber)
                              : `4532 •••• •••• ${result.card.cardNumber.slice(-4)}`}
                          </code>
                          <button
                            type="button"
                            onClick={() => setShowFullNumber((p) => !p)}
                            className="rounded p-1 text-[#526074] hover:text-[#17243A]"
                            aria-label="Toggle card number"
                          >
                            {showFullNumber ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              copyText(result.card!.cardNumber, 'Card number')
                            }
                            className="rounded p-1 text-[#526074] hover:text-[#17243A]"
                            aria-label="Copy card number"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#526074]">
                          Default First-Time PIN:
                        </span>
                        <div className="flex items-center gap-1.5">
                          <code className="tabular-nums rounded bg-[#FFF4EC] px-2 py-0.5 font-extrabold text-[#D95E16]">
                            {showDefaultPin ? result.card.defaultPin : '••••'}
                          </code>
                          <button
                            type="button"
                            onClick={() => setShowDefaultPin((p) => !p)}
                            className="rounded p-1 text-[#526074] hover:text-[#17243A]"
                            aria-label="Toggle default PIN"
                          >
                            {showDefaultPin ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#526074]">
                          Identity Doc ID:
                        </span>
                        <code className="font-mono font-bold text-[#17243A]">
                          {result.submission.documentNumber}
                        </code>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <Link
                        to="/activate-pin"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#F36F21] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#D95E16]"
                      >
                        <KeyRound className="h-4 w-4" />
                        Proceed to Flow 4: Change PIN
                      </Link>
                      <Link
                        to="/dashboard"
                        className="rounded-lg border border-[#E3E8EF] px-5 py-2.5 text-sm font-semibold text-[#17243A] hover:bg-[#F6F7F9]"
                      >
                        Go to Dashboard
                      </Link>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <CreditCardVisual
                      variant={
                        result.card.cardType === 'PLATINUM'
                          ? 'platinum'
                          : result.card.cardType === 'GOLD'
                            ? 'gold'
                            : 'visa'
                      }
                      maskedNumber={
                        showFullNumber
                          ? formatCardNumber(result.card.cardNumber)
                          : `4532  ••••  ••••  ${result.card.cardNumber.slice(-4)}`
                      }
                      cardholderLabel={`${result.submission.firstName} ${result.submission.lastName}`.toUpperCase()}
                      tierLabel={result.card.cardType}
                      interactive
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#B54708]/30 bg-white p-8 shadow-[var(--shadow-card)]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFAEB] px-3 py-1 text-xs font-bold text-[#B54708]">
                  <FileWarning className="h-4 w-4" />
                  Additional Documents Required
                </span>
                <h2 className="mt-3 text-2xl font-extrabold text-[#17243A]">
                  Evaluated Credit Score: {result.creditScore}
                </h2>
                <p className="mt-2 max-w-xl text-sm text-[#526074]">
                  Because your evaluated score is <strong>50</strong> (
                  {result.scoreReason}), the decision is{' '}
                  <strong>Request Additional Documents</strong> (Credit Limit:
                  N/A). Per hackathon scope, workflows after requesting extra
                  documents are out of scope.
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-lg bg-[#17243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#223452]"
                  >
                    Try Another Applicant
                  </button>
                  <Link
                    to="/dashboard"
                    className="rounded-lg border border-[#E3E8EF] px-5 py-2.5 text-sm font-semibold text-[#17243A] hover:bg-[#F6F7F9]"
                  >
                    Go to Dashboard
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </PortalLayout>
  )
}
