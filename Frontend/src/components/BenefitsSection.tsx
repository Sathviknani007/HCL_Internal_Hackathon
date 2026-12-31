import lifestyleImg from '../assets/digital-banking-lifestyle.jpg'
import { BENEFITS } from '../data/landingData.ts'
import { useScrollReveal } from '../hooks/useScrollReveal.ts'

export function BenefitsSection() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>()

  return (
    <section
      id="benefits"
      ref={ref}
      className="relative overflow-hidden border-b border-white/10 bg-[#0F1B2D] py-20 text-white sm:py-24"
    >
      <div
        className="animate-glow-roam pointer-events-none absolute top-[15%] right-[-8%] h-[380px] w-[520px] rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(232,99,26,0.2) 0%, rgba(15,27,45,0) 70%)',
        }}
        aria-hidden="true"
      />

      <div
        className="scroll-reveal relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        data-visible={isVisible}
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-3 text-[11px] font-semibold tracking-[0.2em] text-white/55 uppercase">
          <span>03 — Benefits</span>
          <span className="font-light text-white/40" aria-hidden="true">
            +
          </span>
        </div>

        <h2 className="mt-8 text-[clamp(2.2rem,5.4vw,4.2rem)] leading-[0.9] font-extrabold tracking-[-0.045em] text-white uppercase">
          <span className="converge-left block">Built For</span>
          <span className="converge-right block text-white/90">
            Clarity <span className="text-[#E8631A]">Online.</span>
          </span>
        </h2>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="animate-drift-diag lg:col-span-5">
            <div className="media-frame aspect-[4/3] overflow-hidden rounded-xl border border-white/15 bg-[#0B1422]">
              <img
                src={lifestyleImg}
                alt="Customer paying with a contactless credit card at a sunlit café counter"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <dl className="divide-y divide-white/12 border-t border-b border-white/12">
              {BENEFITS.map((benefit, idx) => (
                <div
                  key={benefit.id}
                  className="stagger-item grid gap-1.5 py-5 sm:grid-cols-12 sm:items-baseline"
                >
                  <dt className="flex items-baseline gap-3 text-base font-bold text-white sm:col-span-5">
                    <span className="tabular-nums text-xs font-semibold text-[#E8631A]">
                      0{idx + 1}
                    </span>
                    {benefit.title}
                  </dt>
                  <dd className="text-sm leading-relaxed text-white/60 sm:col-span-7">
                    {benefit.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
