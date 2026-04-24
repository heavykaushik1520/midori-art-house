import { useState } from 'react'
import { Mail, Phone, MapPin, Send } from 'lucide-react'
import toast from 'react-hot-toast'

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required'
    if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = 'Valid 10-digit phone number required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Valid email address required'
    if (!formData.message.trim()) newErrors.message = 'Message is required'
    if (formData.message.trim().length < 10) newErrors.message = 'Message must be at least 10 characters'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) {
      toast.error('Please fix the errors in the form')
      return
    }

    try {
      setLoading(true)
      // TODO: Replace with actual API call when backend is ready
      // await contactAPI.submitContact(formData)

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast.success('Thank you for contacting us! We will get back to you soon.')
      setFormData({
        name: '',
        phone: '',
        email: '',
        message: '',
      })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const fieldClass = (name) =>
    `w-full px-3 py-2.5 sm:px-4 sm:py-3 text-sm sm:text-base bg-white border rounded-xl border-stone-200 text-primary-900 placeholder:text-gray-400 focus:ring-2 focus:ring-primary-500/80 focus:border-primary-500 outline-none transition-all ${
      errors[name] ? 'border-red-500 ring-red-200' : ''
    }`

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/70 via-gray-50 to-stone-100/80 pt-20 pb-10 sm:pt-24 sm:pb-12 md:pt-28 md:pb-16 lg:pb-20">
      <div className="container-custom max-w-6xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8 sm:mb-10 md:mb-12 lg:mb-14 px-1">
          <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-primary-600 mb-2 sm:mb-3">
            Midori Art House
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-primary-900 mb-3 sm:mb-4 uppercase tracking-tight leading-tight">
            Contact Us
          </h1>
          <div className="mx-auto mb-4 sm:mb-5 h-1 w-12 sm:w-16 rounded-full bg-gradient-to-r from-primary-400 to-primary-600" />
          <p className="text-xs sm:text-sm md:text-base lg:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Have a question or a custom request? We&apos;d love to hear from you. Send a message and we&apos;ll reply as soon as we can.
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-5 sm:gap-6 lg:gap-10 items-start">
          {/* Contact Information */}
          <div className="rounded-2xl border border-stone-200/80 bg-white/95 shadow-sm sm:shadow-md p-5 sm:p-7 lg:p-8 backdrop-blur-sm">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-primary-900 mb-1 sm:mb-2 uppercase tracking-tight">
              Get in Touch
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 mb-5 sm:mb-6 leading-relaxed">
              Reach us by email, phone, or visit — choose whatever works best for you.
            </p>

            <ul className="space-y-3 sm:space-y-4">
              <li className="flex gap-3 sm:gap-4 rounded-xl border border-stone-100 bg-primary-50/40 p-3 sm:p-4 transition-colors hover:border-primary-200/60 hover:bg-primary-50/70">
                <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700 shadow-inner">
                  <Mail className="h-[18px] w-[18px] sm:h-5 sm:w-5" strokeWidth={2} aria-hidden />
                </div>
                <div className="min-w-0 pt-0.5">
                  <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-wide text-primary-800 mb-0.5 sm:mb-1">
                    Email
                  </h3>
                  <a
                    href="mailto:info@midoriarthouse.com"
                    className="text-xs sm:text-sm md:text-base text-gray-700 hover:text-primary-600 break-all transition-colors"
                  >
                    info@midoriarthouse.com
                  </a>
                </div>
              </li>

              <li className="flex gap-3 sm:gap-4 rounded-xl border border-stone-100 bg-primary-50/40 p-3 sm:p-4 transition-colors hover:border-primary-200/60 hover:bg-primary-50/70">
                <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700 shadow-inner">
                  <Phone className="h-[18px] w-[18px] sm:h-5 sm:w-5" strokeWidth={2} aria-hidden />
                </div>
                <div className="min-w-0 pt-0.5">
                  <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-wide text-primary-800 mb-0.5 sm:mb-1">
                    Phone
                  </h3>
                  <a
                    href="tel:+911234567890"
                    className="text-xs sm:text-sm md:text-base text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    +91 1234567890
                  </a>
                </div>
              </li>

              <li className="flex gap-3 sm:gap-4 rounded-xl border border-stone-100 bg-primary-50/40 p-3 sm:p-4 transition-colors hover:border-primary-200/60 hover:bg-primary-50/70">
                <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700 shadow-inner">
                  <MapPin className="h-[18px] w-[18px] sm:h-5 sm:w-5" strokeWidth={2} aria-hidden />
                </div>
                <div className="min-w-0 pt-0.5">
                  <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-wide text-primary-800 mb-0.5 sm:mb-1">
                    Address
                  </h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-snug">
                    Midori Art House
                    <br />
                    India
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Contact Form */}
          <div className="rounded-2xl border border-stone-200/80 bg-white/95 shadow-sm sm:shadow-md p-5 sm:p-7 lg:p-8 backdrop-blur-sm">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-primary-900 mb-1 sm:mb-2 uppercase tracking-tight">
              Send a Message
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6 leading-relaxed">
              Fill in the form below — all fields are required.
            </p>
            <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-5">
              <div>
                <label htmlFor="name" className="block text-[11px] sm:text-xs md:text-sm font-semibold text-primary-900 mb-1 sm:mb-1.5">
                  Name <span className="text-primary-600">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={fieldClass('name')}
                  placeholder="Your full name"
                  required
                />
                {errors.name && (
                  <p className="text-red-600 text-[11px] sm:text-xs mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-[11px] sm:text-xs md:text-sm font-semibold text-primary-900 mb-1 sm:mb-1.5">
                  Phone <span className="text-primary-600">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength={10}
                  inputMode="numeric"
                  className={fieldClass('phone')}
                  placeholder="10-digit number"
                  required
                />
                {errors.phone && (
                  <p className="text-red-600 text-[11px] sm:text-xs mt-1">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="block text-[11px] sm:text-xs md:text-sm font-semibold text-primary-900 mb-1 sm:mb-1.5">
                  Email <span className="text-primary-600">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={fieldClass('email')}
                  placeholder="you@example.com"
                  required
                />
                {errors.email && (
                  <p className="text-red-600 text-[11px] sm:text-xs mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="message" className="block text-[11px] sm:text-xs md:text-sm font-semibold text-primary-900 mb-1 sm:mb-1.5">
                  Message <span className="text-primary-600">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={5}
                  className={`${fieldClass('message')} resize-none min-h-[7.5rem] sm:min-h-[9rem]`}
                  placeholder="Tell us how we can help..."
                  required
                />
                {errors.message && (
                  <p className="text-red-600 text-[11px] sm:text-xs mt-1">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-3 sm:py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-primary-700/25 transition-all hover:bg-primary-700 hover:shadow-xl hover:shadow-primary-700/30 disabled:pointer-events-none disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="inline-block h-4 w-4 sm:h-5 sm:w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Sending…</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" strokeWidth={2} aria-hidden />
                    <span>Send message</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
