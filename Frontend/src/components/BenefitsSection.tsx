import { FileText, Gauge, KeyRound, ShieldCheck } from 'lucide-react'
import lifestyleImg from '../assets/digital-banking-lifestyle.jpg'
import { BENEFITS, type BenefitItem } from '../data/landingData.ts'
import { useScrollReveal } from '../hooks/useScrollReveal.ts'

function renderBenefitIcon(icon: BenefitItem['icon']) {
  switch (icon) {
    case 'file-text':
      return <FileText className="h-5 w-5" aria-hidden="true" />
    case 'gauge':
      return <Gauge className="h-5 w-5" aria-hidden="true" />
    case 'shield-check':
      return <ShieldCheck className="h-5 w-5" aria-hidden="true" />
    case 'key-round':
      return <KeyRound className="h-5 w-5" aria-hidden="true" />
  }
}

export function BenefitsSection() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>()

  return (
    <section
      id="benefits"
      ref={ref}
      className="border-b border-[#E3E8EF] bg-[#F6F7F9] py-12 sm:py-14"
    >
      <div
        className="scroll-reveal mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
        data-visible={isVisible}
      >
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial lifestyle photography */}
          <div className="lg:col-span-5">
            <div className="media-frame overflow-hidden rounded-2xl border border-[#E3E8EF] bg-white shadow-[var(--shadow-card)]">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={lifestyleImg}
                  alt="Customer making a contactless credit card payment at a modern café counter"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="flex items-center justify-between border-t border-[#E3E8EF] px-4 py-3 text-xs">
                <span className="font-bold text-[#17243A]">
                  Everyday Convenience
                </span>
                <span className="text-[#526074]">
                  Digital application to card activation
                </span>
              </div>
            </div>
          </div>

          {/* Right compact 2x2 benefits grid */}
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#F36F21] uppercase">
              Key Benefits
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#17243A] sm:text-3xl">
              Banking Designed Around You.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#526074]">
              A straightforward digital experience focused on clarity from
              application submission through first-time PIN setup.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {BENEFITS.map((benefit) => (
                <div
                  key={benefit.id}
                  className="stagger-item group rounded-xl border border-[#E3E8EF] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F36F21]/40 hover:shadow-[var(--shadow-card)]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF4EC] text-[#F36F21] transition-colors group-hover:bg-[#F36F21] group-hover:text-white">
                    {renderBenefitIcon(benefit.icon)}
                  </div>
                  <h3 className="mt-3.5 text-[15px] font-bold text-[#17243A]">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#526074]">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
