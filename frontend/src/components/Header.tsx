'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Search, User, ChevronDown, LogOut, Settings, LayoutDashboard } from 'lucide-react'
import { LanguageSwitcher, useTranslation, useLocale } from '@/lib/i18n'
import { useAuth } from '@/context/AuthContext'

export default function Header() {
  const { locale } = useLocale()
  const tr = useTranslation()
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Close dropdown on click outside
  useEffect(() => {
    if (!isDropdownOpen) return
    const handleOutsideClick = () => setIsDropdownOpen(false)
    window.addEventListener('click', handleOutsideClick)
    return () => window.removeEventListener('click', handleOutsideClick)
  }, [isDropdownOpen])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/articles?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  // Active link helper
  const isActive = (path: string) => {
    if (path === '/') {
      return pathname === '/' || pathname === '/en' || pathname === '/te' || pathname === '/hi'
    }
    return pathname.includes(path)
  }

  const linkClass = (path: string) => {
    return isActive(path)
      ? 'text-blue-700 font-bold transition-colors'
      : 'text-gray-700 hover:text-blue-700 font-medium transition-colors'
  }

  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center">
          <img src="/Logo.png" alt="Truth Magazine" className="h-16 w-auto" />
        </Link>
        
        <div className="flex items-center gap-6">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex relative">
            <input
              type="text"
              placeholder={tr({ en: 'Search articles...', te: 'కథనాలను వెతకండి...', hi: 'लेख खोजें...' })}
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent w-64 bg-gray-50 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          </form>

          <Link href="/magazines" className={linkClass('/magazines')}>
            {tr({ en: 'Magazines', te: 'మ్యాగజైన్లు', hi: 'पत्रिकाएं' })}
          </Link>
          <Link href="/articles" className={linkClass('/articles')}>
            {tr({ en: 'Articles', te: 'కథనాలు', hi: 'लेख' })}
          </Link>
          <Link href="/videos" className={linkClass('/videos')}>
            {tr({ en: 'Videos', te: 'వీడియోలు', hi: 'वीडियो' })}
          </Link>
          <Link href="/plans" className={linkClass('/plans')}>
            {tr({ en: 'Subscription', te: 'చందా', hi: 'सदस्यత' })}
          </Link>

          <LanguageSwitcher />

          {/* User Icon & Dropdown / Login Button */}
          {user ? (
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors focus:outline-none"
              >
                <User className="w-5 h-5 text-gray-600" />
                <ChevronDown className={`w-4 h-4 text-gray-600 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {user.first_name || user.username}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  <div className="py-1">
                    <Link 
                      href="/account" 
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      {tr({ en: 'Settings', te: 'సెట్టింగులు', hi: 'సెట్టింగ్స్' })}
                    </Link>
                    {user.username === 'admin' && (
                      <Link 
                        href="/admin" 
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        {tr({ en: 'Admin Dashboard', te: 'అడ్మిన్ డాష్‌బోర్డ్', hi: 'एडमिन डैशबोर्ड' })}
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left transition-colors border-t border-gray-100"
                    >
                      <LogOut className="w-4 h-4" />
                      {tr({ en: 'Logout', te: 'లాగ్అవుట్', hi: 'लॉगआउट' })}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link 
              href="/login" 
              className="px-4 py-2 bg-[#101828] text-white hover:bg-slate-800 rounded-full text-sm font-medium transition-colors shadow-sm"
            >
              {tr({ en: 'Login', te: 'లాగిన్', hi: 'लॉगिन' })}
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
