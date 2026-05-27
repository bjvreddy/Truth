'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  Users, 
  CreditCard, 
  Settings, 
  Video, 
  Sliders,
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  Check, 
  LogOut 
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'

const adminNav = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Magazines', href: '/admin/magazines', icon: BookOpen },
  { name: 'Articles', href: '/admin/articles', icon: FileText },
  { name: 'Videos', href: '/admin/videos', icon: Video },
  { name: 'Homepage', href: '/admin/homepage', icon: Sliders },
  { name: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCard },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, login, logout, loading: authLoading } = useAuth()
  
  const [mounted, setMounted] = useState(false)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
    const isAuth = localStorage.getItem('truth_admin_authenticated') === 'true'
    const isUserAdmin = user?.username === 'admin'
    
    if (isUserAdmin && !isAuth) {
      localStorage.setItem('truth_admin_authenticated', 'true')
      setIsAdminAuthenticated(true)
    } else {
      setIsAdminAuthenticated(isAuth)
    }
  }, [user])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    
    try {
      const res = await login(username, password)
      if (res.success) {
        localStorage.setItem('truth_admin_authenticated', 'true')
        setIsAdminAuthenticated(true)
      } else {
        setError(res.error || 'Invalid admin credentials')
      }
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (err) {
      console.error('Logout failed:', err)
    } finally {
      localStorage.removeItem('truth_admin_authenticated')
      setIsAdminAuthenticated(false)
      setUsername('')
      setPassword('')
    }
  }

  // Prevent hydration mismatch
  if (!mounted || authLoading) {
    return <div className="min-h-screen bg-white flex items-center justify-center">Loading...</div>
  }

  if (!isAdminAuthenticated) {
    return (
      <div className="bg-white flex w-full h-screen overflow-hidden p-[16px] sm:p-[24px] md:p-[32px] gap-[40px] justify-center">
        {/* Left Column (Auth Form) */}
        <div className="w-full lg:w-[530px] shrink-0 flex items-center justify-center overflow-y-auto">
          <div className="w-full max-w-[434px] flex flex-col items-start min-h-full py-8 relative">
            
            {/* Logo / Banner Image extracted from Figma */}
            <div className="h-[147px] relative shrink-0 w-full max-w-[316px] mb-[32px]">
              <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[16px]">
                {/* Fallback Truth Text if Image isn't loaded */}
                <span className="text-3xl font-bold tracking-tighter text-[#101828] absolute inset-0 flex items-center">TRUTH ADMIN</span>
                <img 
                  alt="Truth Banner" 
                  className="absolute h-[123.24%] left-[-143.28%] max-w-none top-[-2.11%] w-[347.54%] z-10" 
                  src="/f6cb9477a8e69ed01d4871075275551eb39c5100.png" 
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              </div>
            </div>

            <div className="w-full flex-grow flex flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div 
                  key="admin-login" 
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col gap-[16px] w-full"
                >
                  <div className="flex flex-col gap-[8px] mb-[16px]">
                    <h1 className="text-[36px] font-medium text-[#101828] leading-[40px]">Admin Console</h1>
                    <p className="text-[16px] text-[#4a5565] leading-[24px]">Sign in to access control panel</p>
                  </div>
                  
                  <form onSubmit={handleLogin} className="flex flex-col gap-[16px] w-full">
                    {/* Username Input */}
                    <div className="flex items-center justify-between px-4 py-2 border border-[#e5e7eb] rounded-[16px] bg-[#f8fafc] h-[64px] focus-within:border-[#101828] focus-within:ring-1 focus-within:ring-[#101828] transition-all w-full">
                      <div className="flex items-center gap-3 w-full">
                        <div className="flex items-center justify-center min-w-8 min-h-8 w-8 h-8 rounded-lg">
                          <User className="w-5 h-5 text-[#99a1af]" />
                        </div>
                        <div className="flex flex-col w-full">
                          {username && <span className="text-[10px] font-medium text-[#6a7282] uppercase tracking-wide">Username</span>}
                          <input 
                            type="text" 
                            className="text-[16px] font-medium text-[#101828] focus:outline-none bg-transparent w-full placeholder:text-[#99a1af]" 
                            placeholder={!username ? "Enter admin username" : ""}
                            value={username}
                            onChange={(e) => {
                              setUsername(e.target.value)
                              setError(null)
                            }}
                            disabled={isLoading}
                            required
                          />
                        </div>
                      </div>
                      {username.trim() === 'admin' && (
                        <div className="flex items-center justify-center min-w-6 min-h-6 w-6 h-6 rounded-full bg-[#101828] ml-2">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>

                    {/* Password Input */}
                    <div className="flex items-center justify-between px-4 py-2 border border-[#e5e7eb] rounded-[16px] bg-[#f8fafc] h-[64px] focus-within:border-[#101828] focus-within:ring-1 focus-within:ring-[#101828] transition-all w-full">
                      <div className="flex items-center gap-3 w-full">
                        <div className="flex items-center justify-center min-w-8 min-h-8 w-8 h-8 rounded-lg">
                          <Lock className="w-5 h-5 text-[#99a1af]" />
                        </div>
                        <div className="flex flex-col w-full">
                          {password && <span className="text-[10px] font-medium text-[#6a7282] uppercase tracking-wide">Password</span>}
                          <input 
                            type={showPassword ? "text" : "password"} 
                            className="text-[16px] font-medium text-[#101828] focus:outline-none bg-transparent w-full placeholder:text-[#99a1af]" 
                            placeholder={!password ? "Enter admin password" : ""}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value)
                              setError(null)
                            }}
                            disabled={isLoading}
                            required
                          />
                        </div>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)} 
                        className="flex items-center justify-center min-w-6 min-h-6 w-6 h-6 ml-2 text-[#99a1af] hover:text-[#4a5565] transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>

                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="text-red-500 text-sm font-medium p-3 bg-red-50 rounded-[16px] border border-red-100"
                      >
                        {error}
                      </motion.div>
                    )}

                    <button 
                      type="submit" 
                      className="bg-[#101828] h-[56px] rounded-[16px] w-full flex items-center justify-center font-medium text-white text-[16px] hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
                      disabled={!username || !password || isLoading}
                    >
                      {isLoading ? (
                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      ) : "Sign in"}
                    </button>
                  </form>
                </motion.div>
              </AnimatePresence>
            </div>
            
            <div className="mt-[48px] w-full">
              <p className="text-[12px] text-[#6a7282] leading-[19.5px]">
                By continuing, you agree to our <Link href="/terms" className="hover:text-[#101828] transition-colors font-medium">Terms of Service</Link> and <Link href="/privacy" className="hover:text-[#101828] transition-colors font-medium">Privacy Policy</Link>. Authorized personnel only.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (Hero Banner) - STRICT IMAGE ASPECT RATIO */}
        <div className="hidden lg:flex h-full relative rounded-br-[128px] rounded-tl-[128px] overflow-hidden shrink min-w-0">
          <img 
            src="/8425a4d57546d3446a8a6ff5d9d09844dad7f383.png" 
            alt="Background" 
            className="h-full w-auto max-w-[calc(100vw-650px)] object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(16,24,40,0.9)] via-[rgba(16,24,40,0.2)] to-transparent z-10 w-full h-full pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 right-0 z-20 text-white w-full p-[32px] mb-[64px] flex flex-col items-center justify-end text-center">
             <p className="font-['Inter:Medium',sans-serif] uppercase text-[#d1d5dc] text-[14px] tracking-[0.35px] font-medium leading-[20px] mb-[32px]">
               Premium Access
             </p>
             <p className="font-['Inter:Bold',sans-serif] font-bold text-[30px] leading-[37.5px] w-full max-w-[448px] mb-[128px]">
               "The best way to stay informed and inspired every day"
             </p>
             <div className="flex gap-[8px] justify-center items-center w-full px-[10%]">
               <div className="w-[32px] h-[4px] bg-white rounded-full transition-all"></div>
               <div className="w-[32px] h-[4px] bg-white/30 rounded-full"></div>
               <div className="w-[32px] h-[4px] bg-white/30 rounded-full"></div>
             </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Admin Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/admin" className="flex items-center gap-3">
              <img src="/Logo.png" alt="Truth Magazine" className="h-16 w-auto" />
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                Admin
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-4 lg:gap-6">
              {adminNav.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive 
                        ? 'bg-blue-50 text-blue-700 font-semibold' 
                        : 'text-gray-700 hover:text-blue-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-gray-700 hover:text-blue-700 font-medium transition-colors hover:underline">
              ← Back to Site
            </Link>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-[#101828] hover:bg-slate-800 text-white text-sm font-medium rounded-full transition-colors cursor-pointer shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <nav className="md:hidden bg-white border-b border-gray-200 px-4 py-2 flex gap-4 overflow-x-auto">
        {adminNav.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                isActive 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-gray-700 hover:text-blue-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
