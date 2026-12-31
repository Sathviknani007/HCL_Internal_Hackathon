import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

/* Exact enum values from backend/src/main/java/com/hackathon/backend/entity/ */
export type DocumentType =
  | 'PASSPORT'
  | 'NATIONAL_ID'
  | 'DRIVERS_LICENSE'
  | 'PAN'
  | 'SSN'

export type EmploymentStatus =
  | 'EMPLOYED'
  | 'SELF_EMPLOYED'
  | 'UNEMPLOYED'
  | 'RETIRED'
  | 'STUDENT'

export type CardCategory = 'PLATINUM' | 'GOLD' | 'VISA'
export type ApplicationDecision =
  | 'APPROVED'
  | 'ADDITIONAL_DOCS_REQUIRED'
  | 'REJECTED'

export interface ApplicationSubmission {
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  dateOfBirth: string
  address: string
  employmentStatus: EmploymentStatus
  employerName: string
  occupation: string
  annualSalary: number
  salaryCurrency: string
  existingCreditCardCount: number
  documentType: DocumentType
  documentNumber: string
}

export interface IssuedCard {
  cardNumber: string
  cardType: CardCategory
  creditLimitUsd: number
  expiry: string
  defaultPin: string
  pinChanged: boolean
  activePin: string
  status: 'PENDING_PIN' | 'ACTIVE'
  issuedAt: string
}

export interface CreditApplicationRecord {
  referenceId: string
  submittedAt: string
  submission: ApplicationSubmission
  creditScore: number
  scoreReason: string
  existingScoreFound: boolean
  decision: ApplicationDecision
  card: IssuedCard | null
}

export type AuditCategory = 'APPLICATION' | 'SCORE' | 'CARD' | 'PIN'

export interface AuditEntry {
  id: string
  timestamp: string
  category: AuditCategory
  event: string
  detail: string
  maskedCard?: string
  status: 'SUCCESS' | 'INFO' | 'WARNING'
}

interface BankingState {
  application: CreditApplicationRecord | null
  auditLog: AuditEntry[]
}

const STORAGE_KEY = 'bz_portal_state_v2'

interface BankingContextValue {
  application: CreditApplicationRecord | null
  auditLog: AuditEntry[]
  submitApplication: (input: ApplicationSubmission) => CreditApplicationRecord
  changeFirstTimePin: (params: {
    cardNumber: string
    temporaryPin: string
    identityDocumentType: DocumentType
    identityDocumentNumber: string
    newPin: string
  }) => { ok: true } | { ok: false; field?: string; message: string }
  resetWorkflow: () => void
}

const BankingContext = createContext<BankingContextValue | null>(null)

function readInitialState(): BankingState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { application: null, auditLog: [] }
    return JSON.parse(raw) as BankingState
  } catch {
    return { application: null, auditLog: [] }
  }
}

function makeRef(prefix: string): string {
  const num = Math.floor(100000 + Math.random() * 900000)
  return `${prefix}-${num}`
}

function generateCardNumber(): string {
  const g2 = Math.floor(1000 + Math.random() * 9000)
  const g3 = Math.floor(1000 + Math.random() * 9000)
  const g4 = Math.floor(1000 + Math.random() * 9000)
  return `4532${g2}${g3}${g4}`
}

function generateDefaultPin(): string {
  return String(Math.floor(1000 + Math.random() * 9000))
}

function getExpiryDate(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const year = String((now.getFullYear() + 5) % 100).padStart(2, '0')
  return `${month}/${year}`
}

/* Exact Flow 2 & Flow 3 rules from Problem Statement */
function evaluateScoreAndDecision(input: ApplicationSubmission): {
  creditScore: number
  scoreReason: string
  decision: ApplicationDecision
  cardType?: CardCategory
  creditLimitUsd?: number
} {
  if (input.existingCreditCardCount >= 2) {
    return {
      creditScore: 300,
      scoreReason: 'Already holds 2 or more credit cards',
      decision: 'APPROVED',
      cardType: 'GOLD',
      creditLimitUsd: 20000,
    }
  }
  if (input.annualSalary > 200000) {
    return {
      creditScore: 500,
      scoreReason: 'Annual salary greater than 200,000 USD',
      decision: 'APPROVED',
      cardType: 'PLATINUM',
      creditLimitUsd: 40000,
    }
  }
  if (input.annualSalary >= 50000) {
    return {
      creditScore: 150,
      scoreReason: 'Annual salary between 50,000 and 200,000 USD',
      decision: 'APPROVED',
      cardType: 'VISA',
      creditLimitUsd: 10000,
    }
  }
  return {
    creditScore: 50,
    scoreReason: 'Annual salary below 50,000 USD',
    decision: 'ADDITIONAL_DOCS_REQUIRED',
  }
}

