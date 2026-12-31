import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { CREDIT_CARD_TIERS } from '../data/landingData.ts'
import { CreditCardVisual } from './CreditCardVisual.tsx'

const TICKER_ITEMS = [
  'PLATINUM · 40,000 USD',
  'GOLD · 20,000 USD',
  'VISA · 10,000 USD',
  'CREDIT RATING 500 · 300 · 150 · 50',
  'INSTANT CARD NUMBER & DEFAULT PIN',
  'AUDITED FIRST-TIME PIN CHANGE',
]

export function HeroSection() {
  const [scrollY, setScrollY] = useState(0)

  /* Immediate subtle scroll-scrubbed parallax right on the Hero */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const onScroll = () => {
      window.cancelAnimationFrame(raf)
      raf = window.requestAnimationFrame(() => {
        setScrollY(Math.min(500, window.scrollY))
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const drift = scrollY * 0.22

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/10 bg-[#0F1B2D] text-white"
    >
      {/* Prominent immediate ambient glows */}
      <div
        className="animate-glow-pulse pointer-events-none absolute top-[6%] left-[20%] h-[500px] w-[720px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(232,99,26,0.48) 0%, rgba(15,27,45,0) 68%)',
        }}
        aria-hidden="true"
      />
      <div
        className="animate-glow-roam pointer-events-none absolute right-[-6%] bottom-[12%] h-[380px] w-[500px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(247,247,245,0.16) 0%, rgba(15,27,45,0) 70%)',
        }}
        aria-hidden="true"
      />

      {/* Minimalist floating crosshair registration markers */}
      <span
        className="animate-micro-bob pointer-events-none absolute bottom-36 left-8 hidden text-sm font-light text-white/40 lg:block"
        aria-hidden="true"
      >
        +
      </span>
      <span
        className="animate-micro-bob pointer-events-none absolute top-24 right-10 hidden text-sm font-light text-[#E8631A]/80 md:block"
        style={{ animationDelay: '1.1s' }}
        aria-hidden="true"
      >
        +
      </span>

      <div className="relative mx-auto flex min-h-[calc(100svh-104px)] max-w-7xl flex-col justify-between px-4 pt-5 pb-5 sm:px-6 sm:pt-7 lg:px-8">
        {/* Top micro-meta row */}
        <div className="animate-fade-up flex flex-wrap items-start justify-between gap-4">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-white/55 uppercase">
            00 — Digital Credit Platform
          </p>
          <p className="max-w-xs text-[11px] leading-relaxed font-medium tracking-[0.06em] text-white/65 uppercase sm:text-right">
            Apply online · Rate score · Issue card &amp; default PIN · Activate
            digitally
          </p>
        </div>

        {/* Centerpiece: Giant opposing display words + floating card + live orbiting tier shards */}
        <div className="relative my-3 flex flex-col items-center justify-center sm:my-4">
          {/* Orbiting Hero Satellites (immediate first-view motion + scroll parting!) */}
          <div
            className="pointer-events-none absolute top-[18%] left-[4%] z-20 hidden transition-transform duration-150 lg:block xl:left-[8%]"
            style={{ transform: `translate(${-drift * 0.9}px, ${-drift * 0.4}px)` }}
            aria-hidden="true"
          >
            <div className="animate-orbit-a rounded-lg border border-white/20 bg-[#0B1422]/90 px-3.5 py-2 shadow-2xl backdrop-blur-sm">
              <p className="text-[9.5px] font-semibold tracking-[0.14em] text-white/50 uppercase">
                Platinum
              </p>
              <p className="tabular-nums text-sm font-extrabold text-white">
                40,000 USD
              </p>
            </div>
          </div>

          <div
            className="pointer-events-none absolute top-[14%] right-[4%] z-20 hidden transition-transform duration-150 lg:block xl:right-[8%]"
            style={{ transform: `translate(${drift * 0.9}px, ${-drift * 0.35}px)` }}
            aria-hidden="true"
          >
            <div className="animate-orbit-b rounded-lg border border-[#E8631A]/45 bg-[#0B1422]/90 px-3.5 py-2 shadow-2xl backdrop-blur-sm">
              <p className="text-[9.5px] font-semibold tracking-[0.14em] text-[#E8631A] uppercase">
                Top Score
              </p>
              <p className="tabular-nums text-sm font-extrabold text-white">
                500
              </p>
            </div>
          </div>

          <div
            className="pointer-events-none absolute bottom-[22%] left-[7%] z-20 hidden transition-transform duration-150 lg:block xl:left-[12%]"
            style={{ transform: `translate(${-drift * 0.7}px, ${drift * 0.35}px)` }}
            aria-hidden="true"
          >
            <div className="animate-orbit-c rounded-lg border border-[#E5E7EB]/70 bg-[#F7F7F5]/95 px-3.5 py-2 text-[#0F1B2D] shadow-2xl">
              <p className="text-[9.5px] font-bold tracking-[0.14em] text-[#525F72] uppercase">
                Gold Tier
              </p>
              <p className="tabular-nums text-sm font-extrabold">20,000 USD</p>
            </div>
          </div>

          <div
            className="pointer-events-none absolute right-[7%] bottom-[20%] z-20 hidden transition-transform duration-150 lg:block xl:right-[12%]"
            style={{ transform: `translate(${drift * 0.75}px, ${drift * 0.3}px)` }}
            aria-hidden="true"
          >
            <div className="animate-orbit-a rounded-lg border border-white/20 bg-[#0B1422]/90 px-3.5 py-2 shadow-2xl backdrop-blur-sm">
              <p className="text-[9.5px] font-semibold tracking-[0.14em] text-white/50 uppercase">
                Flow 4
              </p>
              <p className="text-sm font-extrabold text-[#E8631A]">
                PIN Verified
              </p>
            </div>
          </div>

          {/* Top headline word (slides in from right) */}
          <h1
            className="animate-converge-right relative z-10 w-full text-center text-[clamp(2.8rem,9.2vw,7rem)] leading-[0.86] font-extrabold tracking-[-0.052em] text-white uppercase select-none"
            style={{ transform: `translateX(${drift * 0.45}px)` }}
          >
            CREDIT
          </h1>

          {/* Levitating Bank Zenith card with one-time metallic sheen sweep + 3D tilt */}
          <div className="animate-levitate relative z-20 -my-1 w-[262px] sm:-my-2 sm:w-[320px] lg:-my-3 lg:w-[348px]">
            <div className="bz-sheen-once relative overflow-hidden rounded-2xl">
              <CreditCardVisual
                variant="hero"
                maskedNumber="4532  ••••  ••••  4829"
                cardholderLabel="BANK ZENITH MEMBER"
                tierLabel="ZENITH"
                compact
                interactive
              />
            </div>
          </div>

          {/* Bottom headline word (slides in from left) */}
          <p
            className="animate-converge-left relative z-30 w-full text-center text-[clamp(2.8rem,9.2vw,7rem)] leading-[0.86] font-extrabold tracking-[-0.052em] text-white/95 uppercase select-none"
            style={{ transform: `translateX(${-drift * 0.45}px)` }}
            aria-hidden="true"
          >
            RE<span className="text-[#E8631A]">IMAGINED</span>
          </p>
        </div>

        {/* Bottom row: Clear CTAs + hairline tier ledger */}
        <div className="animate-fade-up-delay-2 border-t border-white/15 pt-4">
          <div className="grid items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-5">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 rounded-md bg-[#E8631A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C95212]"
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
                  className={`group flex items-baseline justify-between py-2 sm:py-0 ${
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
                    <p className="tabular-nums mt-0.5 text-base font-bold text-white">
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

      {/* Continuous kinetic marquee strip visible right inside the initial fold */}
      <div
        className="bz-marquee relative overflow-hidden border-t border-white/10 bg-[#0B1422] py-2.5"
        aria-hidden="true"
      >
        <div className="bz-marquee-track items-center gap-10 pr-10 text-[11px] font-semibold tracking-[0.18em] text-white/65 uppercase">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex shrink-0 items-center gap-10">
              <span>{item}</span>
              <span className="text-[#E8631A]">+</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
