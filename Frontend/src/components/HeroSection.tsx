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
        className="animate-glow-pulse pointer-events-none absolute top-[6%] left-[22%] h-[480px] w-[680px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(232,99,26,0.44) 0%, rgba(15,27,45,0) 68%)',
        }}
        aria-hidden="true"
      />
      <div
        className="animate-glow-roam pointer-events-none absolute right-[-6%] bottom-[6%] h-[360px] w-[480px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(247,247,245,0.14) 0%, rgba(15,27,45,0) 70%)',
        }}
        aria-hidden="true"
      />

      {/* Minimalist floating crosshair registration markers (clear of text) */}
      <span
        className="animate-micro-bob pointer-events-none absolute bottom-32 left-10 hidden text-sm font-light text-white/35 lg:block"
        aria-hidden="true"
      >
        +
      </span>
      <span
        className="animate-micro-bob pointer-events-none absolute top-24 right-12 hidden text-sm font-light text-[#E8631A]/75 md:block"
        style={{ animationDelay: '1.2s' }}
        aria-hidden="true"
      >
        +
      </span>

      <div className="relative mx-auto flex min-h-[calc(100svh-66px)] max-w-7xl flex-col justify-between px-4 pt-5 pb-6 sm:px-6 sm:pt-7 lg:px-8">
        {/* Top micro-meta row */}
        <div className="animate-fade-up flex flex-wrap items-start justify-between gap-4">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-white/55 uppercase">
            00 — Digital Credit Platform
          </p>
          <p className="max-w-xs text-[11px] leading-relaxed font-medium tracking-[0.06em] text-white/65 uppercase sm:text-right">
            Apply online · Evaluate score · Issue card &amp; PIN · Activate
            digitally
          </p>
        </div>

        {/* Centerpiece: Giant opposing-convergence display type clearly framed around levitating Bank Zenith card */}
        <div className="relative my-3 flex flex-col items-center justify-center sm:my-4">
          {/* Top word cleanly readable above/behind card */}
          <h1 className="animate-converge-right relative z-10 w-full text-center text-[clamp(2.8rem,9.2vw,7rem)] leading-[0.86] font-extrabold tracking-[-0.052em] text-white uppercase select-none">
            CREDIT
          </h1>

          {/* Floating interactive Bank Zenith credit card with subtle overlap */}
          <div className="animate-levitate relative z-20 -my-1 w-[260px] sm:-my-2 sm:w-[320px] lg:-my-3 lg:w-[340px]">
            <CreditCardVisual
              variant="hero"
              maskedNumber="4532  ••••  ••••  4829"
              cardholderLabel="BANK ZENITH MEMBER"
              tierLabel="ZENITH"
              compact
              interactive
            />
          </div>

          {/* Bottom word cleanly readable below/in front of card */}
          <p
            className="animate-converge-left relative z-30 w-full text-center text-[clamp(2.8rem,9.2vw,7rem)] leading-[0.86] font-extrabold tracking-[-0.052em] text-white/95 uppercase select-none"
            aria-hidden="true"
          >
            RE<span className="text-[#E8631A]">IMAGINED</span>
          </p>
        </div>

        {/* Bottom row: Clear CTAs + hairline 3-tier ledger (fits above the fold at 1280×609) */}
        <div className="animate-fade-up-delay-2 border-t border-white/15 pt-4">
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
