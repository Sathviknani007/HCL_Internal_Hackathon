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
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E7EB] pb-5">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[#0F1B2D]">
              Audit log
            </h1>
            <p className="mt-1 text-sm text-[#525F72]">
              Chronological record of submissions, score updates, card issuance,
              and PIN changes.
            </p>
          </div>
          <span className="tabular-nums text-xs font-medium text-[#525F72]">
            {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {/* Minimal underline filter bar */}
        <div className="flex gap-5 overflow-x-auto border-b border-[#E5E7EB]">
          {FILTERS.map((item) => {
            const active = filter === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`relative shrink-0 py-3 text-xs transition-colors ${
                  active
                    ? 'font-bold text-[#0F1B2D]'
                    : 'font-medium text-[#525F72] hover:text-[#0F1B2D]'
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
            <p className="text-sm font-semibold text-[#0F1B2D]">
              No audit records yet
            </p>
            <p className="mt-1 text-xs text-[#525F72]">
              Submit an application or update a card PIN to generate entries.
            </p>
            <Link
              to="/apply"
              className="mt-4 inline-flex rounded-md bg-[#E8631A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C95212]"
            >
              Start application
            </Link>
          </div>
        ) : (
          <div className="mt-2 overflow-x-auto rounded-xl bg-white ring-1 ring-[#E5E7EB]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] text-[#525F72]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Event</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Card</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Reference</th>
                  <th className="px-5 py-3 text-right font-semibold">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F3]">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#F7F7F5]/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0F1B2D]">
                        {entry.event}
                      </p>
                      <p className="mt-0.5 text-[#525F72]">{entry.detail}</p>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#525F72]">
                      {entry.category}
                    </td>
                    <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-[#525F72]">
                      {entry.maskedCard ?? '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F1B2D]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            entry.status === 'SUCCESS'
                              ? 'bg-[#0E7A4D]'
                              : entry.status === 'WARNING'
                                ? 'bg-[#D97706]'
                                : 'bg-[#64748B]'
                          }`}
                        />
                        {entry.status}
                      </span>
                    </td>
                    <td className="tabular-nums whitespace-nowrap px-5 py-3.5 font-mono text-[#525F72]">
                      {entry.id}
                    </td>
                    <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-right text-[#525F72]">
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
