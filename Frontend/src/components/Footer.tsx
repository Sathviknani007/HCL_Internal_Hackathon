import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone, X } from 'lucide-react'
import { CREDIT_CARD_TIERS, NAV_LINKS } from '../data/landingData.ts'
import { BrandLogo } from './BrandLogo.tsx'

type LegalDoc = 'privacy' | 'terms' | null

export function Footer() {
  const [legalModal, setLegalModal] = useState<LegalDoc>(null)

  return (
    <footer className="bg-[#101A2B] text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandLogo variant="dark" showTagline size="sm" />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">
              A digital credit card application experience designed for clarity,
              structure, and simple navigation.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-[0.1em] text-white uppercase">
              Navigation
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition-colors hover:text-[#F36F21]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/login"
                  className="transition-colors hover:text-[#F36F21]"
                >
                  Login
                </Link>
              </li>
              <li>
                <Link
                  to="/signup"
                  className="transition-colors hover:text-[#F36F21]"
                >
                  Get Started
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-[0.1em] text-white uppercase">
              Credit Cards
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              {CREDIT_CARD_TIERS.map((card) => (
                <li key={card.id}>
                  <a
                    href="#credit-cards"
                    className="flex items-center justify-between gap-2 transition-colors hover:text-[#F36F21]"
                  >
                    <span>{card.displayLabel}</span>
                    <span className="tabular-nums text-slate-400">
                      {card.creditLimit}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-[0.1em] text-white uppercase">
              Contact (Placeholder)
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#F36F21]" aria-hidden="true" />
                <span>support@bankzenith.example</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#F36F21]" aria-hidden="true" />
                <span>+1 (800) 000-0000 (Demo)</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F36F21]" aria-hidden="true" />
                <span>HCLTech Hackathon Demo Campus</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6">
          <p className="rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-center text-[11.5px] leading-relaxed text-slate-300">
            Bank Zenith is a fictional banking application developed for
            educational and hackathon demonstration purposes. It is not
            affiliated with any actual financial institution.
          </p>

          <div className="mt-4 flex flex-col items-center justify-between gap-3 text-[11.5px] text-slate-400 sm:flex-row">
            <p>&copy; {new Date().getFullYear()} Bank Zenith. Demo project.</p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="transition-colors hover:text-white"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="transition-colors hover:text-white"
              >
                Terms and Conditions
              </button>
            </div>
          </div>
        </div>
      </div>

      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-[#E3E8EF] bg-white p-6 text-[#202B3C] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E3E8EF] text-[#526074] hover:bg-[#F6F7F9]"
              aria-label="Close legal notice"
            >
              <X className="h-4 w-4" />
            </button>

            <h3
              id="legal-modal-title"
              className="text-lg font-extrabold text-[#17243A]"
            >
              {legalModal === 'privacy'
                ? 'Privacy Policy'
                : 'Terms and Conditions'}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#526074]">
              Bank Zenith is a fictional banking application developed for
              educational and hackathon demonstration purposes. No real banking
              services, credit underwriting, or financial transactions are
              performed through this interface.
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="mt-5 w-full rounded-lg bg-[#17243A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#223452]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  )
}
