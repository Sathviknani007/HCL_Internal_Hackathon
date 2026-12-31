import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, FileCheck2, KeyRound } from 'lucide-react'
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
        className="pointer-events-none absolute top-0 right-0 h-full w-full bg-[radial-gradient(circle_at_78%_40%,rgba(243,111,33,0.08),transparent_46%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-0 bottom-0 hidden h-[68%] w-[38%] rounded-tl-[72px] bg-[#F6F7F9] lg:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-14 lg:min-h-[540px] lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-14">
        {/* Left copy */}
        <div className="lg:col-span-6">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-[#F36F21]/30 bg-[#FFF4EC] px-3 py-1 text-[11px] font-bold tracking-[0.08em] text-[#D95E16] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F36F21]" aria-hidden="true" />
            Banking Beyond Boundaries
          </div>

          <h1 className="animate-fade-up-delay-1 mt-5 text-[34px] leading-[1.12] font-extrabold tracking-[-0.025em] text-[#17243A] sm:text-[42px] lg:text-[46px]">
            Your Next Credit Card Journey Starts Here.
          </h1>

          <p className="animate-fade-up-delay-1 mt-4 max-w-lg text-[15.5px] leading-relaxed text-[#526074] sm:text-base">
            Discover your eligibility, explore credit card options and complete
            your application through one seamless digital experience.
          </p>

          <div className="animate-fade-up-delay-2 mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F36F21] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_18px_-8px_rgba(243,111,33,0.65)] transition-all hover:-translate-y-0.5 hover:bg-[#D95E16]"
            >
              Apply for a Credit Card
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#credit-cards"
              className="inline-flex items-center justify-center rounded-lg border border-[#17243A]/20 bg-white px-6 py-3 text-sm font-semibold text-[#17243A] transition-colors hover:border-[#17243A] hover:bg-[#F6F7F9]"
            >
              Explore Cards
            </a>
          </div>

          {/* Compact journey highlight strip */}
          <div className="animate-fade-up-delay-2 mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#E3E8EF] pt-5 text-xs font-semibold text-[#202B3C]">
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 className="h-3.5 w-3.5 text-[#F36F21]" aria-hidden="true" />
              4-Step Digital Journey
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#F36F21]" aria-hidden="true" />
              Rule-Based Eligibility
            </span>
            <span className="inline-flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-[#F36F21]" aria-hidden="true" />
              Online PIN Activation
            </span>
          </div>
        </div>

        {/* Right premium card visual */}
        <div className="relative mx-auto w-full max-w-[430px] lg:col-span-6 lg:mr-0 lg:ml-auto lg:max-w-[450px]">
          <div className="animate-card-enter relative">
            <div
              className="pointer-events-none absolute -top-4 -right-4 hidden h-full w-full rounded-2xl border border-[#17243A]/10 bg-[#17243A]/[0.03] sm:block"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-2.5 -left-2.5 h-16 w-16 rounded-bl-3xl border-b-[3px] border-l-[3px] border-[#F36F21]"
              aria-hidden="true"
            />

            <CreditCardVisual
              variant="hero"
              maskedNumber="4532  ••••  ••••  4829"
              cardholderLabel="BANK ZENITH MEMBER"
              tierLabel="ZENITH CREDIT"
              className="relative z-10 transition-transform duration-300 hover:-translate-y-1"
            />

            <div className="relative z-20 mt-4 flex items-center justify-between rounded-xl border border-[#E3E8EF] bg-white px-4 py-2.5 shadow-[var(--shadow-card)] sm:mx-4 sm:-mt-5">
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.06em] text-[#526074] uppercase">
                  Illustrative Tiers
                </p>
                <p className="text-xs font-bold text-[#17243A]">
                  Platinum · Gold · Visa
                </p>
              </div>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#F36F21] hover:text-[#D95E16]"
              >
                Learn More
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
