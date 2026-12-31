import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  History,
  KeyRound,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { formatCardNumber } from '../api/auth.ts'
import { PinInput } from '../components/PinInput.tsx'
import { PortalLayout } from '../components/PortalLayout.tsx'
import { useToast } from '../components/ToastContext.tsx'
import { useBanking } from '../context/BankingContext.tsx'

export function ActivatePinPage() {
  const { application, changeFirstTimePin } = useBanking()
  const { showToast } = useToast()

  const [cardNumber, setCardNumber] = useState('')
  const [firstTimePin, setFirstTimePin] = useState('')
  const [documentId, setDocumentId] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const issuedCard = application?.card ?? null

  const autofillDemoDetails = () => {
    if (!application || !issuedCard) return
    setCardNumber(formatCardNumber(issuedCard.cardNumber))
    setFirstTimePin(
      issuedCard.pinChanged ? issuedCard.activePin : issuedCard.defaultPin,
    )
    setDocumentId(application.submission.documentNumber)
    setErrors({})
    setFormError(null)
    showToast('Prefilled issued card & ID details (demo helper).', 'info')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const next: Record<string, string> = {}
    if (cardNumber.replace(/\D/g, '').length !== 16) {
      next.cardNumber = 'Enter the 16-digit issued card number.'
    }
    if (!/^\d{4}$/.test(firstTimePin)) {
      next.firstTimePin = 'Enter the 4-digit default/current PIN.'
    }
    if (documentId.trim().length < 4) {
      next.documentId = 'Enter the identity document ID used during application.'
    }
    if (!/^\d{4}$/.test(newPin)) {
      next.newPin = 'New PIN must be exactly 4 digits.'
    }
    if (confirmPin !== newPin) {
      next.confirmPin = 'Confirmation PIN must match New PIN.'
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const res = changeFirstTimePin({
      cardNumber,
      firstTimePin,
      documentId,
      newPin,
    })

    if (!res.ok) {
      if (res.field) setErrors({ [res.field]: res.message })
      else setFormError(res.message)
      return
    }

    setSuccess(true)
    showToast('PIN updated and audit entry recorded!', 'success')
  }

  return (
    <PortalLayout>
      <div className="mx-auto max-w-2xl">
        <p className="text-[11px] font-bold tracking-[0.14em] text-[#F36F21] uppercase">
          Flow 4 · First-Time Login & PIN Change
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#17243A] sm:text-3xl">
          Activate Card & Set Your PIN
        </h1>
        <p className="mt-1.5 text-sm text-[#526074]">
          Validate your issued card number, default first-time PIN, and identity
          document ID to update your PIN and record an audit trail entry.
        </p>

        {!issuedCard ? (
          <div className="mt-6 rounded-2xl border border-[#E3E8EF] bg-white p-8 text-center shadow-[var(--shadow-card)]">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F6F7F9] text-[#526074]">
              <CreditCard className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold text-[#17243A]">
              No Approved Card Yet
            </h2>
            <p className="mt-1.5 text-sm text-[#526074]">
              Submit a credit card application first (Flow 1–3) to generate a
              card number and default first-time PIN.
            </p>
            <Link
              to="/apply"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F36F21] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#D95E16]"
            >
              Apply for a Card
            </Link>
          </div>
        ) : success ? (
          <div className="animate-panel-in mt-6 rounded-2xl border border-[#0E7A4D]/25 bg-white p-8 text-center shadow-[var(--shadow-card)]">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF5] text-[#0E7A4D]">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h2 className="mt-4 text-2xl font-extrabold text-[#17243A]">
              Card PIN Updated Successfully!
            </h2>
            <p className="mt-2 text-sm text-[#526074]">
              Your <strong>Zenith {issuedCard.cardType}</strong> card ending in{' '}
              <strong className="tabular-nums">
                {issuedCard.cardNumber.slice(-4)}
              </strong>{' '}
              is now <strong>ACTIVE</strong>, and an audit entry has been added
              to the Audit Log.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/audit-log"
                className="inline-flex items-center gap-2 rounded-lg bg-[#17243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#223452]"
              >
                <History className="h-4 w-4" />
                View Audit Entry
              </Link>
              <Link
                to="/dashboard"
                className="rounded-lg border border-[#E3E8EF] px-5 py-2.5 text-sm font-semibold text-[#17243A] hover:bg-[#F6F7F9]"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="animate-panel-in mt-6 space-y-5 rounded-2xl border border-[#E3E8EF] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F6F7F9] px-4 py-3 text-xs">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#F36F21]" />
                <span className="font-bold text-[#17243A]">
                  Card: {issuedCard.cardType} (••••{' '}
                  {issuedCard.cardNumber.slice(-4)})
                </span>
              </div>
              <button
                type="button"
                onClick={autofillDemoDetails}
                className="inline-flex items-center gap-1 rounded-md border border-[#E3E8EF] bg-white px-2.5 py-1 font-bold text-[#17243A] hover:border-[#F36F21] hover:text-[#F36F21]"
              >
                <Sparkles className="h-3 w-3 text-[#F36F21]" />
                Autofill Issued Details
              </button>
            </div>

            {formError && (
              <div
                className="flex items-start gap-2 rounded-xl border border-[#B42318]/25 bg-[#FEF3F2] px-3.5 py-3 text-xs font-medium text-[#B42318]"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="pin-card-number"
                className="mb-1.5 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
              >
                1. Credit Card Number
              </label>
              <input
                id="pin-card-number"
                type="text"
                inputMode="numeric"
                maxLength={19}
                placeholder="4532 1234 5678 9012"
                value={cardNumber}
                onChange={(e) => {
                  setCardNumber(formatCardNumber(e.target.value))
                  setErrors((prev) => ({ ...prev, cardNumber: '' }))
                }}
                className={`tabular-nums w-full rounded-lg border px-3.5 py-2.5 text-sm font-semibold tracking-[0.08em] text-[#17243A] outline-none focus:border-[#F36F21] focus:ring-2 focus:ring-[#F36F21]/15 ${
                  errors.cardNumber ? 'border-[#B42318]' : 'border-[#D5DCE6]'
                }`}
              />
              {errors.cardNumber && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.cardNumber}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="pin-first-time"
                className="mb-1.5 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
              >
                2. {issuedCard.pinChanged ? 'Current PIN' : 'Default First-Time PIN'}
              </label>
              <PinInput
                id="pin-first-time"
                value={firstTimePin}
                onChange={(v) => {
                  setFirstTimePin(v)
                  setErrors((prev) => ({ ...prev, firstTimePin: '' }))
                }}
                hasError={Boolean(errors.firstTimePin)}
              />
              {errors.firstTimePin && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#B42318]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.firstTimePin}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="pin-doc-id"
                className="mb-1.5 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
              >
                3. Identity Document ID Used During Application
              </label>
              <input
                id="pin-doc-id"
                type="text"
                placeholder="P7849201"
                value={documentId}
                onChange={(e) => {
                  setDocumentId(e.target.value.toUpperCase())
                  setErrors((prev) => ({ ...prev, documentId: '' }))
                }}
                className={`w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm text-[#17243A] outline-none focus:border-[#F36F21] focus:ring-2 focus:ring-[#F36F21]/15 ${
                  errors.documentId ? 'border-[#B42318]' : 'border-[#D5DCE6]'
                }`}
              />
              {errors.documentId && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#B42318]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.documentId}
                </p>
              )}
            </div>

            <div className="grid gap-5 border-t border-[#E3E8EF] pt-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pin-new"
                  className="mb-1.5 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
                >
                  4. New PIN
                </label>
                <PinInput
                  id="pin-new"
                  value={newPin}
                  onChange={(v) => {
                    setNewPin(v)
                    setErrors((prev) => ({ ...prev, newPin: '' }))
                  }}
                  hasError={Boolean(errors.newPin)}
                />
                {errors.newPin && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-[#B42318]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.newPin}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pin-confirm"
                  className="mb-1.5 block text-xs font-bold tracking-[0.04em] text-[#17243A] uppercase"
                >
                  5. Confirmation PIN
                </label>
                <PinInput
                  id="pin-confirm"
                  value={confirmPin}
                  onChange={(v) => {
                    setConfirmPin(v)
                    setErrors((prev) => ({ ...prev, confirmPin: '' }))
                  }}
                  hasError={Boolean(errors.confirmPin)}
                />
                {errors.confirmPin && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-[#B42318]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.confirmPin}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F36F21] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D95E16]"
            >
              <ShieldCheck className="h-4 w-4" />
              Update PIN & Create Audit Entry
            </button>
          </form>
        )}
      </div>
    </PortalLayout>
  )
}
