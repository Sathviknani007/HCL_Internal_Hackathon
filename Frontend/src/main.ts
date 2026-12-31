import './style.css';
import {
  checkBackendHealth,
  evaluateApplicationLocally,
  fetchCurrentUser,
  getApiBaseUrl,
  issueCardLocally,
  loadSession,
  loginUser,
  logoutUser,
  registerUser,
  saveSession,
  validatePinSetup,
} from './services/apiClient.ts';
import type { SessionTokens } from './services/apiClient.ts';
import type {
  CreditCardApplicationRequest,
  CreditCardApplicationResponse,
  CreditCardResponse,
  EmploymentType,
  IdentityDocumentType,
} from './types/api.ts';

type ActiveTab = 'auth' | 'apply' | 'card' | 'audit';

interface AuditEntry {
  action: string;
  summary: string;
  timestamp: string;
}

interface AppState {
  activeTab: ActiveTab;
  backendOnline: boolean | null;
  session: SessionTokens | null;
  banner: { kind: 'success' | 'error' | 'info'; text: string } | null;
  application: CreditCardApplicationResponse | null;
  lastIdentityDocId: string;
  issuedCard: CreditCardResponse | null;
  rawCardNumber: string;
  pinConfigured: boolean;
  auditTrail: AuditEntry[];
}

const state: AppState = {
  activeTab: 'apply',
  backendOnline: null,
  session: loadSession(),
  banner: null,
  application: null,
  lastIdentityDocId: '',
  issuedCard: null,
  rawCardNumber: '',
  pinConfigured: false,
  auditTrail: [],
};

function addAudit(action: string, summary: string): void {
  state.auditTrail.unshift({
    action,
    summary,
    timestamp: new Date().toLocaleTimeString(),
  });
}

