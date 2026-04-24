import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, ChevronDown, Sparkles } from 'lucide-react'
import { categoryAPI } from '../../utils/api'
import logo from '../../assets/logo/logo.jpeg'

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [desktopCollectionsOpen, setDesktopCollectionsOpen] = useState(false)
  const [showNav, setShowNav] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const [dynamicCategories, setDynamicCategories] = useState([])

  const staticCollections = useMemo(
    () => [
      { label: 'Paintings', path: '/paintings' },
      { label: 'Jewellery', path: '/jewellery' },
      { label: 'Crafts & Paintings', path: '/crafts-and-paintings' },
      { label: 'Key Holders', path: '/keyholders' },
      { label: 'Bottle Arts', path: '/bottle-arts' },
    ],
    []
  )

  const discoverLinks = useMemo(() => {
    const fromApi = (dynamicCategories || []).map((cat) => ({
      label: cat.name,
      path: `/category/${cat.slug}`,
    }))
    return [
      ...staticCollections,
    
      ...fromApi,
    ]
  }, [staticCollections, dynamicCategories])

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await categoryAPI.getCategories()
        setDynamicCategories(res.data || [])
      } catch {
        setDynamicCategories([])
      }
    }
    loadCategories()
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileMenuOpen])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      if (Math.abs(currentScrollY - lastScrollY) < 8) return
      if (currentScrollY > lastScrollY && currentScrollY > 64) {
        setShowNav(false)
      } else {
        setShowNav(true)
      }
      setLastScrollY(currentScrollY)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [lastScrollY])

  const handleNavClick = () => {
    setDesktopCollectionsOpen(false)
    setMobileMenuOpen(false)
    scrollToTop()
  }

  const mobileLinkClass =
    'block w-full max-w-full py-3.5 px-1 text-left text-[15px] text-gray-800 border-b border-gray-100/90 hover:text-primary-600 hover:bg-primary-50/40 active:bg-primary-50/60 transition-colors rounded-sm'

  const openNavFromFab = () => {
    setShowNav(true)
    setMobileMenuOpen(true)
  }

  return (
    <>
    <nav
      className={`fixed top-0 w-full z-50 transition-transform duration-300 ${
        showNav ? 'translate-y-0' : '-translate-y-full'
      } ${mobileMenuOpen ? 'max-md:h-[100dvh] max-md:max-h-[100dvh] max-md:flex max-md:flex-col' : ''}`}
    >
      <div
        className={`border-b border-white/35 bg-white/85 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.08)] ${
          mobileMenuOpen ? 'max-md:flex max-md:flex-1 max-md:flex-col max-md:min-h-0' : ''
        }`}
      >
        <div className="container-custom w-full max-w-full">
          <div className="relative flex items-center justify-between h-16 lg:h-20 xl:h-24 flex-shrink-0 w-full max-w-full min-w-0">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4 min-w-0 max-md:flex-1 max-md:min-w-0 max-md:pr-2"
            onClick={handleNavClick}
          >
            <img
              src={logo}
              alt="Midori Art House Logo"
              className="h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 lg:h-16 lg:w-16 xl:h-20 xl:w-20 rounded-full object-cover ring-2 ring-primary-100"
            />
            
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6 lg:absolute lg:left-1/2 lg:-translate-x-1/2">
            <Link
              to="/"
              onClick={handleNavClick}
              className="text-gray-700 hover:text-primary-600 transition-colors relative after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 hover:after:w-full after:bg-primary-500 after:transition-all"
            >
              Home
            </Link>
            <Link
              to="/about"
              onClick={handleNavClick}
              className="text-gray-700 hover:text-primary-600 transition-colors relative after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 hover:after:w-full after:bg-primary-500 after:transition-all"
            >
              About Me
            </Link>
            <div
              className="relative"
              onMouseEnter={() => setDesktopCollectionsOpen(true)}
              onMouseLeave={() => setDesktopCollectionsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setDesktopCollectionsOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-gray-700 hover:text-primary-600 transition-colors relative after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 hover:after:w-full after:bg-primary-500 after:transition-all"
              >
                <Sparkles size={16} />
                Discover
                <ChevronDown
                  size={16}
                  className={`opacity-80 transition-transform duration-200 ${desktopCollectionsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <div
                className={`absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[min(92vw,520px)] z-50 transition-all duration-150 ${
                  desktopCollectionsOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-1'
                }`}
              >
                <div className="rounded-2xl border border-primary-100 bg-white/95 backdrop-blur-md shadow-2xl p-2">
                  <div className="max-h-[min(70vh,360px)] overflow-y-auto">
                    {discoverLinks.map((item) => (
                      <Link
                        key={`${item.path}-${item.label}`}
                        to={item.path}
                        onClick={handleNavClick}
                        className="block px-3 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors sm:text-sm sm:tracking-[0.14em]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Link
              to="/contact"
              onClick={handleNavClick}
              className="text-gray-700 hover:text-primary-600 transition-colors relative after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 hover:after:w-full after:bg-primary-500 after:transition-all"
            >
              Contact
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="md:hidden shrink-0 p-2.5 text-gray-700 rounded-lg hover:bg-primary-50 transition-colors touch-manipulation"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        </div>

        {/* Mobile: full-width panel below header — all links visible, no accordion */}
        {mobileMenuOpen && (
          <div className="md:hidden flex-1 min-h-0 w-full max-w-full flex flex-col border-t border-gray-100/80 bg-white/95">
            <div className="flex-1 min-h-0 w-full max-w-full overflow-y-auto overscroll-contain [scrollbar-gutter:stable]">
              <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 pb-10 pt-1 box-border">
                <Link to="/" className={mobileLinkClass} onClick={handleNavClick}>
                  Home
                </Link>
                <Link to="/about" className={mobileLinkClass} onClick={handleNavClick}>
                  About Me
                </Link>
                {discoverLinks.map((item) => (
                  <Link
                    key={`m-${item.path}-${item.label}`}
                    to={item.path}
                    className={mobileLinkClass}
                    onClick={handleNavClick}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link to="/contact" className={mobileLinkClass} onClick={handleNavClick}>
                  Contact
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>

    {/* Mobile: floating menu control when header is hidden after scroll down */}
    {!showNav && (
      <button
        type="button"
        onClick={openNavFromFab}
        className="md:hidden fixed z-[60] flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-primary-600 text-white shadow-[0_10px_40px_-10px_rgba(64,99,66,0.75)] transition-all duration-200 hover:bg-primary-700 hover:shadow-lg active:scale-95 motion-safe:animate-[productCardFadeIn_280ms_ease-out] right-4 max-[380px]:right-3 top-[max(0.75rem,calc(env(safe-area-inset-top,0px)+0.35rem))]"
        aria-label="Open navigation menu"
      >
        <Menu size={24} strokeWidth={2.25} aria-hidden />
      </button>
    )}
    </>
  )
}

export default Navbar
