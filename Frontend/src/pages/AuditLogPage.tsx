import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PortalLayout } from '../components/PortalLayout.tsx'
import { useBanking, type AuditCategory } from '../context/BankingContext.tsx'

const FILTERS: Array<{ id: 'ALL' | AuditCategory; label: string }> = [
  { id: 'ALL', label: 'All' },
  { id: 'APPLICATION', label: 'Application' },
  { id: 'SCORE', label: 'Credit score' },
  { id: 'CARD', label: 'Card' },
  { id: 'PIN', label: 'PIN changes' },
]

export function AuditLogPage() {
  const { auditLog } = useBanking()
  const [filter, setFilter] = useState<'ALL' | AuditCategory>('ALL')

  const filtered =
    filter === 'ALL'
      ? auditLog
      : auditLog.filter((entry) => entry.category === filter)

  return (
    <PortalLayout>
      <div>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-5">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.2em] text-white/50 uppercase">
              Traceability
            </p>
            <h1 className="mt-1.5 text-[clamp(2rem,4vw,2.8rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-white uppercase">
              Audit <span className="text-[#E8631A]">Log.</span>
            </h1>
          </div>
          <span className="tabular-nums text-xs font-medium text-white/55">
            {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        <div className="flex gap-6 overflow-x-auto border-b border-white/15">
          {FILTERS.map((item) => {
            const active = filter === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`relative shrink-0 py-3.5 text-xs tracking-[0.06em] uppercase transition-colors ${
                  active
                    ? 'font-bold text-white'
                    : 'font-medium text-white/50 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute right-0 bottom-[-1px] left-0 h-[2px] bg-[#E8631A]" />
                )}
              </button>
            )
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-semibold text-white">No audit records yet</p>
            <p className="mt-1 text-xs text-white/55">
              Submit an application or update a card PIN to generate entries.
            </p>
            <Link
              to="/apply"
              className="mt-5 inline-flex rounded-md bg-[#E8631A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#C95212]"
            >
              Start application
            </Link>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-white/12 bg-[#0B1422]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/12 text-white/50 uppercase">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Event</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Card</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Reference</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-white">{entry.event}</p>
                      <p className="mt-0.5 text-white/55">{entry.detail}</p>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-white/65">
                      {entry.category}
                    </td>
                    <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-white/65">
                      {entry.maskedCard ?? '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            entry.status === 'SUCCESS'
                              ? 'bg-white'
                              : entry.status === 'WARNING'
                                ? 'bg-[#E8631A]'
                                : 'bg-white/45'
                          }`}
                        />
                        {entry.status}
                      </span>
                    </td>
                    <td className="tabular-nums whitespace-nowrap px-5 py-3.5 font-mono text-white/55">
                      {entry.id}
                    </td>
                    <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-right text-white/55">
                      {new Date(entry.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PortalLayout>
  )
}