function setBanner(kind: 'success' | 'error' | 'info', text: string): void {
  state.banner = { kind, text };
  render();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderTopBar(): string {
  const healthBadge =
    state.backendOnline === null
      ? '<span class="pill">Checking API...</span>'
      : state.backendOnline
        ? '<span class="pill ok">Backend API: UP</span>'
        : '<span class="pill warn">Backend Offline (Local Simulation Active)</span>';

  const userBadge = state.session
    ? `<span class="pill ok">Signed in: ${escapeHtml(state.session.user.username)}</span>`
    : '<span class="pill">Guest Mode</span>';

  return `
    <header class="topbar">
      <div class="brand">
        <h1>Credit Card Application Portal</h1>
        <p>API Target: <span class="mono">${escapeHtml(getApiBaseUrl())}</span></p>
      </div>
      <div class="status-bar">
        ${healthBadge}
        ${userBadge}
        <button class="btn secondary" id="btn-check-health" type="button">Ping /health</button>
      </div>
    </header>
  `;
}

function renderTabs(): string {
  const tabs: Array<{ id: ActiveTab; label: string }> = [
    { id: 'auth', label: '1. Account & Auth' },
    { id: 'apply', label: '2. New Application & Score' },
    { id: 'card', label: '3. Card & First-Time PIN' },
    { id: 'audit', label: `4. Audit Log (${state.auditTrail.length})` },
  ];

  return `
    <nav class="tabs" aria-label="Portal sections">
      ${tabs
        .map(
          (t) =>
            `<button class="tab-btn ${state.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}" type="button">${t.label}</button>`
        )
        .join('')}
    </nav>
  `;
}

function renderAuthTab(): string {
  if (state.session) {
    const { user } = state.session;
    return `
      <div class="card">
        <h2>Authenticated Session</h2>
        <p>Connected to Spring Boot JWT Auth (<span class="mono">/api/v1/auth/me</span>).</p>
        <div class="form-grid">
          <div class="field"><label>Username</label><div>${escapeHtml(user.username)}</div></div>
          <div class="field"><label>Email</label><div>${escapeHtml(user.email)}</div></div>
          <div class="field"><label>Role</label><div class="mono">${escapeHtml(user.role)}</div></div>
        </div>
        <div class="actions-row">
          <button class="btn secondary" id="btn-refresh-me" type="button">Verify /auth/me</button>
          <button class="btn" id="btn-logout" type="button">Sign Out</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="grid-2">
      <form class="card" id="form-login">
        <h2>Sign In</h2>
        <p>Authenticates against <span class="mono">POST /api/v1/auth/login</span>.</p>
        <div class="form-grid">
          <div class="field full">
            <label for="login-email">Email</label>
            <input id="login-email" name="email" type="email" required placeholder="user@example.com" />
          </div>
          <div class="field full">
            <label for="login-password">Password</label>
            <input id="login-password" name="password" type="password" required minlength="8" />
          </div>
        </div>
        <div class="actions-row">
          <button class="btn" type="submit">Sign In</button>
        </div>
      </form>

      <form class="card" id="form-register">
        <h2>Create Account</h2>
        <p>Registers via <span class="mono">POST /api/v1/auth/register</span>.</p>
        <div class="form-grid">
          <div class="field full">
            <label for="reg-username">Username</label>
            <input id="reg-username" name="username" type="text" required minlength="3" maxlength="50" />
          </div>
          <div class="field full">
            <label for="reg-email">Email</label>
            <input id="reg-email" name="email" type="email" required />
          </div>
          <div class="field full">
            <label for="reg-password">Password</label>
            <input id="reg-password" name="password" type="password" required minlength="8" />
          </div>
        </div>
        <div class="actions-row">
          <button class="btn" type="submit">Register</button>
        </div>
      </form>
    </div>
  `;
}

function renderApplicationTab(): string {
  const resultHtml = state.application
    ? `
      <div class="card">
        <h3>Credit Rating & Approval Decision</h3>
        <div class="banner ${state.application.status === 'APPROVED' ? 'success' : 'info'}">
          <strong>Status: ${escapeHtml(state.application.status)}</strong> — ${escapeHtml(state.application.decisionNotes)}
        </div>
        <div class="form-grid">
          <div class="field"><label>Application ID</label><div class="mono">${escapeHtml(state.application.id)}</div></div>
          <div class="field"><label>Evaluated Score</label><div><strong>${state.application.evaluatedScore ?? 'N/A'}</strong></div></div>
          <div class="field"><label>Card Tier</label><div>${state.application.recommendedTier ?? 'None'}</div></div>
          <div class="field"><label>Credit Limit</label><div>${state.application.creditLimit ? `$${state.application.creditLimit.toLocaleString()}` : 'N/A'}</div></div>
        </div>
        ${
          state.application.status === 'APPROVED' && !state.issuedCard
            ? `<div class="actions-row"><button class="btn" id="btn-issue-card" type="button">Generate Credit Card & Initial PIN</button></div>`
            : ''
        }
      </div>
    `
    : `
      <div class="card">
        <h3>Scoring & Tier Rules</h3>
        <ul class="audit-list">
          <li class="audit-item"><strong>Score 500:</strong> Approved — Platinum ($40,000 limit)</li>
          <li class="audit-item"><strong>Score 300:</strong> Approved — Gold ($20,000 limit)</li>
          <li class="audit-item"><strong>Score 150:</strong> Approved — Visa ($10,000 limit)</li>
          <li class="audit-item"><strong>Score 50:</strong> Additional Documents Required</li>
        </ul>
      </div>
    `;

  return `
    <div class="grid-2">
      <form class="card" id="form-application">
        <h2>New Credit Card Application</h2>
        <div class="form-grid">
          <div class="field">
            <label for="app-fullName">Full Name</label>
            <input id="app-fullName" name="fullName" required value="Aarav Mehta" />
          </div>
          <div class="field">
            <label for="app-dob">Date of Birth</label>
            <input id="app-dob" name="dateOfBirth" type="date" required value="1995-06-15" />
          </div>
          <div class="field">
            <label for="app-phone">Phone</label>
            <input id="app-phone" name="phone" required value="+91-9876543210" />
          </div>
          <div class="field">
            <label for="app-docType">Identity Document</label>
            <select id="app-docType" name="identityDocType">
              <option value="PAN">PAN</option>
              <option value="PASSPORT">Passport</option>
              <option value="NATIONAL_ID">National ID</option>
              <option value="DRIVERS_LICENSE">Driver's License</option>
            </select>
          </div>
          <div class="field">
            <label for="app-docId">Document ID</label>
            <input id="app-docId" name="identityDocId" required value="ABCDE1234F" />
          </div>
          <div class="field">
            <label for="app-empType">Employment Type</label>
            <select id="app-empType" name="employmentType">
              <option value="SALARIED">Salaried</option>
              <option value="SELF_EMPLOYED">Self Employed</option>
              <option value="BUSINESS">Business</option>
              <option value="STUDENT">Student</option>
            </select>
          </div>
          <div class="field">
            <label for="app-employer">Employer Name</label>
            <input id="app-employer" name="employerName" required value="HCLTech" />
          </div>
          <div class="field">
            <label for="app-income">Annual Income (USD)</label>
            <input id="app-income" name="annualIncome" type="number" min="0" step="1000" required value="125000" />
          </div>
          <div class="field">
            <label for="app-hasCard">Existing Credit Cards?</label>
            <select id="app-hasCard" name="hasExistingCard">
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </div>
          <div class="field">
            <label for="app-cardCount">Existing Card Count</label>
            <input id="app-cardCount" name="existingCardCount" type="number" min="0" max="20" value="0" />
          </div>
          <div class="field full">
            <label for="app-address">Residential Address</label>
            <input id="app-address" name="address" required value="100 Tech Park Road, Bengaluru" />
          </div>
        </div>
        <div class="actions-row">
          <button class="btn" type="submit">Submit & Evaluate Application</button>
        </div>
      </form>
      ${resultHtml}
    </div>
  `;
}

function renderCardTab(): string {
  if (!state.issuedCard) {
    return `
      <div class="card">
        <h2>No Credit Card Issued Yet</h2>
        <p>Submit an approved application in step 2 and generate a card to test first-time PIN setup.</p>
      </div>
    `;
  }

  const card = state.issuedCard;
  return `
    <div class="grid-2">
      <div class="card">
        <h2>Issued Credit Card</h2>
        <div class="virtual-card">
          <div class="tier-row">
            <span>${escapeHtml(card.cardTier)}</span>
            <span>LIMIT $${card.creditLimit.toLocaleString()}</span>
          </div>
          <div class="card-number">${escapeHtml(card.maskedCardNumber)}</div>
          <div class="meta-row">
            <span>EXP ${escapeHtml(card.expiryMonthYear)}</span>
            <span>STATUS: ${escapeHtml(card.status)}</span>
          </div>
        </div>
        ${
          !state.pinConfigured && card.initialPinOneTime
            ? `<div class="banner info">
                 <strong>One-Time Initial PIN:</strong> <span class="mono">${escapeHtml(card.initialPinOneTime)}</span><br/>
                 Full Card Number (copy for PIN setup): <span class="mono">${escapeHtml(state.rawCardNumber)}</span>
               </div>`
            : `<div class="banner success">First-time PIN setup completed. Initial PIN can no longer be reused.</div>`
        }
      </div>

      <form class="card" id="form-pin-setup">
        <h2>First-Time PIN Setup & Change</h2>
        <div class="form-grid">
          <div class="field full">
            <label for="pin-cardNumber">Card Number</label>
            <input id="pin-cardNumber" name="cardNumber" required placeholder="16-digit card number" value="${escapeHtml(state.rawCardNumber)}" />
          </div>
          <div class="field">
            <label for="pin-initial">Initial PIN</label>
            <input id="pin-initial" name="initialPin" type="password" maxlength="4" required />
          </div>
          <div class="field">
            <label for="pin-docId">Identity Document ID</label>
            <input id="pin-docId" name="identityDocId" required value="${escapeHtml(state.lastIdentityDocId)}" />
          </div>
          <div class="field">
            <label for="pin-new">New 4-Digit PIN</label>
            <input id="pin-new" name="newPin" type="password" maxlength="4" required />
          </div>
          <div class="field">
            <label for="pin-confirm">Confirm New PIN</label>
            <input id="pin-confirm" name="confirmNewPin" type="password" maxlength="4" required />
          </div>
        </div>
        <div class="actions-row">
          <button class="btn" type="submit" ${state.pinConfigured ? 'disabled' : ''}>Update PIN</button>
        </div>
      </form>
    </div>
  `;
}

function renderAuditTab(): string {
  const items = state.auditTrail.length
    ? state.auditTrail
        .map(
          (entry) => `
        <li class="audit-item">
          <strong>${escapeHtml(entry.action)}</strong> — ${escapeHtml(entry.summary)}
          <time>${escapeHtml(entry.timestamp)}</time>
        </li>`
        )
        .join('')
    : '<li class="audit-item">No audit events recorded in this session yet.</li>';

  return `
    <div class="card">
      <h2>Session Audit Trail (Redacted)</h2>
      <p>Passwords, PINs, tokens, and full card numbers are never written to audit entries.</p>
      <ul class="audit-list">${items}</ul>
    </div>
  `;
}

function render(): void {
  const root = document.querySelector<HTMLDivElement>('#app');
  if (!root) return;

  const bannerHtml = state.banner
    ? `<div class="banner ${state.banner.kind}">${escapeHtml(state.banner.text)}</div>`
    : '';

  let bodyHtml = '';
  if (state.activeTab === 'auth') bodyHtml = renderAuthTab();
  else if (state.activeTab === 'apply') bodyHtml = renderApplicationTab();
  else if (state.activeTab === 'card') bodyHtml = renderCardTab();
  else bodyHtml = renderAuditTab();

  root.innerHTML = `
    <main class="app-shell">
      ${renderTopBar()}
      ${renderTabs()}
      ${bannerHtml}
      ${bodyHtml}
    </main>
  `;

  bindEvents();
}

async function pingHealth(): Promise<void> {
  try {
    await checkBackendHealth();
    state.backendOnline = true;
  } catch {
    state.backendOnline = false;
  }
  render();
}

function bindEvents(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab as ActiveTab;
      state.banner = null;
      render();
    });
  });

  document.querySelector('#btn-check-health')?.addEventListener('click', () => {
    void pingHealth();
  });

  document.querySelector('#form-login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget as HTMLFormElement);
    try {
      const auth = await loginUser({
        email: String(form.get('email') ?? ''),
        password: String(form.get('password') ?? ''),
      });
      state.session = {
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
        user: auth.user,
      };
      saveSession(state.session);
      addAudit('USER_LOGGED_IN', `Authenticated ${auth.user.email}`);
      setBanner('success', `Welcome back, ${auth.user.username}!`);
    } catch (err) {
      setBanner('error', err instanceof Error ? err.message : 'Login failed');
    }
  });

  document.querySelector('#form-register')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget as HTMLFormElement);
    try {
      const auth = await registerUser({
        username: String(form.get('username') ?? ''),
        email: String(form.get('email') ?? ''),
        password: String(form.get('password') ?? ''),
      });
      state.session = {
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
        user: auth.user,
      };
      saveSession(state.session);
      addAudit('USER_REGISTERED', `Registered ${auth.user.email}`);
      setBanner('success', `Account created for ${auth.user.username}!`);
    } catch (err) {
      setBanner('error', err instanceof Error ? err.message : 'Registration failed');
    }
  });

  document.querySelector('#btn-refresh-me')?.addEventListener('click', async () => {
    if (!state.session) return;
    try {
      const user = await fetchCurrentUser(state.session.accessToken);
      state.session = { ...state.session, user };
      saveSession(state.session);
      setBanner('success', `Verified active JWT for ${user.email}`);
    } catch (err) {
      setBanner('error', err instanceof Error ? err.message : 'Verification failed');
    }
  });

  document.querySelector('#btn-logout')?.addEventListener('click', async () => {
    if (!state.session) return;
    try {
      await logoutUser(state.session.refreshToken);
    } catch {
      // Clear local session even if backend is offline
    }
    state.session = null;
    saveSession(null);
    setBanner('info', 'Signed out.');
  });

  document.querySelector('#form-application')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget as HTMLFormElement);
    const req: CreditCardApplicationRequest = {
      fullName: String(form.get('fullName') ?? '').trim(),
      dateOfBirth: String(form.get('dateOfBirth') ?? ''),
      phone: String(form.get('phone') ?? '').trim(),
      address: String(form.get('address') ?? '').trim(),
      identityDocType: String(form.get('identityDocType') ?? 'PAN') as IdentityDocumentType,
      identityDocId: String(form.get('identityDocId') ?? '').trim(),
      employmentType: String(form.get('employmentType') ?? 'SALARIED') as EmploymentType,
      employerName: String(form.get('employerName') ?? '').trim(),
      annualIncome: Number(form.get('annualIncome') ?? 0),
      hasExistingCard: form.get('hasExistingCard') === 'true',
      existingCardCount: Number(form.get('existingCardCount') ?? 0),
    };

    const evaluated = evaluateApplicationLocally(req);
    state.application = evaluated;
    state.lastIdentityDocId = req.identityDocId;
    state.issuedCard = null;
    state.rawCardNumber = '';
    state.pinConfigured = false;

    addAudit('APPLICATION_SUBMITTED', `Application ${evaluated.id} submitted for ${evaluated.fullName}`);
    addAudit(
      'CREDIT_SCORE_EVALUATED',
      `Score ${evaluated.evaluatedScore} -> ${evaluated.status}`
    );
    setBanner('info', `Application evaluated: ${evaluated.status}`);
  });

  document.querySelector('#btn-issue-card')?.addEventListener('click', () => {
    if (!state.application || state.application.status !== 'APPROVED') return;
    const issued = issueCardLocally(state.application);
    state.issuedCard = issued.card;
    state.rawCardNumber = issued.rawCardNumber;
    state.pinConfigured = false;
    state.activeTab = 'card';
    addAudit(
      'CREDIT_CARD_GENERATED',
      `Issued ${issued.card.cardTier} card ending in ${issued.card.lastFour}`
    );
    setBanner('success', `Card ending in ${issued.card.lastFour} issued. Complete first-time PIN setup.`);
  });

  document.querySelector('#form-pin-setup')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.issuedCard?.initialPinOneTime) return;
    const form = new FormData(e.currentTarget as HTMLFormElement);
    const error = validatePinSetup(
      {
        cardNumber: String(form.get('cardNumber') ?? ''),
        initialPin: String(form.get('initialPin') ?? ''),
        identityDocId: String(form.get('identityDocId') ?? ''),
        newPin: String(form.get('newPin') ?? ''),
        confirmNewPin: String(form.get('confirmNewPin') ?? ''),
      },
      state.rawCardNumber,
      state.issuedCard.initialPinOneTime,
      state.lastIdentityDocId
    );

    if (error) {
      setBanner('error', error);
      return;
    }

    state.pinConfigured = true;
    state.issuedCard = {
      ...state.issuedCard,
      initialPinSetupRequired: false,
      initialPinOneTime: undefined,
    };
    addAudit(
      'PIN_SETUP_COMPLETED',
      `First-time PIN updated for card ending in ${state.issuedCard.lastFour}`
    );
    setBanner('success', 'First-time PIN setup completed successfully.');
  });
}

render();
void pingHealth();
