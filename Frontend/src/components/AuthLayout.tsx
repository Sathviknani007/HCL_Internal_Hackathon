import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import authVisual from '../assets/banking-auth-visual.jpg'
import { BrandLogo } from './BrandLogo.tsx'

interface AuthLayoutProps {
  title: string
  subtitle: string
  panelHeading: string
  panelDescription: string
  children: ReactNode
}

export function AuthLayout({
  title,
  subtitle,
  panelHeading,
  panelDescription,
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F9]">
      <div className="h-[3px] w-full bg-[#17243A]" aria-hidden="true">
        <div className="h-full w-32 bg-[#F36F21]" />
      </div>

      {/* Top compact header */}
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
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#17243A] transition-colors hover:text-[#F36F21] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Main split card */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid w-full overflow-hidden rounded-2xl border border-[#E3E8EF] bg-white shadow-[var(--shadow-card)] lg:grid-cols-12">
          {/* Left architectural visual panel (desktop) */}
          <aside className="relative hidden overflow-hidden bg-[#17243A] lg:col-span-5 lg:flex lg:flex-col lg:justify-end">
            <img
              src={authVisual}
              alt="Modern Bank Zenith workspace desk with card wallet and laptop"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#101A2B]/95 via-[#17243A]/60 to-[#17243A]/20"
              aria-hidden="true"
            />
            <div className="relative p-8 text-white">
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#FFB380] uppercase">
                Banking Beyond Boundaries
              </p>
              <h2 className="mt-2 text-2xl leading-snug font-extrabold text-white">
                {panelHeading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                {panelDescription}
              </p>
              <ul className="mt-5 space-y-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-[#F36F21]"
                    aria-hidden="true"
                  />
                  Digital credit card application workflow
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-[#F36F21]"
                    aria-hidden="true"
                  />
                  Server-generated User ID format (BZXXXXXX)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-[#F36F21]"
                    aria-hidden="true"
                  />
                  Clear validation and frontend demo preview
                </li>
              </ul>
            </div>
          </aside>

          {/* Right form area */}
          <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
            <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-[#17243A] sm:text-[28px]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#526074]">
              {subtitle}
            </p>
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E3E8EF] bg-white px-4 py-4 text-center text-[11px] text-[#526074]">
        Bank Zenith is a fictional banking application developed for educational
        and hackathon demonstration purposes.
      </footer>
    </div>
  )
}
