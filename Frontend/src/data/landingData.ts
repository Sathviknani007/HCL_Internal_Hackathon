export interface NavLinkItem {
  label: string
  href: string
}

export type CardTierId = 'platinum' | 'gold' | 'visa'

export interface CreditCardTier {
  id: CardTierId
  name: string
  displayLabel: string
  creditLimit: string
  scoreCategory: number
  description: string
  highlights: string[]
  maskedNumber: string
  cardholderPlaceholder: string
  networkLabel: string
}

export interface BenefitItem {
  id: string
  title: string
  description: string
  icon: 'file-text' | 'gauge' | 'shield-check' | 'key-round'
}

export interface WorkflowStep {
  number: string
  id: 'apply' | 'evaluate' | 'decide' | 'activate'
  shortTitle: string
  title: string
  summary: string
  icon: 'clipboard-list' | 'gauge' | 'badge-check' | 'key-round'
  note: string
}

export interface ScoreRule {
  score: number
  condition: string
  outcome: string
  tier: 'Platinum' | 'Gold' | 'Visa' | 'Review'
}

export interface ApplicationStatusItem {
  id: 'approved' | 'rejected' | 'additional-docs'
  title: string
  description: string
  tone: 'success' | 'danger' | 'warning'
}

export interface SecurityControl {
  id: string
  label: string
  detail: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Credit Cards', href: '#credit-cards' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Benefits', href: '#benefits' },
  { label: 'FAQs', href: '#faqs' },
]

export const CREDIT_CARD_TIERS: CreditCardTier[] = [
  {
    id: 'platinum',
    name: 'PLATINUM',
    displayLabel: 'Zenith Platinum',
    creditLimit: '$40,000',
    scoreCategory: 500,
    description: 'Assigned to applicants evaluated in score category 500.',
    highlights: [
      'Illustrative credit limit: $40,000',
      'Evaluated score category: 500',
      'Digital card credentials issued on approval',
      'Identity-verified first-time PIN setup',
    ],
    maskedNumber: '4532  ••••  ••••  9041',
    cardholderPlaceholder: 'ZENITH PLATINUM',
    networkLabel: 'PLATINUM',
  },
  {
    id: 'gold',
    name: 'GOLD',
    displayLabel: 'Zenith Gold',
    creditLimit: '$20,000',
    scoreCategory: 300,
    description: 'Assigned to applicants evaluated in score category 300.',
    highlights: [
      'Illustrative credit limit: $20,000',
      'Evaluated score category: 300',
      'Digital card credentials issued on approval',
      'Identity-verified first-time PIN setup',
    ],
    maskedNumber: '4532  ••••  ••••  6318',
    cardholderPlaceholder: 'ZENITH GOLD',
    networkLabel: 'GOLD',
  },
  {
    id: 'visa',
    name: 'VISA',
    displayLabel: 'Zenith Visa',
    creditLimit: '$10,000',
    scoreCategory: 150,
    description: 'Assigned to applicants evaluated in score category 150.',
    highlights: [
      'Illustrative credit limit: $10,000',
      'Evaluated score category: 150',
      'Digital card credentials issued on approval',
      'Identity-verified first-time PIN setup',
    ],
    maskedNumber: '4532  ••••  ••••  2754',
    cardholderPlaceholder: 'ZENITH VISA',
    networkLabel: 'VISA',
  },
]

export const BENEFITS: BenefitItem[] = [
  {
    id: 'simple-application',
    title: 'Simple Application',
    description: 'One streamlined digital form with no branch paperwork.',
    icon: 'file-text',
  },
  {
    id: 'score-evaluation',
    title: 'Credit Score Evaluation',
    description: 'Clear rule-based scoring checks existing records first.',
    icon: 'gauge',
  },
  {
    id: 'transparent-decisions',
    title: 'Transparent Decisions',
    description: 'Know your exact outcome and next step immediately.',
    icon: 'shield-check',
  },
  {
    id: 'pin-activation',
    title: 'Convenient PIN Activation',
    description: 'Activate online with identity verification and confirmation.',
    icon: 'key-round',
  },
]

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    number: '01',
    id: 'apply',
    shortTitle: 'Apply',
    title: 'Submit Your Application',
    summary:
      'Create an account and provide customer, employment, and identity document details online.',
    icon: 'clipboard-list',
    note: 'Complete every required field accurately so eligibility evaluation runs smoothly.',
  },
  {
    number: '02',
    id: 'evaluate',
    shortTitle: 'Evaluate',
    title: 'Retrieve or Calculate Credit Score',
    summary:
      'The system first checks for an existing credit score. If none exists, it applies the demonstration rules below.',
    icon: 'gauge',
    note: 'These rules are for hackathon demonstration purposes only and do not reflect real-world bank scoring models.',
  },
  {
    number: '03',
    id: 'decide',
    shortTitle: 'Decide',
    title: 'Application Decision & Allocation',
    summary:
      'Based on the evaluated score, the platform approves a card category, rejects the application, or requests additional documents.',
    icon: 'badge-check',
    note: 'Final card allocation depends on eligibility evaluation and cannot be manually selected.',
  },
  {
    number: '04',
    id: 'activate',
    shortTitle: 'Activate',
    title: 'First-Time PIN Setup',
    summary:
      'Approved customers receive generated card credentials and activate their card online by verifying identity details.',
    icon: 'key-round',
    note: 'First-time PIN setup and subsequent PIN changes are recorded in an audit trail.',
  },
]

