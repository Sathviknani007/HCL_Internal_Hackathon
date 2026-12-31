interface BrandLogoProps {
  variant?: 'light' | 'dark'
  showTagline?: boolean
  size?: 'sm' | 'md'
}

export function BrandLogo({
  variant = 'light',
  showTagline = false,
  size = 'md',
}: BrandLogoProps) {
  const isDark = variant === 'dark'
  const markSize = size === 'sm' ? 30 : 34

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Architectural Zenith Horizon Mark */}
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="8"
          fill={isDark ? 'rgba(255,255,255,0.1)' : '#17243A'}
          stroke={isDark ? 'rgba(255,255,255,0.18)' : 'none'}
        />
        {/* Symmetrical rising peak */}
        <path
          d="M8.5 27L20 11.5L31.5 27H26.4L20 18L13.6 27H8.5Z"
          fill="#FFFFFF"
        />
        {/* Orange zenith keystone */}
        <path d="M20 7.2L22.9 11.2H17.1L20 7.2Z" fill="#F36F21" />
        {/* Horizon stability bar */}
        <rect x="8.5" y="30" width="23" height="2.4" rx="1.2" fill="#F36F21" />
      </svg>

      {/* Balanced BANK ZENITH wordmark (ZENITH primary) */}
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1.5">
          <span
            className={`text-[10px] font-semibold tracking-[0.22em] uppercase ${
              isDark ? 'text-slate-300' : 'text-[#526074]'
            }`}
          >
            BANK
          </span>
          <span
            className={`font-extrabold tracking-[0.07em] uppercase ${
              size === 'sm' ? 'text-[16px]' : 'text-[18px]'
            } ${isDark ? 'text-white' : 'text-[#17243A]'}`}
          >
            ZENITH
          </span>
        </div>
        {showTagline && (
          <span
            className={`mt-1 text-[10px] font-medium tracking-[0.04em] ${
              isDark ? 'text-slate-400' : 'text-[#526074]'
            }`}
          >
            Banking Beyond Boundaries.
          </span>
        )}
      </div>
    </div>
  )
}
