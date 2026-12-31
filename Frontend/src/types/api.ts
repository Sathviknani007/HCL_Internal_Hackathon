export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface ErrorResponse {
  status: number;
  error: string;
  message: string;
  path: string;
  timestamp: string;
  validationErrors?: Record<string, string>;
}

export type Role = 'ROLE_USER' | 'ROLE_ADMIN';

export interface UserResponse {
  id: string;
  username: string;
  email: string;
  role: Role;
  enabled: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresInMs: number;
  user: UserResponse;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export type EmploymentType = 'SALARIED' | 'SELF_EMPLOYED' | 'BUSINESS' | 'STUDENT';
export type IdentityDocumentType = 'PAN' | 'PASSPORT' | 'NATIONAL_ID' | 'DRIVERS_LICENSE';
export type ApplicationStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'ADDITIONAL_DOCUMENTS_REQUIRED'
  | 'REJECTED';
export type CardTier = 'PLATINUM' | 'GOLD' | 'VISA';

export interface CreditCardApplicationRequest {
  fullName: string;
  dateOfBirth: string;
  phone: string;
  address: string;
  identityDocType: IdentityDocumentType;
  identityDocId: string;
  employmentType: EmploymentType;
  employerName: string;
  annualIncome: number;
  hasExistingCard: boolean;
  existingCardCount: number;
}

export interface CreditCardApplicationResponse {
  id: string;
  fullName: string;
  employmentType: EmploymentType;
  employerName: string;
  annualIncome: number;
  hasExistingCard: boolean;
  existingCardCount: number;
  evaluatedScore: number | null;
  status: ApplicationStatus;
  recommendedTier: CardTier | null;
  creditLimit: number | null;
  decisionNotes: string;
  createdAt: string;
}

export interface CreditCardResponse {
  id: string;
  applicationId: string;
  maskedCardNumber: string;
  lastFour: string;
  cardTier: CardTier;
  creditLimit: number;
  expiryMonthYear: string;
  status: 'ACTIVE' | 'LOCKED';
  initialPinSetupRequired: boolean;
  initialPinOneTime?: string;
  issuedAt: string;
}

export interface PinSetupRequest {
  cardNumber: string;
  initialPin: string;
  identityDocId: string;
  newPin: string;
  confirmNewPin: string;
}
