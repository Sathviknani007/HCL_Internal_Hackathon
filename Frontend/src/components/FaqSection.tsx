import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { FAQ_ITEMS } from '../data/landingData.ts'
import { useScrollReveal } from '../hooks/useScrollReveal.ts'

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null)
  const { ref, isVisible } = useScrollReveal<HTMLElement>()

  return (
    <section
      id="faqs"
      ref={ref}
      className="relative overflow-hidden border-b border-white/10 bg-[#0B1422] py-20 text-white sm:py-24"
    >
      <div
        className="scroll-reveal relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        data-visible={isVisible}
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-3 text-[11px] font-semibold tracking-[0.2em] text-white/55 uppercase">
          <span>04 — Questions</span>
          <span className="font-light text-white/40" aria-hidden="true">
            +
          </span>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-[clamp(2rem,4vw,3.1rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-white uppercase">
              <span className="converge-left block">Common</span>
              <span className="converge-right block text-[#E8631A]">
                Questions.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              Application rules, rating categories, card generation, and
              first-time PIN setup explained directly.
            </p>
          </div>

          <div className="divide-y divide-white/12 border-t border-b border-white/12 lg:col-span-8">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${item.id}`}
                    className="flex w-full items-center justify-between gap-4 py-4.5 text-left transition-colors hover:text-[#E8631A]"
                  >
                    <span className="text-[15px] font-semibold text-white">
                      {item.question}
                    </span>
                    {isOpen ? (
                      <Minus className="h-4 w-4 shrink-0 text-[#E8631A]" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-white/50" />
                    )}
                  </button>

                  <div
                    id={`faq-answer-${item.id}`}
                    className="accordion-content"
                    data-open={isOpen}
                  >
                    <div className="accordion-inner">
                      <p className="pr-8 pb-5 text-sm leading-relaxed text-white/65">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
