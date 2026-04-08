import { Link } from 'react-router-dom'
import { Facebook, Instagram, Twitter, Mail, Phone } from 'lucide-react'

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="bg-primary-900 text-white">
      <div className="container-custom section-padding">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-white uppercase">Midori Art House</h3>
            <p className="text-white">
              Handcrafted art, jewellery, and unique pieces that celebrate creativity and craftsmanship.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white uppercase">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/paintings" onClick={scrollToTop} className="text-white hover:text-primary-200 transition-colors">
                  Paintings
                </Link>
              </li>
              <li>
                <Link to="/jewellery" onClick={scrollToTop} className="text-white hover:text-primary-200 transition-colors">
                  jewellery
                </Link>
              </li>
              <li>
                <Link to="/crafts" onClick={scrollToTop} className="text-white hover:text-primary-200 transition-colors">
                  Crafts
                </Link>
              </li>
              <li>
                <Link to="/keyholders" onClick={scrollToTop} className="text-white hover:text-primary-200 transition-colors">
                  Key Holders
                </Link>
              </li>
            </ul>
          </div>

       

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white uppercase">Contact Us</h4>
            <ul className="space-y-2 mb-4">
              <li>
                <Link to="/contact" onClick={scrollToTop} className="text-white hover:text-primary-200 transition-colors">
                  Contact Form
                </Link>
              </li>
            </ul>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-white">
                <Mail size={18} />
                <span>info@midoriarthouse.com</span>
              </li>
              <li className="flex items-center gap-2 text-white">
                <Phone size={18} />
                <span>+91 1234567890</span>
              </li>
            </ul>
            <div className="flex gap-4 mt-4">
              <a href="#" className="text-white hover:text-primary-200 transition-colors">
                <Facebook size={20} />
              </a>
              <a href="#" className="text-white hover:text-primary-200 transition-colors">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-white hover:text-primary-200 transition-colors">
                <Twitter size={20} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-800 mt-8 pt-8 text-center text-white">
          <p>&copy; {new Date().getFullYear()} Midori Art House. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
