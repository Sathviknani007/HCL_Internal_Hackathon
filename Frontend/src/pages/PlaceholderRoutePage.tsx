import { Link } from 'react-router-dom'
import { ArrowLeft, KeyRound, Lock, UserPlus } from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo.tsx'

interface PlaceholderRoutePageProps {
  title: string
  subtitle: string
  routePath: '/login' | '/signup' | '/forgot-password'
}

export function PlaceholderRoutePage({
  title,
  subtitle,
  routePath,
}: PlaceholderRoutePageProps) {
  const Icon =
    routePath === '/signup'
      ? UserPlus
      : routePath === '/forgot-password'
        ? KeyRound
        : Lock

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F9]">
      {/* Consistent top corporate stripe */}
      <div className="h-[3px] w-full bg-[#17243A]" aria-hidden="true">
        <div className="h-full w-32 bg-[#F36F21]" />
      </div>

      <header className="border-b border-[#E3E8EF] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F36F21]"
          >
            <BrandLogo size="sm" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#17243A] transition-colors hover:text-[#F36F21]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#E3E8EF] bg-white p-8 shadow-[var(--shadow-card)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF4EC] text-[#F36F21]">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-[#17243A]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#526074]">
            {subtitle}
          </p>

          <div className="mt-5 rounded-xl border border-[#E3E8EF] bg-[#F6F7F9] px-4 py-3 text-xs text-[#526074]">
            Route placeholder ready:{' '}
            <code className="font-mono font-semibold text-[#17243A]">
              {routePath}
            </code>
            . Authentication forms and backend integration will be added in the
            next phase.
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              to="/"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F36F21] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D95E16]"
            >
              Return to Landing Page
            </Link>

            <div className="mt-2 flex items-center justify-center gap-4 text-xs font-semibold text-[#526074]">
              {routePath !== '/login' && (
                <Link to="/login" className="hover:text-[#F36F21]">
                  Login
                </Link>
              )}
              {routePath !== '/signup' && (
                <Link to="/signup" className="hover:text-[#F36F21]">
                  Open Account
                </Link>
              )}
              {routePath !== '/forgot-password' && (
                <Link to="/forgot-password" className="hover:text-[#F36F21]">
                  Forgot Password
                </Link>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E3E8EF] bg-white py-4 text-center text-[11px] text-[#526074]">
        Bank Zenith is a fictional banking application developed for educational
        and hackathon demonstration purposes.
      </footer>
    </div>
  )
}
