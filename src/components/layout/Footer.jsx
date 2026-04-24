import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Facebook, Instagram, Twitter, Mail, Phone } from 'lucide-react'
import { categoryAPI } from '../../utils/api'

const Footer = () => {
  const [categories, setCategories] = useState([])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const load = async () => {
      try {
        const res = await categoryAPI.getCategories()
        setCategories(res.data || [])
      } catch {
        setCategories([])
      }
    }
    load()
  }, [])

  return (
    <footer className="bg-primary-900 text-white text-xs sm:text-sm lg:text-[0.9375rem]">
      <div className="container-custom py-10 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
          {/* About */}
          <div>
            <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-3 text-white uppercase tracking-wide">
              Midori Art House
            </h3>
            <p className="text-white/90 leading-relaxed text-[11px] sm:text-xs lg:text-sm lg:leading-relaxed">
              Handcrafted art, jewellery, and unique pieces that celebrate creativity and craftsmanship.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs sm:text-sm lg:text-base font-semibold mb-3 text-white uppercase tracking-wide">
              Quick Links
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 lg:gap-y-2 text-[11px] sm:text-xs lg:text-sm">
              <li>
                <Link
                  to="/"
                  onClick={scrollToTop}
                  className="text-white/95 hover:text-primary-200 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  onClick={scrollToTop}
                  className="text-white/95 hover:text-primary-200 transition-colors"
                >
                  About Me
                </Link>
              </li>
              <li>
                <Link
                  to="/paintings"
                  onClick={scrollToTop}
                  className="text-white/95 hover:text-primary-200 transition-colors"
                >
                  Paintings
                </Link>
              </li>
              <li>
                <Link
                  to="/jewellery"
                  onClick={scrollToTop}
                  className="text-white/95 hover:text-primary-200 transition-colors"
                >
                  Jewellery
                </Link>
              </li>
              <li>
                <Link to="/crafts-and-paintings" onClick={scrollToTop} className="text-white/95 hover:text-primary-200 transition-colors">
                  Crafts & Paintings
                </Link>
              </li>
              <li>
                <Link
                  to="/keyholders"
                  onClick={scrollToTop}
                  className="text-white/95 hover:text-primary-200 transition-colors"
                >
                  Key Holders
                </Link>
              </li>
              <li>
                <Link
                  to="/bottle-arts"
                  onClick={scrollToTop}
                  className="text-white/95 hover:text-primary-200 transition-colors"
                >
                  Bottle Arts
                </Link>
              </li>
              {/* <li className="sm:col-span-2">
                <Link
                  to="/categories"
                  onClick={scrollToTop}
                  className="text-white hover:text-primary-200 transition-colors font-medium"
                >
                  All categories
                </Link>
              </li> */}
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    onClick={scrollToTop}
                    className="text-white/85 hover:text-primary-200 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

       

          {/* Contact */}
          <div>
            <h4 className="text-xs sm:text-sm lg:text-base font-semibold mb-3 text-white uppercase tracking-wide">
              Contact Us
            </h4>
            <ul className="space-y-1.5 mb-3 text-[11px] sm:text-xs lg:text-sm lg:space-y-2">
              <li>
                <Link to="/contact" onClick={scrollToTop} className="text-white/95 hover:text-primary-200 transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
            <ul className="space-y-2 text-[11px] sm:text-xs lg:text-sm lg:space-y-2.5">
              <li className="flex items-center gap-2 text-white/95 lg:gap-2.5">
                <Mail className="h-[15px] w-[15px] shrink-0 opacity-90 lg:h-[18px] lg:w-[18px]" strokeWidth={2} />
                <span className="break-all">info@midoriarthouse.com</span>
              </li>
              <li className="flex items-center gap-2 text-white/95 lg:gap-2.5">
                <Phone className="h-[15px] w-[15px] shrink-0 opacity-90 lg:h-[18px] lg:w-[18px]" strokeWidth={2} />
                <span>+91 1234567890</span>
              </li>
            </ul>
            <div className="flex gap-3 mt-3 lg:mt-4 lg:gap-3.5">
              <a href="#" className="text-white/90 hover:text-primary-200 transition-colors p-0.5" aria-label="Facebook">
                <Facebook className="h-[17px] w-[17px] lg:h-5 lg:w-5" strokeWidth={2} />
              </a>
              <a href="#" className="text-white/90 hover:text-primary-200 transition-colors p-0.5" aria-label="Instagram">
                <Instagram className="h-[17px] w-[17px] lg:h-5 lg:w-5" strokeWidth={2} />
              </a>
              <a href="#" className="text-white/90 hover:text-primary-200 transition-colors p-0.5" aria-label="Twitter">
                <Twitter className="h-[17px] w-[17px] lg:h-5 lg:w-5" strokeWidth={2} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-800 mt-6 pt-6 text-center text-white/80 text-[10px] sm:text-xs lg:text-sm">
          <p>&copy; {new Date().getFullYear()} Midori Art House. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