export const APPLY_FIELDS = [
  { label: 'Personal details', detail: 'Applicant profile & contact info' },
  { label: 'Employment details', detail: 'Employment status & annual salary' },
  { label: 'Identity document type', detail: 'Selected ID document category' },
  { label: 'Identity document number', detail: 'Reference number for validation' },
]

export const SCORE_RULES: ScoreRule[] = [
  {
    score: 500,
    condition: 'Annual salary above $200,000',
    outcome: 'Platinum – $40,000',
    tier: 'Platinum',
  },
  {
    score: 300,
    condition: 'Already holds 2+ credit cards',
    outcome: 'Gold – $20,000',
    tier: 'Gold',
  },
  {
    score: 150,
    condition: 'Annual salary $50,000 – $200,000',
    outcome: 'Visa – $10,000',
    tier: 'Visa',
  },
  {
    score: 50,
    condition: 'Annual salary below $50,000',
    outcome: 'Additional documents required',
    tier: 'Review',
  },
]

export const APPLICATION_STATUSES: ApplicationStatusItem[] = [
  {
    id: 'approved',
    title: 'Approved',
    description: 'Eligible card category and illustrative credit limit assigned.',
    tone: 'success',
  },
  {
    id: 'rejected',
    title: 'Rejected',
    description: 'Application decision communicated directly in the portal.',
    tone: 'danger',
  },
  {
    id: 'additional-docs',
    title: 'Additional Documents Required',
    description: 'Triggered for score 50 when further documentation is needed.',
    tone: 'warning',
  },
]

export const SECURITY_CONTROLS: SecurityControl[] = [
  {
    id: 'id-verify',
    label: 'Identity verification',
    detail: 'Match issued card number with submitted ID document details.',
  },
  {
    id: 'pin-create',
    label: 'First-time PIN setup',
    detail: 'Set your initial card PIN inside the digital activation step.',
  },
  {
    id: 'pin-confirm',
    label: 'PIN confirmation',
    detail: 'Re-enter your chosen PIN to confirm accuracy before saving.',
  },
  {
    id: 'audit-trail',
    label: 'PIN change audit trail',
    detail: 'Every PIN update event is logged for traceability.',
  },
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-apply',
    question: 'How do I apply for a credit card?',
    answer:
      'Create a Bank Zenith account and submit the digital application form with your personal details, employment details, identity document type, and identity document number.',
  },
  {
    id: 'faq-score',
    question: 'How is my credit score calculated?',
    answer:
      'The system first checks for an existing credit score. If none exists, it calculates one using the demo rules: 500 for annual salary above $200,000, 300 if you hold two or more credit cards, 150 for annual salary between $50,000 and $200,000, and 50 for annual salary below $50,000.',
  },
  {
    id: 'faq-after-submit',
    question: 'What happens after I submit my application?',
    answer:
      'Your submission enters the credit evaluation stage. Based on the resulting score, your application status becomes Approved, Rejected, or Additional Documents Required.',
  },
  {
    id: 'faq-additional-docs',
    question: 'What happens if additional documents are requested?',
    answer:
      'Applications evaluated under score category 50 receive the Additional Documents Required status so supporting documentation can be provided for further review.',
  },
  {
    id: 'faq-card-category',
    question: 'How is my card category determined?',
    answer:
      'Card tier and illustrative limit come directly from your evaluated score: 500 for Platinum ($40,000), 300 for Gold ($20,000), and 150 for Visa ($10,000). Cards cannot be manually selected or guaranteed.',
  },
  {
    id: 'faq-activate',
    question: 'How do I activate my credit card?',
    answer:
      'Approved applicants receive generated card credentials and activate their card online by validating their card number and identity information during first-time PIN setup.',
  },
  {
    id: 'faq-pin-change',
    question: 'How do I change my first-time PIN?',
    answer:
      'Verify your card number and identity details, enter your chosen PIN, and re-enter it for confirmation. Each PIN change is recorded in the platform audit trail.',
  },
]
