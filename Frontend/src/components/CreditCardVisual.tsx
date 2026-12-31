import { useRef, useState, type MouseEvent } from 'react'
import { Wifi } from 'lucide-react'

export type CreditCardVisualVariant = 'hero' | 'platinum' | 'gold' | 'visa'

interface CreditCardVisualProps {
  variant: CreditCardVisualVariant
  maskedNumber?: string
  cardholderLabel?: string
  tierLabel?: string
  compact?: boolean
  interactive?: boolean
  className?: string
}

const VARIANT_STYLES: Record<
  CreditCardVisualVariant,
  {
    surface: string
    accentBar: string
    border: string
    textPrimary: string
    textMuted: string
    chipColor: string
    glowColor: string
    stripeColor: string
  }
> = {
  hero: {
    surface: 'bg-gradient-to-br from-[#17243A] via-[#1C2D49] to-[#0F1929]',
    accentBar: 'bg-[#F36F21]',
    border: 'border-white/15',
    textPrimary: 'text-white',
    textMuted: 'text-slate-300',
    chipColor: 'from-[#F6D379] via-[#D9AA3C] to-[#9E751C]',
    glowColor: '#F36F21',
    stripeColor: 'rgba(243, 111, 33, 0.25)',
  },
  platinum: {
    surface: 'bg-gradient-to-br from-[#1B2433] via-[#2F3B4D] to-[#121926]',
    accentBar: 'bg-slate-200',
    border: 'border-slate-300/30',
    textPrimary: 'text-white',
    textMuted: 'text-slate-300',
    chipColor: 'from-[#ECEFF4] via-[#B8C2D1] to-[#7D8A9C]',
    glowColor: '#CBD5E1',
    stripeColor: 'rgba(226, 232, 240, 0.16)',
  },
  gold: {
    surface: 'bg-gradient-to-br from-[#3A2912] via-[#70501D] to-[#261A0A]',
    accentBar: 'bg-[#E9B95B]',
    border: 'border-[#E9B95B]/35',
    textPrimary: 'text-[#FFF8E7]',
    textMuted: 'text-[#E7CFA0]',
    chipColor: 'from-[#FCE7A2] via-[#D6A43E] to-[#916A14]',
    glowColor: '#E9B95B',
    stripeColor: 'rgba(233, 185, 91, 0.2)',
  },
  visa: {
    surface: 'bg-gradient-to-br from-[#17243A] via-[#1F3A60] to-[#14233C]',
    accentBar: 'bg-[#F36F21]',
    border: 'border-sky-200/20',
    textPrimary: 'text-white',
    textMuted: 'text-sky-100/80',
    chipColor: 'from-[#F6D379] via-[#D9AA3C] to-[#9E751C]',
    glowColor: '#F36F21',
    stripeColor: 'rgba(243, 111, 33, 0.22)',
  },
}

