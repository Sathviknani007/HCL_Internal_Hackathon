import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Info, X } from 'lucide-react'
import { CREDIT_CARD_TIERS, type CreditCardTier } from '../data/landingData.ts'
import { CreditCardVisual } from './CreditCardVisual.tsx'
import { useToast } from './ToastContext.tsx'

export function CardShowcaseSection() {
  const [selectedCard, setSelectedCard] = useState<CreditCardTier | null>(null)
  const { showToast } = useToast()

  const handleOpenDetails = (card: CreditCardTier) => {
    setSelectedCard(card)
  }

  return (
    <section
      id="credit-cards"
      className="border-b border-[#E3E8EF] bg-[#F6F7F9] py-12 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#F36F21] uppercase">
              Credit Cards
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#17243A] sm:text-3xl">
              Three Card Categories. One Evaluation.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#526074]">
            Final card tier and limit depend on eligibility evaluation, not
            manual selection.
          </p>
        </div>

        {/* Desktop 3-column grid / Mobile horizontal snap carousel */}
        <div className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0">
          {CREDIT_CARD_TIERS.map((card) => (
            <article
              key={card.id}
              className="group flex w-[84%] shrink-0 snap-center flex-col rounded-2xl border border-[#E3E8EF] bg-white p-4 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#17243A]/20 hover:shadow-[var(--shadow-card-hover)] sm:w-[60%] md:w-auto md:p-5"
            >
              <CreditCardVisual
                variant={card.id}
                maskedNumber={card.maskedNumber}
                cardholderLabel={card.cardholderPlaceholder}
                tierLabel={card.networkLabel}
                compact
                className="transition-transform duration-300 group-hover:scale-[1.015]"
              />

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <h3 className="text-base font-extrabold tracking-[0.04em] text-[#17243A]">
                  {card.name}
                </h3>
                <span className="tabular-nums text-lg font-extrabold text-[#17243A]">
                  {card.creditLimit}
                </span>
              </div>

              <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#526074]">
                <span>{card.description}</span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E3E8EF] pt-3.5">
                <span className="tabular-nums rounded-md bg-[#F6F7F9] px-2.5 py-1 text-[11px] font-bold text-[#17243A]">
                  Score {card.scoreCategory}
                </span>
                <button
                  type="button"
                  onClick={() => handleOpenDetails(card)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#F36F21] transition-colors hover:text-[#D95E16]"
                >
                  Learn More
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-[#526074] md:justify-start md:text-left">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#F36F21]" aria-hidden="true" />
          <span>
            Illustrative credit limits shown above. Card assignment is
            determined solely after application evaluation.
          </span>
        </p>
      </div>

      {/* Card detail modal */}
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
                  showToast('Opening account registration placeholder.', 'info')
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
