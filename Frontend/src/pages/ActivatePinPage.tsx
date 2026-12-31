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
import { useBanking, type DocumentType } from '../context/BankingContext.tsx'

export function ActivatePinPage() {
  const { application, changeFirstTimePin } = useBanking()
  const { showToast } = useToast()

  const [cardNumber, setCardNumber] = useState('')
  const [temporaryPin, setTemporaryPin] = useState('')
  const [identityDocumentType, setIdentityDocumentType] =
    useState<DocumentType>('PASSPORT')
  const [identityDocumentNumber, setIdentityDocumentNumber] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const issuedCard = application?.card ?? null

  const autofillDemoDetails = () => {
    if (!application || !issuedCard) return
    setCardNumber(formatCardNumber(issuedCard.cardNumber))
    setTemporaryPin(
      issuedCard.pinChanged ? issuedCard.activePin : issuedCard.defaultPin,
    )
    setIdentityDocumentType(application.submission.documentType)
    setIdentityDocumentNumber(application.submission.documentNumber)
    setErrors({})
    setFormError(null)
    showToast('Prefilled issued card & ID details.', 'info')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const next: Record<string, string> = {}
    const cleanLen = cardNumber.replace(/\D/g, '').length
    if (cleanLen < 12 || cleanLen > 24) {
      next.cardNumber = 'Card number must be 12–24 digits.'
    }
    if (!/^\d{4}$/.test(temporaryPin)) {
      next.temporaryPin = 'Must be exactly 4 numeric digits.'
    }
    const docLen = identityDocumentNumber.trim().length
    if (docLen < 4 || docLen > 50) {
      next.identityDocumentNumber = 'Must be 4–50 characters.'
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
      temporaryPin,
      identityDocumentType,
      identityDocumentNumber,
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
        <div className="border-b border-white/15 pb-5">
          <p className="text-[10.5px] font-semibold tracking-[0.2em] text-white/50 uppercase">
            Flow 4 · SetupPinRequest
          </p>
          <h1 className="mt-1.5 text-[clamp(1.9rem,4vw,2.7rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-white uppercase">
            Activate &amp; <span className="text-[#E8631A]">Set PIN.</span>
          </h1>
        </div>

        {!issuedCard ? (
          <div className="mt-6 rounded-2xl border border-white/12 bg-[#0B1422] p-8 text-center">
            <CreditCard className="mx-auto h-9 w-9 text-white/30" />
            <h2 className="mt-4 text-lg font-bold text-white">
              No Approved Card Yet
            </h2>
            <p className="mt-1.5 text-sm text-white/60">
              Submit Flow 1–3 first to generate a card number and default
              first-time PIN.
            </p>
            <Link
              to="/apply"
              className="mt-5 inline-flex rounded-md bg-[#E8631A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C95212]"
            >
              Apply for a card
            </Link>
          </div>
        ) : success ? (
          <div className="animate-panel-in mt-6 rounded-2xl border border-white/15 bg-[#0B1422] p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#E8631A]" />
            <h2 className="mt-4 text-2xl font-extrabold text-white">
              PIN Updated Successfully
            </h2>
            <p className="mt-2 text-sm text-white/65">
              Zenith {issuedCard.cardType} (•••• {issuedCard.cardNumber.slice(-4)})
              is now <strong className="text-white">ACTIVE</strong>, and an audit
              entry has been logged.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/audit-log"
                className="inline-flex items-center gap-2 rounded-md bg-[#E8631A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C95212]"
              >
                <History className="h-4 w-4" />
                View Audit Log
              </Link>
              <Link
                to="/dashboard"
                className="rounded-md border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="animate-panel-in mt-6 space-y-5 rounded-2xl border border-white/12 bg-[#0B1422] p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-4 text-xs">
              <span className="inline-flex items-center gap-2 font-bold text-white">
                <KeyRound className="h-4 w-4 text-[#E8631A]" />
                {issuedCard.cardType} · •••• {issuedCard.cardNumber.slice(-4)}
              </span>
              <button
                type="button"
                onClick={autofillDemoDetails}
                className="inline-flex items-center gap-1 rounded-md border border-white/20 px-2.5 py-1 font-semibold text-white/85 hover:border-[#E8631A] hover:text-white"
              >
                <Sparkles className="h-3 w-3 text-[#E8631A]" />
                Autofill issued details
              </button>
            </div>

            {formError && (
              <div
                className="flex items-start gap-2 rounded-lg border border-[#E8631A]/45 bg-[#E8631A]/12 px-3.5 py-3 text-xs text-white"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E8631A]" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="pin-card-number"
                className="mb-1.5 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
              >
                1. Card Number
              </label>
              <input
                id="pin-card-number"
                type="text"
                inputMode="numeric"
                maxLength={24}
                placeholder="4532 1234 5678 9012"
                value={cardNumber}
                onChange={(e) => {
                  setCardNumber(formatCardNumber(e.target.value))
                  setErrors((prev) => ({ ...prev, cardNumber: '' }))
                }}
                className={`bz-input tabular-nums font-semibold tracking-[0.08em] ${
                  errors.cardNumber ? 'bz-input-error' : ''
                }`}
              />
              {errors.cardNumber && (
                <p className="mt-1 text-xs text-[#E8631A]">{errors.cardNumber}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="pin-first-time"
                className="mb-1.5 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
              >
                2. {issuedCard.pinChanged ? 'Current PIN' : 'Temporary / First-Time PIN'}
              </label>
              <PinInput
                id="pin-first-time"
                value={temporaryPin}
                onChange={(v) => {
                  setTemporaryPin(v)
                  setErrors((prev) => ({ ...prev, temporaryPin: '' }))
                }}
                hasError={Boolean(errors.temporaryPin)}
              />
              {errors.temporaryPin && (
                <p className="mt-1.5 text-xs text-[#E8631A]">{errors.temporaryPin}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pin-doc-type"
                  className="mb-1.5 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
                >
                  3. Identity Document Type
                </label>
                <select
                  id="pin-doc-type"
                  value={identityDocumentType}
                  onChange={(e) => {
                    setIdentityDocumentType(e.target.value as DocumentType)
                    setErrors((prev) => ({ ...prev, identityDocumentType: '' }))
                  }}
                  className={`bz-input ${errors.identityDocumentType ? 'bz-input-error' : ''}`}
                >
                  <option value="PASSPORT">Passport</option>
                  <option value="NATIONAL_ID">National ID</option>
                  <option value="DRIVERS_LICENSE">Driver&apos;s License</option>
                  <option value="PAN">PAN</option>
                  <option value="SSN">SSN</option>
                </select>
                {errors.identityDocumentType && (
                  <p className="mt-1 text-xs text-[#E8631A]">
                    {errors.identityDocumentType}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pin-doc-id"
                  className="mb-1.5 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
                >
                  4. Identity Document Number
                </label>
                <input
                  id="pin-doc-id"
                  type="text"
                  placeholder="P7849201"
                  value={identityDocumentNumber}
                  onChange={(e) => {
                    setIdentityDocumentNumber(e.target.value.toUpperCase())
                    setErrors((prev) => ({ ...prev, identityDocumentNumber: '' }))
                  }}
                  className={`bz-input font-mono ${
                    errors.identityDocumentNumber ? 'bz-input-error' : ''
                  }`}
                />
                {errors.identityDocumentNumber && (
                  <p className="mt-1 text-xs text-[#E8631A]">
                    {errors.identityDocumentNumber}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-5 border-t border-white/12 pt-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pin-new"
                  className="mb-1.5 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
                >
                  5. New PIN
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
                  <p className="mt-1.5 text-xs text-[#E8631A]">{errors.newPin}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pin-confirm"
                  className="mb-1.5 block text-[11px] font-bold tracking-[0.06em] text-white/75 uppercase"
                >
                  6. Confirm PIN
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
                  <p className="mt-1.5 text-xs text-[#E8631A]">{errors.confirmPin}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#E8631A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C95212]"
            >
              <ShieldCheck className="h-4 w-4" />
              Update PIN &amp; Record Audit Entry
            </button>
          </form>
        )}
      </div>
    </PortalLayout>
  )
}
