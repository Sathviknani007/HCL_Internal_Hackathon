import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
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
    <div className="flex min-h-screen flex-col bg-white lg:grid lg:grid-cols-12">
      {/* Left form column (high-contrast legible forms) */}
      <div className="flex flex-1 flex-col lg:col-span-7">
        <header className="flex h-16 items-center justify-between border-b border-[#E5E7EB] px-5 sm:px-10">
          <Link to="/" className="focus:outline-none">
            <BrandLogo size="sm" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.04em] text-[#525F72] uppercase transition-colors hover:text-[#0F1B2D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </Link>
        </header>

        <main className="animate-fade-up mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 py-10 sm:px-8">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2 text-[10.5px] font-semibold tracking-[0.2em] text-[#525F72] uppercase">
            <span>Bank Zenith</span>
            <span aria-hidden="true">+</span>
          </div>
          <h1 className="mt-5 text-[clamp(2rem,4vw,2.6rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-[#0F1B2D] uppercase">
            {title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#525F72]">
            {subtitle}
          </p>
          <div className="mt-7">{children}</div>
        </main>

        <footer className="border-t border-[#F0F1F3] px-5 py-4 text-center text-[11px] text-[#525F72]">
          Bank Zenith is a fictional banking application developed for
          educational and hackathon demonstration purposes.
        </footer>
      </div>

      {/* Right atmospheric editorial panel (matches revamped landing page) */}
      <aside className="relative hidden overflow-hidden bg-[#0F1B2D] lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <img
          src={authVisual}
          alt="Modern Bank Zenith workspace desk"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B1422] via-[#0F1B2D]/70 to-[#0F1B2D]/55"
          aria-hidden="true"
        />
        <div
          className="animate-glow-pulse pointer-events-none absolute top-[20%] left-[10%] h-[360px] w-[360px] rounded-full blur-[100px]"
          style={{
            background:
              'radial-gradient(circle, rgba(232,99,26,0.34) 0%, rgba(15,27,45,0) 70%)',
          }}
          aria-hidden="true"
        />

        <div className="relative flex items-center justify-between border-b border-white/15 px-10 py-6 text-[10.5px] font-semibold tracking-[0.2em] text-white/55 uppercase">
          <span>Banking Beyond Boundaries</span>
          <span className="font-light text-white/40" aria-hidden="true">
            +
          </span>
        </div>

        <div className="relative p-10 text-white">
          <h2 className="animate-converge-right text-[clamp(1.8rem,3vw,2.5rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-white uppercase">
            {panelHeading}
          </h2>
          <p className="animate-fade-up-delay-1 mt-4 max-w-sm text-sm leading-relaxed text-white/65">
            {panelDescription}
          </p>
          <div className="mt-8 border-t border-white/15 pt-4 text-[11px] font-medium tracking-[0.14em] text-[#E8631A] uppercase">
            Platinum 40K · Gold 20K · Visa 10K
          </div>
        </div>
      </aside>
    </div>
  )
}
