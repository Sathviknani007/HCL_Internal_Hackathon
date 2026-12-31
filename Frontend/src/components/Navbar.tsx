import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext.tsx'
import { NAV_LINKS } from '../data/landingData.ts'
import { BrandLogo } from './BrandLogo.tsx'
import { useToast } from './ToastContext.tsx'

export function Navbar() {
  const navigate = useNavigate()
  const { isAuthenticated, logout } = useAuth()
  const { showToast } = useToast()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeHref, setActiveHref] = useState('#home')

  const handleLogout = async () => {
    setMobileOpen(false)
    await logout()
    showToast('Logged out successfully.', 'info')
    navigate('/', { replace: true })
  }

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY
      setScrolled(y > 8)

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(maxScroll > 0 ? Math.min(100, (y / maxScroll) * 100) : 0)

      const sections = NAV_LINKS.map((link) =>
        document.querySelector(link.href),
      ).filter((el): el is HTMLElement => el !== null)

      const marker = y + 110
      let current = '#home'

      for (const section of sections) {
        if (section.offsetTop <= marker) {
          current = `#${section.id}`
        }
      }
      setActiveHref(current)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleNavClick = (href: string) => {
    setActiveHref(href)
    setMobileOpen(false)
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
        scrolled
          ? 'border-b border-[#E3E8EF] shadow-[0_6px_18px_-12px_rgba(23,36,58,0.2)]'
          : 'border-b border-[#E3E8EF]/80'
      }`}
    >
      {/* Minimal corporate banking accent hairline */}
      <div className="h-[3px] w-full bg-[#17243A]" aria-hidden="true">
        <div className="h-full w-32 bg-[#F36F21]" />
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={() => handleNavClick('#home')}
          className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F36F21]"
          aria-label="Bank Zenith Home"
        >
          <BrandLogo size="sm" />
        </a>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((item) => {
            const isActive = activeHref === item.href
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => handleNavClick(item.href)}
                className={`relative rounded-md px-3 py-1.5 text-[13.5px] font-semibold transition-colors ${
                  isActive
                    ? 'text-[#F36F21]'
                    : 'text-[#202B3C] hover:text-[#F36F21]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute right-3 bottom-0 left-3 h-0.5 rounded-full bg-[#F36F21] transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                  aria-hidden="true"
                />
              </a>
            )
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#17243A] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#223452]"
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#17243A]/20 px-4 py-2 text-[13.5px] font-semibold text-[#17243A] transition-colors hover:border-[#17243A] hover:bg-[#F6F7F9]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg border border-[#17243A]/20 px-4 py-2 text-[13.5px] font-semibold text-[#17243A] transition-colors hover:border-[#17243A] hover:bg-[#F6F7F9]"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-[#F36F21] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#D95E16]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E3E8EF] text-[#17243A] hover:bg-[#F6F7F9] lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-[#E3E8EF] bg-white px-4 pt-2 pb-4 shadow-lg lg:hidden"
        >
          <nav className="flex flex-col gap-0.5" aria-label="Mobile">
            {NAV_LINKS.map((item) => {
              const isActive = activeHref === item.href
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => handleNavClick(item.href)}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                    isActive
                      ? 'bg-[#FFF4EC] text-[#F36F21]'
                      : 'text-[#202B3C] hover:bg-[#F6F7F9]'
                  }`}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>

          <div className="mt-3 flex gap-2 border-t border-[#E3E8EF] pt-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-[#17243A] px-3 py-2 text-center text-sm font-semibold text-white"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 rounded-lg border border-[#17243A]/25 px-3 py-2 text-center text-sm font-semibold text-[#17243A]"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg border border-[#17243A]/25 px-3 py-2 text-center text-sm font-semibold text-[#17243A]"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-[#F36F21] px-3 py-2 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Subtle reading-progress hairline */}
      <div
        className="pointer-events-none h-[2px] w-full bg-transparent"
        aria-hidden="true"
      >
        <div
          className="h-full bg-[#F36F21] transition-[width] duration-75 ease-linear"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
    </header>
  )
}
