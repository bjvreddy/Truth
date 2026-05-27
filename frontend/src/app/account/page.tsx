'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { BookOpen, Clock, Heart, CreditCard, Settings, LogOut, ChevronRight, Loader2, CheckCircle } from 'lucide-react'
import { subscriptionApi } from '@/lib/api'
import Header from '@/components/Header'

interface ReadingHistoryItem {
  id: string
  article_title: string
  magazine_title: string
  read_at: string
}

interface SubscriptionInfo {
  plan_name: string
  status: string
  end_date?: string
  remaining_quota?: number
}

export default function UserDashboard() {
  const { user, logout, isAuthenticated } = useAuth()
  const [activeTab, setActiveTab] = useState<'reading' | 'favorites' | 'subscription' | 'settings'>('reading')
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryItem[]>([])
  const [subscription, setSubscription] = useState<SubscriptionInfo>({
    plan_name: 'Free',
    status: 'active',
    remaining_quota: 2
  })
  const [successBanner, setSuccessBanner] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('payment') === 'success') {
        setSuccessBanner(true)
        const newUrl = window.location.pathname
        window.history.replaceState({}, '', newUrl)
      }
    }

    async function loadDashboardData() {
      try {
        setLoadingData(true)
        // 1. Fetch Subscriptions
        const subs = await subscriptionApi.getMySubscriptions()
        const activeSub = subs.find((s: any) => s.status === 'active' || s.is_active)
        if (activeSub) {
          setSubscription({
            plan_name: activeSub.plan?.name?.en || activeSub.plan?.name || 'Basic',
            status: activeSub.status,
            end_date: activeSub.end_date,
            remaining_quota: activeSub.remaining_quota !== null ? activeSub.remaining_quota : undefined
          })
        }

        // 2. Fetch Reading History
        try {
          const history = await subscriptionApi.getReadingHistory()
          setReadingHistory(
            Array.isArray(history)
              ? history.map((h: any) => ({
                  id: h.id || String(h.article_id),
                  article_title: h.article_title || 'Untitled Article',
                  magazine_title: h.magazine_title || 'Truth Magazine',
                  read_at: h.read_at || new Date().toISOString()
                }))
              : []
          )
        } catch (e) {
          console.error("Failed to load reading history:", e)
        }

      } catch (err) {
        console.error('Error loading dashboard data:', err)
      } finally {
        setLoadingData(false)
      }
    }

    if (isAuthenticated) {
      loadDashboardData()
    }
  }, [isAuthenticated])

  const handleLogout = async () => {
    setLoading(true)
    await logout()
    window.location.href = '/'
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Sign in to view your dashboard</h1>
          <Link href="/login" className="text-primary-600 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="container mx-auto px-4 py-8">
        {successBanner && (
          <div className="mb-8 max-w-4xl mx-auto bg-green-50 border border-green-200 rounded-2xl p-4 flex gap-3 text-green-800 shadow-sm">
            <CheckCircle className="w-6 h-6 flex-shrink-0 text-green-600" />
            <div>
              <p className="font-bold text-sm">Payment Successful!</p>
              <p className="text-xs text-green-700 mt-0.5">Thank you for subscribing! Your account has been upgraded and your premium access is now active.</p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-12 gap-8">
          {/* Sidebar */}
          <aside className="col-span-12 lg:col-span-3">
            <div className="bg-white rounded-xl border p-6">
              {/* User Info */}
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-lg">
                  {user?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="font-semibold">{user?.username || 'User'}</p>
                  <p className="text-sm text-gray-500">{user?.email || ''}</p>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('reading')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'reading'
                      ? 'bg-primary-50 text-primary-700'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <Clock className="w-5 h-5" />
                  Reading History
                </button>
                <button
                  onClick={() => setActiveTab('favorites')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'favorites'
                      ? 'bg-primary-50 text-primary-700'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <Heart className="w-5 h-5" />
                  Favorites
                </button>
                <button
                  onClick={() => setActiveTab('subscription')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'subscription'
                      ? 'bg-primary-50 text-primary-700'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  Subscription
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'settings'
                      ? 'bg-primary-50 text-primary-700'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                  Settings
                </button>
              </nav>

              {/* Logout */}
              <div className="mt-6 pt-6 border-t">
                <button
                  onClick={handleLogout}
                  disabled={loading}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <LogOut className="w-5 h-5" />
                  )}
                  Sign Out
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="col-span-12 lg:col-span-9">
            {/* Reading History Tab */}
            {activeTab === 'reading' && (
              <div className="bg-white rounded-xl border">
                <div className="p-6 border-b">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Reading History
                  </h2>
                </div>
                <div className="divide-y">
                  {readingHistory.length === 0 ? (
                    <div className="p-12 text-center">
                      <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No reading history yet</p>
                      <Link href="/magazines" className="text-primary-600 hover:underline mt-2 inline-block">
                        Start reading
                      </Link>
                    </div>
                  ) : (
                    readingHistory.map((item) => (
                      <div key={item.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <Link href={`/magazines/${item.id}`} className="block">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{item.article_title}</p>
                              <p className="text-sm text-gray-500">{item.magazine_title}</p>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-sm text-gray-400">
                                {new Date(item.read_at).toLocaleDateString()}
                              </span>
                              <ChevronRight className="w-4 h-4 text-gray-400" />
                            </div>
                          </div>
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Favorites Tab */}
            {activeTab === 'favorites' && (
              <div className="bg-white rounded-xl border">
                <div className="p-6 border-b">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    Your Favorites
                  </h2>
                </div>
                <div className="p-12 text-center">
                  <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No favorites yet</p>
                  <p className="text-sm text-gray-400 mt-2">
                    Save articles you love by tapping the heart icon
                  </p>
                </div>
              </div>
            )}

            {/* Subscription Tab */}
            {activeTab === 'subscription' && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl border">
                  <div className="p-6 border-b">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <CreditCard className="w-5 h-5" />
                      Current Subscription
                    </h2>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <p className="text-sm text-gray-500">Plan</p>
                        <p className="text-2xl font-bold">{subscription.plan_name}</p>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                        {subscription.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <div>
                        <p className="text-sm text-gray-500">Articles this month</p>
                        <p className="text-lg font-semibold">
                          {subscription.remaining_quota} remaining
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Renews on</p>
                        <p className="text-lg font-semibold">
                          {subscription.end_date
                            ? new Date(subscription.end_date).toLocaleDateString()
                            : 'N/A'}
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/plans"
                      className="block w-full py-3 px-4 bg-primary-600 text-white text-center rounded-lg font-medium hover:bg-primary-700 transition-colors"
                    >
                      Upgrade Plan
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-xl border">
                <div className="p-6 border-b">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Account Settings
                  </h2>
                </div>
                <div className="p-6 space-y-6">
                  <div>
                    <h3 className="font-medium mb-4">Language Preference</h3>
                    <select className="w-full py-2 px-3 border rounded-lg">
                      <option value="en">English</option>
                      <option value="te">Telugu</option>
                      <option value="hi">Hindi</option>
                    </select>
                  </div>
                  <div>
                    <h3 className="font-medium mb-4">Email Notifications</h3>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="w-4 h-4" defaultChecked />
                      <span>New magazine alerts</span>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