export function CreditCardVisual({
  variant,
  maskedNumber = '4532  ••••  ••••  4829',
  cardholderLabel = 'ZENITH MEMBER',
  tierLabel,
  compact = false,
  interactive = false,
  className = '',
}: CreditCardVisualProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })

  const styles = VARIANT_STYLES[variant]
  const resolvedTier =
    tierLabel ??
    (variant === 'hero'
      ? 'CREDIT CARD'
      : variant === 'platinum'
        ? 'PLATINUM'
        : variant === 'gold'
          ? 'GOLD'
          : 'VISA')

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!interactive || !cardRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rect = cardRef.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const maxTilt = compact ? 5 : 7

    setTilt({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    })
  }

  const handleMouseLeave = () => {
    if (!interactive) return
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        interactive
          ? {
              transform: tilt.active
                ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-2px)`
                : 'perspective(900px) rotateX(0deg) rotateY(0deg)',
              transition: tilt.active
                ? 'transform 90ms ease-out'
                : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
            }
          : undefined
      }
      className={`relative aspect-[1.586/1] w-full overflow-hidden rounded-2xl border ${styles.surface} ${styles.border} ${
        compact ? 'p-4 sm:p-5' : 'p-6 sm:p-7'
      } shadow-[0_22px_44px_-16px_rgba(16,26,43,0.42)] select-none will-change-transform ${className}`}
    >
      {/* Dynamic pointer specular sheen */}
      {interactive && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.18), transparent 52%)`,
          }}
          aria-hidden="true"
        />
      )}

      {/* Subtle architectural geometry */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 400 252"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <circle
          cx="350"
          cy="35"
          r="130"
          fill="none"
          stroke={styles.stripeColor}
          strokeWidth="1.5"
        />
        <circle
          cx="350"
          cy="35"
          r="170"
          fill="none"
          stroke={styles.stripeColor}
          strokeWidth="1"
        />
        <path
          d="M-20 220 Q 170 130 420 218 L 420 265 L -20 265 Z"
          fill={styles.glowColor}
          fillOpacity={variant === 'platinum' ? '0.07' : '0.11'}
        />
      </svg>

      {/* Top accent strip */}
      <div
        className={`absolute top-0 left-0 h-1.5 w-full ${styles.accentBar}`}
        aria-hidden="true"
      />

      <div className="relative flex h-full flex-col justify-between">
        {/* Top Row: Redesigned Bank Zenith mark & contactless */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <svg
              width={compact ? 22 : 26}
              height={compact ? 22 : 26}
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect
                width="40"
                height="40"
                rx="8"
                fill="rgba(255,255,255,0.12)"
              />
              <path
                d="M8.5 27L20 11.5L31.5 27H26.4L20 18L13.6 27H8.5Z"
                fill="#FFFFFF"
              />
              <path d="M20 7.2L22.9 11.2H17.1L20 7.2Z" fill="#F36F21" />
              <rect
                x="8.5"
                y="30"
                width="23"
                height="2.4"
                rx="1.2"
                fill="#F36F21"
              />
            </svg>
            <div className="flex items-baseline gap-1">
              <span
                className={`font-semibold tracking-[0.18em] uppercase ${styles.textMuted} ${
                  compact ? 'text-[7.5px]' : 'text-[8.5px]'
                }`}
              >
                BANK
              </span>
              <span
                className={`font-extrabold tracking-[0.07em] uppercase ${styles.textPrimary} ${
                  compact ? 'text-[11px]' : 'text-[13px]'
                }`}
              >
                ZENITH
              </span>
            </div>
          </div>

          <Wifi
            className={`${styles.textMuted} rotate-90 ${
              compact ? 'h-4 w-4' : 'h-5 w-5'
            }`}
            strokeWidth={2}
            aria-hidden="true"
          />
        </div>

        {/* Middle Row: EMV Chip + Masked Card Number */}
        <div className="my-auto pt-1.5">
          <div
            className={`relative ${
              compact ? 'h-6 w-9 rounded-[4px]' : 'h-8 w-11 rounded-[5px]'
            } border border-black/15 bg-gradient-to-br ${styles.chipColor} shadow-inner`}
            aria-hidden="true"
          >
            <span className="absolute top-1/3 left-0 h-px w-full bg-black/25" />
            <span className="absolute top-2/3 left-0 h-px w-full bg-black/25" />
            <span className="absolute top-0 left-1/3 h-full w-px bg-black/25" />
            <span className="absolute top-0 left-2/3 h-full w-px bg-black/25" />
          </div>

          <p
            className={`tabular-nums font-semibold tracking-[0.16em] ${styles.textPrimary} ${
              compact
                ? 'mt-2.5 text-[12.5px] sm:text-[13.5px]'
                : 'mt-3.5 text-[16px] sm:text-[19px]'
            }`}
          >
            {maskedNumber}
          </p>
        </div>

        {/* Bottom Row: Cardholder & Tier */}
        <div className="flex items-end justify-between gap-2">
          <div>
            <p
              className={`tracking-[0.12em] uppercase ${styles.textMuted} ${
                compact ? 'text-[7.5px]' : 'text-[8.5px]'
              }`}
            >
              Card Holder
            </p>
            <p
              className={`mt-0.5 font-semibold tracking-[0.07em] ${styles.textPrimary} ${
                compact ? 'text-[10px]' : 'text-[11.5px] sm:text-[12.5px]'
              }`}
            >
              {cardholderLabel}
            </p>
          </div>

          <div className="text-right">
            <p
              className={`font-extrabold tracking-[0.12em] uppercase ${styles.textPrimary} ${
                compact ? 'text-[11px]' : 'text-[13.5px] sm:text-[15px]'
              }`}
            >
              {resolvedTier}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
