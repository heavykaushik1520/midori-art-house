/* eslint-disable no-unused-vars */
import { useState , useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import logo from '../../assets/logo/logo.jpeg'

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showNav, setShowNav] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const { signout } = useAuth()
  const navigate = useNavigate()

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSignout = () => {
    signout()
    navigate('/')
  }

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY

      if (currentScrollY > lastScrollY) {
        // scrolling DOWN
        setShowNav(false)
      } else {
        // scrolling UP
        setShowNav(true)
      }

      setLastScrollY(currentScrollY)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [lastScrollY])

  return (
    <nav
      className={`bg-white shadow-md fixed top-0 w-full z-50 transition-transform duration-300 ${showNav ? "translate-y-0" : "-translate-y-full"
        }`}
    >
      <div className="container-custom">
        <div className="relative flex items-center justify-between h-16 lg:h-20 xl:h-24">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
            <img
              src={logo}
              alt="Midori Art House Logo"
              className="h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 lg:h-16 lg:w-16 xl:h-20 xl:w-20 object-contain"
            />
           
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8 lg:absolute lg:left-1/2 lg:-translate-x-1/2">
            <Link to="/" onClick={scrollToTop} className="text-gray-700 hover:text-primary-600 transition-colors">
              Home
            </Link>
            <Link to="/paintings" onClick={scrollToTop} className="text-gray-700 hover:text-primary-600 transition-colors">
              Paintings
            </Link>
            <Link to="/jewellery" onClick={scrollToTop} className="text-gray-700 hover:text-primary-600 transition-colors">
              Jewellery
            </Link>
            <Link to="/crafts" onClick={scrollToTop} className="text-gray-700 hover:text-primary-600 transition-colors">
              Crafts
            </Link>
            <Link to="/keyholders" onClick={scrollToTop} className="text-gray-700 hover:text-primary-600 transition-colors">
              Key Holders
            </Link>
            <Link to="/bottle-arts" onClick={scrollToTop} className="text-gray-700 hover:text-primary-600 transition-colors">
              Bottle Arts
            </Link>
            <Link to="/contact" onClick={scrollToTop} className="text-gray-700 hover:text-primary-600 transition-colors">
              Contact
            </Link>
          </div>

         

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-gray-700"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col space-y-4">
              <Link
                to="/"
                className="text-gray-700 hover:text-primary-600 transition-colors"
                onClick={() => {
                  setMobileMenuOpen(false)
                  scrollToTop()
                }}
              >
                Home
              </Link>
              <Link
                to="/paintings"
                className="text-gray-700 hover:text-primary-600 transition-colors"
                onClick={() => {
                  setMobileMenuOpen(false)
                  scrollToTop()
                }}
              >
                Paintings
              </Link>
              <Link
                to="/jewellery"
                className="text-gray-700 hover:text-primary-600 transition-colors"
                onClick={() => {
                  setMobileMenuOpen(false)
                  scrollToTop()
                }}
              >
                Jewellery
              </Link>
              <Link
                to="/crafts"
                className="text-gray-700 hover:text-primary-600 transition-colors"
                onClick={() => {
                  setMobileMenuOpen(false)
                  scrollToTop()
                }}
              >
                Crafts
              </Link>
              <Link
                to="/keyholders"
                className="text-gray-700 hover:text-primary-600 transition-colors"
                onClick={() => {
                  setMobileMenuOpen(false)
                  scrollToTop()
                }}
              >
                Key Holders
              </Link>
              <Link
                to="/bottle-arts"
                className="text-gray-700 hover:text-primary-600 transition-colors"
                onClick={() => {
                  setMobileMenuOpen(false)
                  scrollToTop()
                }}
              >
                Bottle Arts
              </Link>
              <Link
                to="/contact"
                className="text-gray-700 hover:text-primary-600 transition-colors"
                onClick={() => {
                  setMobileMenuOpen(false)
                  scrollToTop()
                }}
              >
                Contact
              </Link>
             
             
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
