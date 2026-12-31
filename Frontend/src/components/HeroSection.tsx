import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { CREDIT_CARD_TIERS } from '../data/landingData.ts'
import { CreditCardVisual } from './CreditCardVisual.tsx'

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/10 bg-[#0F1B2D] text-white"
    >
      {/* Roaming ambient radial glow (existing orange only) */}
      <div
        className="animate-glow-pulse pointer-events-none absolute top-[12%] left-[18%] h-[440px] w-[620px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(232,99,26,0.34) 0%, rgba(15,27,45,0) 72%)',
        }}
        aria-hidden="true"
      />
      <div
        className="animate-glow-roam pointer-events-none absolute right-[-6%] bottom-[8%] h-[360px] w-[480px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(247,247,245,0.12) 0%, rgba(15,27,45,0) 70%)',
        }}
        aria-hidden="true"
      />

      {/* Minimalist floating crosshair registration markers */}
      <span
        className="animate-micro-bob pointer-events-none absolute top-14 left-8 hidden text-sm font-light text-white/35 md:block"
        aria-hidden="true"
      >
        +
      </span>
      <span
        className="animate-micro-bob pointer-events-none absolute top-28 right-14 hidden text-sm font-light text-[#E8631A]/70 md:block"
        style={{ animationDelay: '1.2s' }}
        aria-hidden="true"
      >
        +
      </span>

      <div className="relative mx-auto flex min-h-[calc(100svh-66px)] max-w-7xl flex-col justify-between px-4 pt-8 pb-8 sm:px-6 sm:pt-12 lg:px-8">
        {/* Top micro-meta row (inspired by reference top-right caption) */}
        <div className="animate-fade-up flex flex-wrap items-start justify-between gap-4">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-white/55 uppercase">
            00 — Digital Credit Platform
          </p>
          <p className="max-w-xs text-[11.5px] leading-relaxed font-medium tracking-[0.06em] text-white/65 uppercase sm:text-right">
            Apply online · Evaluate credit score · Generate card &amp; default
            PIN · Activate digitally
          </p>
        </div>

        {/* Centerpiece: Giant opposing-convergence display type interleaved with levitating Bank Zenith card */}
        <div className="relative my-8 flex flex-col items-center justify-center sm:my-10">
          {/* Top word behind card (slides from right) */}
          <h1 className="animate-converge-right relative z-10 w-full text-center text-[clamp(3.1rem,11.2vw,8.6rem)] leading-[0.86] font-extrabold tracking-[-0.052em] text-white uppercase select-none">
            CREDIT
          </h1>

          {/* Floating interactive Bank Zenith credit card layered between display words */}
          <div className="animate-levitate relative z-20 -my-5 w-[275px] sm:-my-9 sm:w-[370px] lg:-my-12 lg:w-[420px]">
            <CreditCardVisual
              variant="hero"
              maskedNumber="4532  ••••  ••••  4829"
              cardholderLabel="BANK ZENITH MEMBER"
              tierLabel="ZENITH"
              interactive
            />
          </div>

          {/* Bottom word in front of card edge (slides from left) */}
          <p
            className="animate-converge-left relative z-30 w-full text-center text-[clamp(3.1rem,11.2vw,8.6rem)] leading-[0.86] font-extrabold tracking-[-0.052em] text-white/95 uppercase select-none"
            aria-hidden="true"
          >
            RE<span className="text-[#E8631A]">IMAGINED</span>
          </p>
        </div>

        {/* Bottom row: Clear CTAs + hairline 3-tier ledger (instant first-view clarity) */}
        <div className="animate-fade-up-delay-2 border-t border-white/15 pt-6">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-5">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 rounded-md bg-[#E8631A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C95212]"
                >
                  Apply for a card
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#credit-cards"
                  className="text-sm font-semibold text-white/80 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-[#E8631A]"
                >
                  Compare tiers
                </a>
              </div>
            </div>

            <div className="grid divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-7">
              {CREDIT_CARD_TIERS.map((card, idx) => (
                <a
                  key={card.id}
                  href="#credit-cards"
                  className={`group flex items-baseline justify-between py-2.5 sm:py-0 ${
                    idx === 0
                      ? 'sm:pr-6'
                      : idx === 1
                        ? 'sm:px-6'
                        : 'sm:pl-6'
                  }`}
                >
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.12em] text-white/55 uppercase transition-colors group-hover:text-white">
                      {card.name}
                    </p>
                    <p className="tabular-nums mt-0.5 text-lg font-bold text-white">
                      {card.creditLimit}
                    </p>
                  </div>
                  <span className="tabular-nums text-[11px] font-semibold text-[#E8631A]">
                    {card.scoreCategory}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
