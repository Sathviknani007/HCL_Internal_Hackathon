import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FAQ_ITEMS } from '../data/landingData.ts'
import { useScrollReveal } from '../hooks/useScrollReveal.ts'

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null)
  const { ref, isVisible } = useScrollReveal<HTMLElement>()

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id))
  }

  return (
    <section
      id="faqs"
      ref={ref}
      className="border-b border-[#E3E8EF] bg-white py-12 sm:py-14"
    >
      <div
        className="scroll-reveal mx-auto max-w-4xl px-4 sm:px-6 lg:px-8"
        data-visible={isVisible}
      >
        <div className="text-center">
          <p className="text-[11px] font-bold tracking-[0.14em] text-[#F36F21] uppercase">
            FAQs
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#17243A] sm:text-3xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-7 divide-y divide-[#E3E8EF] overflow-hidden rounded-2xl border border-[#E3E8EF] bg-white">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F6F7F9]/75"
                >
                  <span className="text-sm font-bold text-[#17243A] sm:text-[15px]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#526074] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#F36F21]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <div
                  id={`faq-answer-${item.id}`}
                  className="accordion-content"
                  data-open={isOpen}
                >
                  <div className="accordion-inner">
                    <p className="px-5 pb-4 text-sm leading-relaxed text-[#526074]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
