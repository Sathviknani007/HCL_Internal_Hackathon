import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Info, X } from 'lucide-react'
import { CREDIT_CARD_TIERS, type CreditCardTier } from '../data/landingData.ts'
import { useScrollReveal } from '../hooks/useScrollReveal.ts'
import { CreditCardVisual } from './CreditCardVisual.tsx'
import { useToast } from './ToastContext.tsx'

export function CardShowcaseSection() {
  const [selectedCard, setSelectedCard] = useState<CreditCardTier | null>(null)
  const { showToast } = useToast()
  const { ref, isVisible } = useScrollReveal<HTMLElement>()

  return (
    <section
      id="credit-cards"
      ref={ref}
      className="border-b border-[#E3E8EF] bg-[#F6F7F9] py-12 sm:py-14"
    >
      <div
        className="scroll-reveal mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
        data-visible={isVisible}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#F36F21] uppercase">
              Available Credit Cards
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#17243A] sm:text-3xl">
              Find the Card That Fits Your Evaluation.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#526074]">
            Final card tier and illustrative limit depend on your evaluated
            credit score.
          </p>
        </div>

        {/* Clean responsive grid: 1 col mobile, 2 col tablet, 3 col desktop */}
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CREDIT_CARD_TIERS.map((card) => (
            <article
              key={card.id}
              className="stagger-item group flex flex-col rounded-2xl border border-[#E3E8EF] bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#17243A]/20 hover:shadow-[var(--shadow-card-hover)]"
            >
              <CreditCardVisual
                variant={card.id}
                maskedNumber={card.maskedNumber}
                cardholderLabel={card.cardholderPlaceholder}
                tierLabel={card.networkLabel}
                compact
                interactive
              />

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <h3 className="text-lg font-extrabold tracking-[0.03em] text-[#17243A]">
                  {card.name}
                </h3>
                <span className="tabular-nums rounded-md bg-[#F6F7F9] px-2.5 py-1 text-[11px] font-bold text-[#17243A]">
                  Score {card.scoreCategory}
                </span>
              </div>

              <div className="mt-3 rounded-xl border border-[#E3E8EF] bg-[#F6F7F9] px-3.5 py-2.5">
                <p className="text-[10.5px] font-semibold tracking-[0.06em] text-[#526074] uppercase">
                  Illustrative Credit Limit
                </p>
                <p className="tabular-nums text-xl font-extrabold text-[#17243A]">
                  {card.creditLimit}
                </p>
              </div>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#526074]">
                {card.description}
              </p>

              <button
                type="button"
                onClick={() => setSelectedCard(card)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#17243A] bg-white px-4 py-2.5 text-sm font-semibold text-[#17243A] transition-colors hover:bg-[#17243A] hover:text-white"
              >
                Explore {card.name}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>

        <p className="mt-5 flex items-start gap-2 rounded-xl border border-[#F36F21]/25 bg-[#FFF4EC]/75 px-4 py-3 text-xs leading-relaxed text-[#202B3C] sm:items-center sm:text-sm">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21] sm:mt-0"
            aria-hidden="true"
          />
          <span>
            <strong className="font-bold text-[#17243A]">Note:</strong> Final
            card allocation depends on the application’s eligibility evaluation.
            Customers cannot directly select or guarantee a card category.
          </span>
        </p>
      </div>

      {/* Card details modal */}
      {selectedCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101A2B]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="card-modal-title"
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-[#E3E8EF] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedCard(null)}
              className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E3E8EF] text-[#526074] hover:bg-[#F6F7F9] hover:text-[#17243A]"
              aria-label="Close card details"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-[11px] font-bold tracking-[0.12em] text-[#F36F21] uppercase">
              Illustrative Category
            </p>
            <h3
              id="card-modal-title"
              className="mt-0.5 text-xl font-extrabold text-[#17243A]"
            >
              {selectedCard.displayLabel}
            </h3>

            <div className="mt-4">
              <CreditCardVisual
                variant={selectedCard.id}
                maskedNumber={selectedCard.maskedNumber}
                cardholderLabel={selectedCard.cardholderPlaceholder}
                tierLabel={selectedCard.networkLabel}
                compact
              />
            </div>

            <ul className="mt-4 space-y-2">
              {selectedCard.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm text-[#202B3C]"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex gap-2.5">
              <Link
                to="/signup"
                onClick={() => {
                  setSelectedCard(null)
                  showToast('Continuing to account signup.', 'info')
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#F36F21] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D95E16]"
              >
                Apply Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="rounded-lg border border-[#E3E8EF] px-4 py-2.5 text-sm font-semibold text-[#17243A] hover:bg-[#F6F7F9]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
