import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileWarning,
  Gauge,
  KeyRound,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import {
  APPLICATION_STATUSES,
  APPLY_FIELDS,
  SCORE_RULES,
  SECURITY_CONTROLS,
  WORKFLOW_STEPS,
  type WorkflowStep,
} from '../data/landingData.ts'
import { useScrollReveal } from '../hooks/useScrollReveal.ts'

type SalaryBand = 'low' | 'mid' | 'high'

function renderStepIcon(icon: WorkflowStep['icon']) {
  switch (icon) {
    case 'clipboard-list':
      return <ClipboardList className="h-4 w-4" aria-hidden="true" />
    case 'gauge':
      return <Gauge className="h-4 w-4" aria-hidden="true" />
    case 'badge-check':
      return <BadgeCheck className="h-4 w-4" aria-hidden="true" />
    case 'key-round':
      return <KeyRound className="h-4 w-4" aria-hidden="true" />
  }
}

export function HowItWorksSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [hasTwoPlusCards, setHasTwoPlusCards] = useState(false)
  const [salaryBand, setSalaryBand] = useState<SalaryBand>('mid')

  const activeStep = WORKFLOW_STEPS[activeIndex]
  const progressPercent = ((activeIndex + 1) / WORKFLOW_STEPS.length) * 100
  const { ref, isVisible } = useScrollReveal<HTMLElement>()

  /* Matches exact Flow 2 & Flow 3 table from the Hackathon Problem Statement */
  const simulatedResult = useMemo(() => {
    if (hasTwoPlusCards) {
      return {
        score: 300,
        decision: 'Gold card',
        limit: '20,000 USD',
        reason: 'Already holds 2 or more credit cards',
        tone: 'gold' as const,
      }
    }
    if (salaryBand === 'high') {
      return {
        score: 500,
        decision: 'Platinum card',
        limit: '40,000 USD',
        reason: 'Annual salary greater than 200,000 USD',
        tone: 'platinum' as const,
      }
    }
    if (salaryBand === 'mid') {
      return {
        score: 150,
        decision: 'Visa card',
        limit: '10,000 USD',
        reason: 'Annual salary between 50,000 and 200,000 USD',
        tone: 'visa' as const,
      }
    }
    return {
      score: 50,
      decision: 'Request additional documents',
      limit: 'N/A',
      reason: 'Annual salary below 50,000 USD',
      tone: 'review' as const,
    }
  }, [hasTwoPlusCards, salaryBand])

  return (
    <section
      id="how-it-works"
      ref={ref}
      className="border-b border-[#E3E8EF] bg-white py-12 sm:py-14"
    >
      <div
        className="scroll-reveal mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
        data-visible={isVisible}
      >
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-[#F36F21] uppercase">
            How It Works
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#17243A] sm:text-3xl">
            Four Flows From Application to PIN Setup.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#526074]">
            Explore each hackathon workflow below — including an interactive
            credit score estimator inside Flow 2.
          </p>
        </div>

        {/* Horizontal 4-step selector */}
        <div className="mt-6">
          <div
            className="mb-3 hidden h-1.5 w-full overflow-hidden rounded-full bg-[#E3E8EF] md:block"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-[#F36F21] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div
            className="grid grid-cols-2 gap-2.5 md:grid-cols-4"
            role="tablist"
            aria-label="Application workflow stages"
          >
            {WORKFLOW_STEPS.map((step, index) => {
              const isActive = index === activeIndex
              const isPast = index < activeIndex
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`workflow-panel-${step.id}`}
                  onClick={() => setActiveIndex(index)}
                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F36F21] ${
                    isActive
                      ? 'border-[#17243A] bg-[#17243A] text-white shadow-[var(--shadow-card)]'
                      : isPast
                        ? 'border-[#F36F21]/35 bg-[#FFF4EC]/50 text-[#17243A] hover:border-[#F36F21]'
                        : 'border-[#E3E8EF] bg-[#F6F7F9] text-[#17243A] hover:-translate-y-0.5 hover:border-[#17243A]/30'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[#F36F21] text-white'
                        : isPast
                          ? 'bg-[#F36F21]/15 text-[#D95E16]'
                          : 'bg-white text-[#17243A]'
                    }`}
                  >
                    {renderStepIcon(step.icon)}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`tabular-nums text-[10px] font-bold tracking-[0.08em] uppercase ${
                        isActive ? 'text-[#FFB380]' : 'text-[#526074]'
                      }`}
                    >
                      Flow {index + 1}
                    </p>
                    <p className="truncate text-sm font-bold">
                      {step.shortTitle}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Active step panel (re-keyed for smooth entrance animation) */}
        <div
          key={activeStep.id}
          id={`workflow-panel-${activeStep.id}`}
          role="tabpanel"
          className="animate-panel-in mt-5 rounded-2xl border border-[#E3E8EF] bg-[#F6F7F9] p-5 sm:p-6"
        >
          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center rounded-md bg-[#FFF4EC] px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] text-[#D95E16] uppercase">
                Stage {activeStep.number} of 04
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-[#17243A]">
                {activeStep.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526074]">
                {activeStep.summary}
              </p>
              <p className="mt-4 border-l-[3px] border-[#F36F21] pl-3 text-xs leading-relaxed text-[#202B3C]">
                {activeStep.acceptance}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#17243A]/20 bg-white px-4 py-2 text-sm font-semibold text-[#17243A] transition-colors hover:bg-[#E3E8EF]/40 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={activeIndex === WORKFLOW_STEPS.length - 1}
                  onClick={() =>
                    setActiveIndex((prev) =>
                      Math.min(WORKFLOW_STEPS.length - 1, prev + 1),
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F36F21] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#D95E16] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next Flow
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              {activeStep.id === 'apply' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {APPLY_FIELDS.map((field, idx) => (
                    <div
                      key={field.label}
                      className="rounded-xl border border-[#E3E8EF] bg-white p-4 transition-all hover:border-[#F36F21]/35 hover:shadow-xs"
                    >
                      <p className="tabular-nums text-[11px] font-bold text-[#F36F21]">
                        0{idx + 1}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#17243A]">
                        {field.label}
                      </p>
                      <p className="mt-0.5 text-xs text-[#526074]">
                        {field.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeStep.id === 'evaluate' && (
                <div className="space-y-4">
                  {/* Interactive Demo Score Estimator */}
                  <div className="rounded-xl border border-[#17243A]/15 bg-white p-4 shadow-xs sm:p-5">
                    <div className="flex items-center gap-2 text-xs font-bold tracking-[0.06em] text-[#17243A] uppercase">
                      <Calculator className="h-4 w-4 text-[#F36F21]" aria-hidden="true" />
                      Try the Demo Score Rules
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="mb-1.5 text-[11px] font-semibold text-[#526074]">
                          Existing credit cards held
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setHasTwoPlusCards(false)}
                            className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                              !hasTwoPlusCards
                                ? 'border-[#17243A] bg-[#17243A] text-white'
                                : 'border-[#E3E8EF] bg-[#F6F7F9] text-[#17243A] hover:border-[#17243A]/30'
                            }`}
                          >
                            0–1 cards
                          </button>
                          <button
                            type="button"
                            onClick={() => setHasTwoPlusCards(true)}
                            className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                              hasTwoPlusCards
                                ? 'border-[#17243A] bg-[#17243A] text-white'
                                : 'border-[#E3E8EF] bg-[#F6F7F9] text-[#17243A] hover:border-[#17243A]/30'
                            }`}
                          >
                            2+ cards
                          </button>
                        </div>
                      </div>

                      <div>
                        <p className="mb-1.5 text-[11px] font-semibold text-[#526074]">
                          Annual salary (USD)
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'low' as const, label: '< 50k' },
                            { id: 'mid' as const, label: '50k–200k' },
                            { id: 'high' as const, label: '> 200k' },
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={hasTwoPlusCards}
                              onClick={() => setSalaryBand(opt.id)}
                              className={`rounded-lg border px-2 py-2 text-[11.5px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                                salaryBand === opt.id && !hasTwoPlusCards
                                  ? 'border-[#F36F21] bg-[#F36F21] text-white'
                                  : 'border-[#E3E8EF] bg-[#F6F7F9] text-[#17243A] hover:border-[#F36F21]/50'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Live animated result banner */}
                    <div
                      key={simulatedResult.score}
                      className="animate-pop mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#17243A] px-4 py-3 text-white"
                    >
                      <div>
                        <p className="text-[10.5px] font-semibold tracking-[0.08em] text-[#FFB380] uppercase">
                          Demo Result (if no existing score)
                        </p>
                        <p className="mt-0.5 text-sm font-bold">
                          {simulatedResult.decision}
                          {simulatedResult.limit !== 'N/A' && (
                            <span className="tabular-nums ml-1.5 font-semibold text-slate-300">
                              · {simulatedResult.limit}
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-300">
                          Rule: {simulatedResult.reason}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-semibold tracking-[0.08em] text-slate-300 uppercase">
                          Score
                        </p>
                        <p className="tabular-nums text-2xl font-extrabold text-white">
                          {simulatedResult.score}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Full PDF table summary */}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {SCORE_RULES.map((rule) => (
                      <div
                        key={rule.score}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#E3E8EF] bg-white px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-medium text-[#202B3C]">
                          {rule.condition}
                        </span>
                        <span className="tabular-nums shrink-0 rounded bg-[#F6F7F9] px-2 py-0.5 font-extrabold text-[#17243A]">
                          {rule.score}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeStep.id === 'decide' && (
                <div className="grid gap-3 sm:grid-cols-3">
                  {APPLICATION_STATUSES.map((status) => (
                    <div
                      key={status.id}
                      className="rounded-xl border border-[#E3E8EF] bg-white p-4 transition-all hover:shadow-xs"
                    >
                      <div
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                          status.tone === 'success'
                            ? 'bg-[#ECFDF5] text-[#0E7A4D]'
                            : status.tone === 'danger'
                              ? 'bg-[#FEF3F2] text-[#B42318]'
                              : 'bg-[#FFFAEB] text-[#B54708]'
                        }`}
                      >
                        {status.tone === 'success' ? (
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        ) : status.tone === 'danger' ? (
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <FileWarning className="h-4 w-4" aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-3 text-sm font-bold text-[#17243A]">
                        {status.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#526074]">
                        {status.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeStep.id === 'activate' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {SECURITY_CONTROLS.map((ctrl, idx) => (
                    <div
                      key={ctrl.id}
                      className={`flex items-start gap-3 rounded-xl border border-[#E3E8EF] bg-white p-4 transition-all hover:border-[#F36F21]/35 hover:shadow-xs ${
                        idx === SECURITY_CONTROLS.length - 1
                          ? 'sm:col-span-2'
                          : ''
                      }`}
                    >
                      <span className="tabular-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#17243A] text-[11px] font-bold text-white">
                        {ctrl.step}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <ShieldCheck
                            className="h-3.5 w-3.5 shrink-0 text-[#F36F21]"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-bold text-[#17243A]">
                            {ctrl.label}
                          </p>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#526074]">
                          {ctrl.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
