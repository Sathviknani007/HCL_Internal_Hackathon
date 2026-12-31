import { useState } from 'react'
import {
  BadgeCheck,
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
  const activeStep = WORKFLOW_STEPS[activeIndex]
  const progressPercent = ((activeIndex + 1) / WORKFLOW_STEPS.length) * 100

  return (
    <section
      id="how-it-works"
      className="border-b border-[#E3E8EF] bg-white py-12 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#F36F21] uppercase">
              How It Works
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#17243A] sm:text-3xl">
              Four Steps From Application to Activation.
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E3E8EF] text-[#17243A] transition-colors hover:bg-[#F6F7F9] disabled:opacity-40"
              aria-label="Previous step"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="tabular-nums min-w-[3.5rem] text-center text-xs font-bold text-[#526074]">
              {activeIndex + 1} / {WORKFLOW_STEPS.length}
            </span>
            <button
              type="button"
              disabled={activeIndex === WORKFLOW_STEPS.length - 1}
              onClick={() =>
                setActiveIndex((prev) =>
                  Math.min(WORKFLOW_STEPS.length - 1, prev + 1),
                )
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#17243A] text-white transition-colors hover:bg-[#223452] disabled:opacity-40"
              aria-label="Next step"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Compact horizontal stepper bar */}
        <div className="mt-6">
          <div className="mb-3 hidden h-1 w-full overflow-hidden rounded-full bg-[#E3E8EF] md:block" aria-hidden="true">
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
                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F36F21] ${
                    isActive
                      ? 'border-[#17243A] bg-[#17243A] text-white shadow-[var(--shadow-card)]'
                      : isPast
                        ? 'border-[#F36F21]/35 bg-[#FFF4EC]/50 text-[#17243A] hover:border-[#F36F21]'
                        : 'border-[#E3E8EF] bg-[#F6F7F9] text-[#17243A] hover:border-[#17243A]/30'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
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
                      Step {step.number}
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

        {/* Active stage detail panel */}
        <div
          id={`workflow-panel-${activeStep.id}`}
          role="tabpanel"
          className="mt-5 rounded-2xl border border-[#E3E8EF] bg-[#F6F7F9] p-5 sm:p-6"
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
                {activeStep.note}
              </p>
            </div>

            <div className="lg:col-span-7">
              {activeStep.id === 'apply' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {APPLY_FIELDS.map((field, idx) => (
                    <div
                      key={field.label}
                      className="rounded-xl border border-[#E3E8EF] bg-white p-4"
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
                <div className="grid gap-3 sm:grid-cols-2">
                  {SCORE_RULES.map((rule) => (
                    <div
                      key={rule.score}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#E3E8EF] bg-white p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#17243A]">
                          {rule.condition}
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#526074]">
                          {rule.outcome}
                        </p>
                      </div>
                      <span className="tabular-nums shrink-0 rounded-lg bg-[#17243A] px-2.5 py-1 text-sm font-extrabold text-white">
                        {rule.score}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeStep.id === 'decide' && (
                <div className="grid gap-3 sm:grid-cols-3">
                  {APPLICATION_STATUSES.map((status) => (
                    <div
                      key={status.id}
                      className="rounded-xl border border-[#E3E8EF] bg-white p-4"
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
                  {SECURITY_CONTROLS.map((ctrl) => (
                    <div
                      key={ctrl.id}
                      className="flex items-start gap-3 rounded-xl border border-[#E3E8EF] bg-white p-4"
                    >
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#17243A]">
                          {ctrl.label}
                        </p>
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

        {/* Compact score-rule quick strip so key hackathon rules remain visible even without clicking */}
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#E3E8EF] bg-white px-4 py-2.5 text-xs text-[#526074]">
          <span className="font-bold text-[#17243A]">Demo Score Rules:</span>
          <span className="tabular-nums rounded bg-[#F6F7F9] px-2 py-0.5 font-semibold text-[#17243A]">
            500: Salary &gt; $200k
          </span>
          <span className="tabular-nums rounded bg-[#F6F7F9] px-2 py-0.5 font-semibold text-[#17243A]">
            300: 2+ Cards
          </span>
          <span className="tabular-nums rounded bg-[#F6F7F9] px-2 py-0.5 font-semibold text-[#17243A]">
            150: $50k–$200k
          </span>
          <span className="tabular-nums rounded bg-[#FFFAEB] px-2 py-0.5 font-semibold text-[#B54708]">
            50: &lt; $50k (Docs Req.)
          </span>
          <button
            type="button"
            onClick={() => setActiveIndex(1)}
            className="ml-auto font-bold text-[#F36F21] hover:text-[#D95E16]"
          >
            View Details
          </button>
        </div>
      </div>
    </section>
  )
}
