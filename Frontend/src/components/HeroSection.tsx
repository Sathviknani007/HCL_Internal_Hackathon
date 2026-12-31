import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react'
import { CREDIT_CARD_TIERS } from '../data/landingData.ts'
import { CreditCardVisual } from './CreditCardVisual.tsx'

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-[#E3E8EF] bg-white"
    >
      <div
        className="hero-subtle-grid pointer-events-none absolute inset-0 opacity-65"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-0 right-0 h-full w-full bg-[radial-gradient(circle_at_78%_36%,rgba(243,111,33,0.08),transparent_48%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-0 bottom-0 hidden h-[72%] w-[40%] rounded-tl-[72px] bg-[#F6F7F9] lg:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-12">
        <div className="grid items-center gap-9 lg:grid-cols-12 lg:gap-8">
          {/* Left column: Clear value prop + actions */}
          <div className="lg:col-span-6">
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-[#F36F21]/30 bg-[#FFF4EC] px-3 py-1 text-[11px] font-bold tracking-[0.08em] text-[#D95E16] uppercase">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#F36F21]"
                aria-hidden="true"
              />
              Digital Credit Card Platform
            </div>

            <h1 className="animate-fade-up-delay-1 mt-4 text-[32px] leading-[1.13] font-extrabold tracking-[-0.025em] text-[#17243A] sm:text-[40px] lg:text-[46px]">
              Your Next Credit Card Journey Starts Here.
            </h1>

            <p className="animate-fade-up-delay-1 mt-3.5 max-w-lg text-[15px] leading-relaxed text-[#526074] sm:text-base">
              Bank Zenith lets you apply online, discover your credit score
              eligibility, receive a clear decision, and activate your card with
              first-time PIN setup.
            </p>

            <div className="animate-fade-up-delay-2 mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F36F21] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_18px_-8px_rgba(243,111,33,0.65)] transition-all hover:-translate-y-0.5 hover:bg-[#D95E16]"
              >
                Apply for a Credit Card
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#credit-cards"
                className="inline-flex items-center justify-center rounded-lg border border-[#17243A]/25 bg-white px-6 py-3 text-sm font-semibold text-[#17243A] transition-colors hover:border-[#17243A] hover:bg-[#F6F7F9]"
              >
                Explore Cards
              </a>
            </div>

            {/* Instant 4-step journey cue */}
            <div className="animate-fade-up-delay-2 mt-6 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs font-semibold text-[#202B3C]">
              <span className="text-[#526074]">How it works:</span>
              {['Apply', 'Evaluate', 'Decide', 'Activate'].map((label, idx) => (
                <span key={label} className="inline-flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#F6F7F9] px-2 py-0.5 text-[#17243A]">
                    <CheckCircle2
                      className="h-3 w-3 text-[#F36F21]"
                      aria-hidden="true"
                    />
                    {label}
                  </span>
                  {idx < 3 && (
                    <ChevronRight
                      className="h-3 w-3 text-[#526074]/70"
                      aria-hidden="true"
                    />
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Right column: Designed Bank Zenith credit card */}
          <div className="relative mx-auto w-full max-w-[430px] lg:col-span-6 lg:mr-0 lg:ml-auto lg:max-w-[450px]">
            <div className="animate-card-enter relative">
              <div
                className="pointer-events-none absolute -top-3.5 -right-3.5 hidden h-full w-full rounded-2xl border border-[#17243A]/10 bg-[#17243A]/[0.03] sm:block"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-2.5 -left-2.5 h-14 w-14 rounded-bl-3xl border-b-[3px] border-l-[3px] border-[#F36F21]"
                aria-hidden="true"
              />
              <CreditCardVisual
                variant="hero"
                maskedNumber="4532  ••••  ••••  4829"
                cardholderLabel="BANK ZENITH MEMBER"
                tierLabel="ZENITH CREDIT"
                interactive
                className="relative z-10"
              />
            </div>
          </div>
        </div>

        {/* First-view compact summary of available credit card categories */}
        <div className="animate-fade-up-delay-2 mt-8 grid gap-3 rounded-2xl border border-[#E3E8EF] bg-white p-3 shadow-[var(--shadow-card)] sm:grid-cols-3 sm:p-3.5">
          {CREDIT_CARD_TIERS.map((card) => (
            <a
              key={card.id}
              href="#credit-cards"
              className="group flex items-center justify-between gap-3 rounded-xl border border-transparent bg-[#F6F7F9] px-4 py-3 transition-colors hover:border-[#F36F21]/35 hover:bg-[#FFF4EC]/60"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-[0.08em] text-[#526074] uppercase">
                  {card.name}
                </p>
                <p className="tabular-nums mt-0.5 text-base font-extrabold text-[#17243A]">
                  {card.creditLimit}
                </p>
              </div>
              <div className="text-right">
                <span className="tabular-nums inline-block rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#17243A] shadow-2xs">
                  Score {card.scoreCategory}
                </span>
                <p className="mt-1 text-[10.5px] font-semibold text-[#F36F21] group-hover:underline">
                  View tier
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
