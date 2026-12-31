import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  BadgeCheck,
  CreditCard,
  Gauge,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react'
import { authApi, getApiBaseUrl, maskSensitiveValue } from '../api/auth.ts'
import { BrandLogo } from '../components/BrandLogo.tsx'
import { useToast } from '../components/ToastContext.tsx'
import { useAuth } from '../context/AuthContext.tsx'

export function DashboardPage() {
  const navigate = useNavigate()
  const { user, refreshUser, logout } = useAuth()
  const { showToast } = useToast()

  const [healthStatus, setHealthStatus] = useState<'checking' | 'UP' | 'DOWN'>(
    'checking',
  )
  const [refreshingProfile, setRefreshingProfile] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await authApi.health()
        if (!cancelled) setHealthStatus(res.status === 'UP' ? 'UP' : 'DOWN')
      } catch {
        if (!cancelled) setHealthStatus('DOWN')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const handleRefreshProfile = async () => {
    setRefreshingProfile(true)
    const updated = await refreshUser()
    setRefreshingProfile(false)
    if (updated) {
      showToast('Profile synced from /api/v1/auth/me.', 'success')
    } else {
      showToast('Could not refresh profile. Session may have expired.', 'info')
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    showToast('Logged out successfully.', 'info')
    navigate('/login', { replace: true })
  }

  if (!user) return null

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F9]">
      <div className="h-[3px] w-full bg-[#17243A]" aria-hidden="true">
        <div className="h-full w-32 bg-[#F36F21]" />
      </div>

      {/* Dashboard navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E3E8EF] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="rounded-lg focus:outline-none">
            <BrandLogo size="sm" />
          </Link>

          <div className="flex items-center gap-2.5">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold sm:inline-flex ${
                healthStatus === 'UP'
                  ? 'border-[#0E7A4D]/25 bg-[#ECFDF5] text-[#0E7A4D]'
                  : healthStatus === 'DOWN'
                    ? 'border-[#B42318]/25 bg-[#FEF3F2] text-[#B42318]'
                    : 'border-[#E3E8EF] bg-[#F6F7F9] text-[#526074]'
              }`}
              title={`API: ${getApiBaseUrl()}`}
            >
              <Activity className="h-3 w-3" aria-hidden="true" />
              API {healthStatus === 'checking' ? '…' : healthStatus}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#17243A]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#17243A] transition-colors hover:border-[#17243A] hover:bg-[#F6F7F9] disabled:opacity-60 sm:text-sm"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome banner */}
        <section className="rounded-2xl bg-[#17243A] p-6 text-white shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#FFB380] uppercase">
                Authenticated Session
              </p>
              <h1 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
                Welcome, {user.firstName} {user.lastName}
              </h1>
              <p className="mt-1.5 text-sm text-slate-300">
                Your profile is verified and connected to the Bank Zenith Spring
                Boot backend.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <span className="tabular-nums rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-extrabold tracking-[0.06em]">
                {user.userId}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4ADE80]">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {user.enabled ? 'Account Active' : 'Disabled'} · {user.role}
              </span>
            </div>
          </div>
        </section>

        {/* Account summary (masked sensitive values per API guide) */}
        <section className="mt-6 rounded-2xl border border-[#E3E8EF] bg-white p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E8EF] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF4EC] text-[#F36F21]">
                <User className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-[#17243A]">
                  Customer Profile
                </h2>
                <p className="text-xs text-[#526074]">
                  Account and mobile numbers are masked for display privacy.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRefreshProfile}
              disabled={refreshingProfile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E8EF] px-3.5 py-2 text-xs font-semibold text-[#17243A] transition-colors hover:bg-[#F6F7F9] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshingProfile ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh from API
            </button>
          </div>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl bg-[#F6F7F9] p-4">
              <dt className="text-[11px] font-bold tracking-[0.06em] text-[#526074] uppercase">
                User ID
              </dt>
              <dd className="tabular-nums mt-1 text-sm font-bold text-[#17243A]">
                {user.userId}
              </dd>
            </div>
            <div className="rounded-xl bg-[#F6F7F9] p-4">
              <dt className="text-[11px] font-bold tracking-[0.06em] text-[#526074] uppercase">
                Email
              </dt>
              <dd className="mt-1 truncate text-sm font-bold text-[#17243A]">
                {user.email}
              </dd>
            </div>
            <div className="rounded-xl bg-[#F6F7F9] p-4">
              <dt className="text-[11px] font-bold tracking-[0.06em] text-[#526074] uppercase">
                Account Number (Masked)
              </dt>
              <dd className="tabular-nums mt-1 text-sm font-bold text-[#17243A]">
                {maskSensitiveValue(user.accountNumber, 4)}
              </dd>
            </div>
            <div className="rounded-xl bg-[#F6F7F9] p-4">
              <dt className="text-[11px] font-bold tracking-[0.06em] text-[#526074] uppercase">
                Mobile Number (Masked)
              </dt>
              <dd className="tabular-nums mt-1 text-sm font-bold text-[#17243A]">
                {maskSensitiveValue(user.mobileNumber, 4)}
              </dd>
            </div>
            <div className="rounded-xl bg-[#F6F7F9] p-4 sm:col-span-2">
              <dt className="text-[11px] font-bold tracking-[0.06em] text-[#526074] uppercase">
                Residential Address
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#17243A]">
                {user.address}
              </dd>
            </div>
          </dl>
        </section>

        {/* Upcoming card workflow endpoints */}
        <section className="mt-6">
          <h2 className="text-base font-extrabold text-[#17243A]">
            Credit Card Workflows (Backend APIs Pending)
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: CreditCard,
                title: 'Flow 1: Apply for Card',
                desc: 'Application submission API is planned next.',
              },
              {
                icon: Gauge,
                title: 'Flow 2: Credit Rating',
                desc: 'Score retrieval & calculation API is planned next.',
              },
              {
                icon: ShieldCheck,
                title: 'Flow 3: Card Decision',
                desc: 'Approval, limit & card generation API pending.',
              },
              {
                icon: KeyRound,
                title: 'Flow 4: First-Time PIN',
                desc: 'PIN update & audit log API pending.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-4"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F7F9] text-[#526074]">
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-bold text-[#17243A]">
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-[#526074]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E3E8EF] bg-white px-4 py-4 text-center text-[11px] text-[#526074]">
        Bank Zenith is a fictional banking application developed for educational
        and hackathon demonstration purposes.
      </footer>
    </div>
  )
}
