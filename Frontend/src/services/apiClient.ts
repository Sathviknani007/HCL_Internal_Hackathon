import type {
  ApiResponse,
  AuthResponse,
  CardTier,
  CreditCardApplicationRequest,
  CreditCardApplicationResponse,
  CreditCardResponse,
  ErrorResponse,
  LoginRequest,
  PinSetupRequest,
  RegisterRequest,
  UserResponse,
} from '../types/api.ts';

const DEFAULT_API_BASE = 'http://localhost:8080/api/v1';

export const getApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  return envUrl?.replace(/\/$/, '') || DEFAULT_API_BASE;
};

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  user: UserResponse;
}

const STORAGE_KEY = 'hackathon_cc_session';

export function loadSession(): SessionTokens | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SessionTokens) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: SessionTokens | null): void {
  if (!session) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });

  const payload = (await response.json()) as ApiResponse<T> | ErrorResponse;
  if (!response.ok) {
    const err = payload as ErrorResponse;
    const validationSummary = err.validationErrors
      ? Object.entries(err.validationErrors)
          .map(([field, msg]) => `${field}: ${msg}`)
          .join('; ')
      : '';
    throw new Error(validationSummary || err.message || `Request failed (${response.status})`);
  }

  return payload as ApiResponse<T>;
}

export async function checkBackendHealth(): Promise<{ status: string }> {
  const res = await requestJson<{ status: string }>('/health', { method: 'GET' });
  return res.data;
}

export async function registerUser(payload: RegisterRequest): Promise<AuthResponse> {
  const res = await requestJson<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function loginUser(payload: LoginRequest): Promise<AuthResponse> {
  const res = await requestJson<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function logoutUser(refreshToken: string): Promise<void> {
  await requestJson<null>('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
}

export async function fetchCurrentUser(accessToken: string): Promise<UserResponse> {
  const res = await requestJson<UserResponse>('/auth/me', { method: 'GET' }, accessToken);
  return res.data;
}

/**
 * Evaluates a credit score and card tier using the hackathon's documented scoring matrix:
 * - Score 500 -> PLATINUM ($40,000)
 * - Score 300 -> GOLD ($20,000)
 * - Score 150 -> VISA ($10,000)
 * - Score 50  -> ADDITIONAL_DOCUMENTS_REQUIRED
 */
export function evaluateApplicationLocally(
  req: CreditCardApplicationRequest
): CreditCardApplicationResponse {
  let score = 50;
  if (req.annualIncome >= 120000 && !req.hasExistingCard) {
    score = 500;
  } else if (req.annualIncome >= 75000 && req.existingCardCount <= 1) {
    score = 300;
  } else if (req.annualIncome >= 40000) {
    score = 150;
  }

  let status: CreditCardApplicationResponse['status'] = 'ADDITIONAL_DOCUMENTS_REQUIRED';
  let recommendedTier: CardTier | null = null;
  let creditLimit: number | null = null;
  let decisionNotes = 'Income/credit profile requires additional supporting documents.';

  if (score >= 500) {
    status = 'APPROVED';
    recommendedTier = 'PLATINUM';
    creditLimit = 40000;
    decisionNotes = 'Approved for Platinum tier with $40,000 credit limit.';
  } else if (score >= 300) {
    status = 'APPROVED';
    recommendedTier = 'GOLD';
    creditLimit = 20000;
    decisionNotes = 'Approved for Gold tier with $20,000 credit limit.';
  } else if (score >= 150) {
    status = 'APPROVED';
    recommendedTier = 'VISA';
    creditLimit = 10000;
    decisionNotes = 'Approved for Visa tier with $10,000 credit limit.';
  }

  return {
    id: crypto.randomUUID(),
    fullName: req.fullName,
    employmentType: req.employmentType,
    employerName: req.employerName,
    annualIncome: req.annualIncome,
    hasExistingCard: req.hasExistingCard,
    existingCardCount: req.existingCardCount,
    evaluatedScore: score,
    status,
    recommendedTier,
    creditLimit,
    decisionNotes,
    createdAt: new Date().toISOString(),
  };
}

export function generateLuhnCardNumber(tier: CardTier): string {
  const prefix = tier === 'PLATINUM' ? '4532' : tier === 'GOLD' ? '5412' : '4111';
  const digits: number[] = prefix.split('').map(Number);
  while (digits.length < 15) {
    digits.push(Math.floor(Math.random() * 10));
  }

  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let val = digits[digits.length - 1 - i];
    if (i % 2 === 0) {
      val *= 2;
      if (val > 9) val -= 9;
    }
    sum += val;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  digits.push(checkDigit);
  return digits.join('');
}

export function issueCardLocally(app: CreditCardApplicationResponse): {
  card: CreditCardResponse;
  rawCardNumber: string;
} {
  const tier = app.recommendedTier ?? 'VISA';
  const rawCardNumber = generateLuhnCardNumber(tier);
  const lastFour = rawCardNumber.slice(-4);
  const initialPin = String(Math.floor(1000 + Math.random() * 9000));
  const now = new Date();
  const expiryMonth = String(now.getMonth() + 1).padStart(2, '0');
  const expiryYear = String((now.getFullYear() + 4) % 100).padStart(2, '0');

  return {
    rawCardNumber,
    card: {
      id: crypto.randomUUID(),
      applicationId: app.id,
      maskedCardNumber: `**** **** **** ${lastFour}`,
      lastFour,
      cardTier: tier,
      creditLimit: app.creditLimit ?? 10000,
      expiryMonthYear: `${expiryMonth}/${expiryYear}`,
      status: 'ACTIVE',
      initialPinSetupRequired: true,
      initialPinOneTime: initialPin,
      issuedAt: now.toISOString(),
    },
  };
}

export function validatePinSetup(
  req: PinSetupRequest,
  expectedCardNumber: string,
  expectedInitialPin: string,
  expectedIdentityDocId: string
): string | null {
  const normalizedCard = req.cardNumber.replace(/\s+/g, '');
  if (normalizedCard !== expectedCardNumber) {
    return 'Card number does not match the issued card.';
  }
  if (req.initialPin !== expectedInitialPin) {
    return 'Initial PIN is incorrect.';
  }
  if (req.identityDocId.trim().toUpperCase() !== expectedIdentityDocId.trim().toUpperCase()) {
    return 'Identity document ID does not match the application record.';
  }
  if (!/^\d{4}$/.test(req.newPin)) {
    return 'New PIN must be exactly 4 digits.';
  }
  if (req.newPin !== req.confirmNewPin) {
    return 'New PIN and confirmation do not match.';
  }
  if (req.newPin === req.initialPin) {
    return 'New PIN cannot reuse the initial PIN.';
  }
  return null;
}