export function BankingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BankingState>(readInitialState)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state])

  const submitApplication = useCallback(
    (input: ApplicationSubmission): CreditApplicationRecord => {
      const now = new Date().toISOString()
      const refId = makeRef('APP')
      const evaluated = evaluateScoreAndDecision(input)

      const issuedCard: IssuedCard | null =
        evaluated.decision === 'APPROVED' &&
        evaluated.cardType &&
        evaluated.creditLimitUsd
          ? {
              cardNumber: generateCardNumber(),
              cardType: evaluated.cardType,
              creditLimitUsd: evaluated.creditLimitUsd,
              expiry: getExpiryDate(),
              defaultPin: generateDefaultPin(),
              pinChanged: false,
              activePin: '',
              status: 'PENDING_PIN',
              issuedAt: now,
            }
          : null

      const record: CreditApplicationRecord = {
        referenceId: refId,
        submittedAt: now,
        submission: input,
        creditScore: evaluated.creditScore,
        scoreReason: evaluated.scoreReason,
        existingScoreFound: false,
        decision: evaluated.decision,
        card: issuedCard,
      }

      const masked = issuedCard
        ? `4532 •••• •••• ${issuedCard.cardNumber.slice(-4)}`
        : undefined

      const newEntries: AuditEntry[] = [
        {
          id: makeRef('AUD'),
          timestamp: now,
          category: 'APPLICATION',
          event: 'Application Submitted',
          detail: `Application ${refId} submitted (${input.documentType}).`,
          status: 'INFO',
        },
        {
          id: makeRef('AUD'),
          timestamp: now,
          category: 'SCORE',
          event: 'Credit Score Updated',
          detail: `Calculated score ${evaluated.creditScore} — ${evaluated.scoreReason}.`,
          status: evaluated.creditScore === 50 ? 'WARNING' : 'SUCCESS',
        },
        issuedCard
          ? {
              id: makeRef('AUD'),
              timestamp: now,
              category: 'CARD',
              event: `${issuedCard.cardType} Card Issued`,
              detail: `Approved with ${issuedCard.creditLimitUsd.toLocaleString('en-US')} USD limit and default first-time PIN generated.`,
              maskedCard: masked,
              status: 'SUCCESS',
            }
          : {
              id: makeRef('AUD'),
              timestamp: now,
              category: 'APPLICATION',
              event: 'Additional Documents Requested',
              detail:
                'Score 50 triggered a Request Additional Documents decision (limit: N/A).',
              status: 'WARNING',
            },
      ]

      setState((prev) => ({
        application: record,
        auditLog: [...newEntries.reverse(), ...prev.auditLog],
      }))

      return record
    },
    [],
  )

  const changeFirstTimePin = useCallback(
    (params: {
      cardNumber: string
      temporaryPin: string
      identityDocumentType: DocumentType
      identityDocumentNumber: string
      newPin: string
    }): { ok: true } | { ok: false; field?: string; message: string } => {
      const app = state.application
      if (!app || !app.card) {
        return {
          ok: false,
          message: 'No approved card found. Submit an application first.',
        }
      }

      const cleanCard = params.cardNumber.replace(/\D/g, '')
      if (cleanCard !== app.card.cardNumber) {
        return {
          ok: false,
          field: 'cardNumber',
          message: 'Card number does not match the issued card.',
        }
      }

      const expectedCurrentPin = app.card.pinChanged
        ? app.card.activePin
        : app.card.defaultPin
      if (params.temporaryPin !== expectedCurrentPin) {
        return {
          ok: false,
          field: 'temporaryPin',
          message: app.card.pinChanged
            ? 'Current PIN does not match.'
            : 'Default first-time PIN does not match the issued PIN.',
        }
      }

      if (params.identityDocumentType !== app.submission.documentType) {
        return {
          ok: false,
          field: 'identityDocumentType',
          message: 'Identity document type does not match your application.',
        }
      }

      if (
        params.identityDocumentNumber.trim().toUpperCase() !==
        app.submission.documentNumber.trim().toUpperCase()
      ) {
        return {
          ok: false,
          field: 'identityDocumentNumber',
          message: 'Identity document number does not match your application.',
        }
      }

      if (params.newPin === expectedCurrentPin) {
        return {
          ok: false,
          field: 'newPin',
          message: 'New PIN must differ from the current/default PIN.',
        }
      }

      const now = new Date().toISOString()
      const masked = `4532 •••• •••• ${app.card.cardNumber.slice(-4)}`

      setState((prev) => {
        if (!prev.application || !prev.application.card) return prev
        return {
          application: {
            ...prev.application,
            card: {
              ...prev.application.card,
              pinChanged: true,
              activePin: params.newPin,
              status: 'ACTIVE',
            },
          },
          auditLog: [
            {
              id: makeRef('AUD'),
              timestamp: now,
              category: 'PIN',
              event: prev.application.card.pinChanged
                ? 'Card PIN Updated'
                : 'First-Time PIN Changed',
              detail:
                'Validated card number, temporary PIN, identity type & number. Audit entry recorded.',
              maskedCard: masked,
              status: 'SUCCESS',
            },
            ...prev.auditLog,
          ],
        }
      })

      return { ok: true }
    },
    [state.application],
  )

  const resetWorkflow = useCallback(() => {
    setState({ application: null, auditLog: [] })
  }, [])

  return (
    <BankingContext.Provider
      value={{
        application: state.application,
        auditLog: state.auditLog,
        submitApplication,
        changeFirstTimePin,
        resetWorkflow,
      }}
    >
      {children}
    </BankingContext.Provider>
  )
}

export function useBanking() {
  const ctx = useContext(BankingContext)
  if (!ctx) {
    throw new Error('useBanking must be used within BankingProvider')
  }
  return ctx
}
