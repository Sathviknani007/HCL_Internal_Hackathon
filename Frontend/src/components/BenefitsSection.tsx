import { FileText, Gauge, KeyRound, ShieldCheck } from 'lucide-react'
import { BENEFITS, type BenefitItem } from '../data/landingData.ts'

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
  return (
    <section
      id="benefits"
      className="border-b border-[#E3E8EF] bg-[#F6F7F9] py-12 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#F36F21] uppercase">
              Benefits
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#17243A] sm:text-3xl">
              Banking Designed Around You.
            </h2>
          </div>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.id}
              className="group rounded-xl border border-[#E3E8EF] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F36F21]/40 hover:shadow-[var(--shadow-card)]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF4EC] text-[#F36F21] transition-colors group-hover:bg-[#F36F21] group-hover:text-white">
                {renderBenefitIcon(benefit.icon)}
              </div>
              <h3 className="mt-4 text-[15px] font-bold text-[#17243A]">
                {benefit.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#526074]">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
