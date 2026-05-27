'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Search, User, Mail, Calendar, Shield, Ban, CheckCircle, 
  Info, Activity, FileText, Video, X, Loader2, Award, Clock
} from 'lucide-react'
import { adminApi, plansApi } from '@/lib/api'
import { getLocalizedValue } from '@/lib/utils'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [plans, setPlans] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Filters
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [planFilter, setPlanFilter] = useState('')

  // Modal / Detail state
  const [selectedUser, setSelectedUser] = useState<any | null>(null)
  const [activeTab, setActiveTab] = useState<'profile' | 'subscription' | 'audit' | 'analytics'>('profile')
  const [auditLogs, setAuditLogs] = useState<any[]>([])
  const [activityLogs, setActivityLogs] = useState<any[]>([])
  const [modalLoading, setModalLoading] = useState(false)

  // Subscription Edit Form State
  const [selectedPlanId, setSelectedPlanId] = useState('')
  const [endDate, setEndDate] = useState('')
  const [notes, setNotes] = useState('')
  const [submittingSub, setSubmittingSub] = useState(false)

  const loadUsers = async () => {
    try {
      setError(null)
      const res = await adminApi.listUsers({
        search: search || undefined,
        status: statusFilter || undefined,
        plan: planFilter || undefined
      })
      const usersList = Array.isArray(res) ? res : (res as any).results || []
      setUsers(usersList)
    } catch (err: any) {
      console.error('Failed to load users:', err)
      setError(err.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const loadPlans = async () => {
    try {
      const res = await plansApi.list()
      const plansList = Array.isArray(res) ? res : (res as any).results || []
      setPlans(plansList)
    } catch (error) {
      console.error('Failed to load plans:', error)
    }
  }

  useEffect(() => {
    loadPlans()
  }, [])

  useEffect(() => {
    setLoading(true)
    const delayDebounce = setTimeout(() => {
      loadUsers()
    }, 300)
    return () => clearTimeout(delayDebounce)
  }, [search, statusFilter, planFilter])

  const handleOpenUserModal = async (user: any) => {
    setSelectedUser(user)
    setActiveTab('profile')
    setModalLoading(true)
    setAuditLogs([])
    setActivityLogs([])
    
    // Form pre-fill
    setSelectedPlanId(user.active_subscription?.plan_id || '')
    const defaultEnd = user.active_subscription?.end_date 
      ? new Date(user.active_subscription.end_date).toISOString().split('T')[0]
      : ''
    setEndDate(defaultEnd)
    setNotes('')

    try {
      // Load extra details
      const [fullUser, audits, activities] = await Promise.all([
        adminApi.getUser(user.id),
        adminApi.getUserAuditLogs(user.id),
        adminApi.getUserActivityLogs(user.id)
      ])
      setSelectedUser(fullUser)
      setAuditLogs(audits)
      setActivityLogs(activities)
    } catch (err) {
      console.error('Failed to load user details:', err)
    } finally {
      setModalLoading(false)
    }
  }

  const handleToggleStatus = async (userId: string, currentStatus: boolean) => {
    const actionText = currentStatus ? 'suspend' : 'activate'
    if (!confirm(`Are you sure you want to ${actionText} this user's account?`)) return

    try {
      const res = await adminApi.toggleUserStatus(userId)
      setUsers(users.map(u => u.id === userId ? { ...u, is_active: res.is_active } : u))
      if (selectedUser && selectedUser.id === userId) {
        setSelectedUser({ ...selectedUser, is_active: res.is_active })
      }
    } catch (error) {
      alert('Failed to update user status.')
      console.error(error)
    }
  }

  const handleAssignSubscription = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUser || !selectedPlanId) return

    setSubmittingSub(true)
    try {
      await adminApi.assignSubscription(selectedUser.id, {
        plan_id: selectedPlanId,
        end_date: endDate ? new Date(endDate).toISOString() : undefined,
        notes
      })
      
      // Reload user data
      const updatedUser = await adminApi.getUser(selectedUser.id)
      setSelectedUser(updatedUser)
      
      // Update in primary list
      setUsers(users.map(u => u.id === selectedUser.id ? updatedUser : u))

      // Refresh audits
      const audits = await adminApi.getUserAuditLogs(selectedUser.id)
      setAuditLogs(audits)

      alert('Subscription assigned successfully!')
      setNotes('')
    } catch (error: any) {
      alert(`Error assigning subscription: ${error.message || error}`)
    } finally {
      setSubmittingSub(false)
    }
  }

  // Statistics calculation helpers
  const totalUsersCount = users.length
  const activePremiumCount = users.filter(u => u.active_subscription?.tier_level === 2).length
  const activeBasicCount = users.filter(u => u.active_subscription?.tier_level === 1).length
  const suspendedCount = users.filter(u => !u.is_active).length

  if (error && (
    error.toLowerCase().includes('credential') || 
    error.toLowerCase().includes('authenticate') || 
    error.includes('401') || 
    error.includes('403') || 
    error.toLowerCase().includes('permission')
  )) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center border border-gray-200">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-6">
            You must be logged in as an administrator to view the User Directory.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/login?redirect=/admin/users"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
            >
              Log In as Administrator
            </Link>
            <Link
              href="/"
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <header className="bg-white border-b mb-8 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-gray-500 hover:text-gray-700 font-medium">
              ← Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">User & Subscribers Directory</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4">
        {/* Stats Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <User className="w-6 h-6" />
            </div>
            <div>
              <span className="text-sm text-gray-500">Total Users</span>
              <h3 className="text-2xl font-bold text-gray-900">{totalUsersCount}</h3>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6 flex items-center gap-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-sm text-gray-500">Premium Subscribers</span>
              <h3 className="text-2xl font-bold text-gray-900">{activePremiumCount}</h3>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6 flex items-center gap-4">
            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="text-sm text-gray-500">Basic Subscribers</span>
              <h3 className="text-2xl font-bold text-gray-900">{activeBasicCount}</h3>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6 flex items-center gap-4">
            <div className="p-3 bg-red-100 text-red-600 rounded-lg">
              <Ban className="w-6 h-6" />
            </div>
            <div>
              <span className="text-sm text-gray-500">Suspended Users</span>
              <h3 className="text-2xl font-bold text-gray-900">{suspendedCount}</h3>
            </div>
          </div>
        </div>

        {/* Search and Filters Toolbar */}
        <div className="bg-white rounded-xl border p-4 mb-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by username or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div className="flex flex-wrap w-full md:w-auto gap-4 items-center justify-end">
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Subscription Plans</option>
              {plans.map(plan => (
                <option key={plan.id} value={plan.id}>
                  {getLocalizedValue(plan.name)}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Account Statuses</option>
              <option value="active">Active Accounts</option>
              <option value="suspended">Suspended Accounts</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl border overflow-hidden shadow-sm">
          {loading ? (
            <div className="py-20 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : error ? (
            <div className="py-16 text-center flex flex-col items-center justify-center gap-2">
              <Info className="w-12 h-12 text-red-500" />
              <p className="font-semibold text-gray-900">Failed to load users</p>
              <p className="text-sm text-gray-500">{error}</p>
              <button
                onClick={() => {
                  setLoading(true)
                  loadUsers()
                }}
                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Current Subscription</th>
                  <th className="px-6 py-4">Registration Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm text-gray-700">
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 uppercase text-sm">
                          {user.username.slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{user.username}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <Mail className="w-3.5 h-3.5" />
                            {user.email || 'No email registered'}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {user.is_active ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                            <Ban className="w-3 h-3" /> Suspended
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {user.active_subscription ? (
                          <div className="flex flex-col">
                            <span className={`inline-fit w-fit px-2 py-0.5 text-xs font-semibold rounded uppercase ${
                              user.active_subscription.tier_level === 3 ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                              user.active_subscription.tier_level === 2 ? 'bg-purple-100 text-purple-800' :
                              'bg-indigo-100 text-indigo-800'
                            }`}>
                              {user.active_subscription.plan_name}
                            </span>
                            {user.active_subscription.end_date && (
                              <span className="text-[11px] text-gray-500 mt-1 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Expires: {new Date(user.active_subscription.end_date).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs italic">Free Plan (No active subscription)</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(user.date_joined).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => handleOpenUserModal(user)}
                            className="px-3 py-1.5 border rounded-lg hover:bg-gray-100 text-xs font-medium transition-colors"
                          >
                            Inspect Profile
                          </button>
                          <button
                            onClick={() => handleToggleStatus(user.id, user.is_active)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                              user.is_active 
                                ? 'bg-red-50 hover:bg-red-100 text-red-600' 
                                : 'bg-green-50 hover:bg-green-100 text-green-600'
                            }`}
                          >
                            {user.is_active ? 'Suspend' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-gray-500">
                      No users found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* User Details Slideover/Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border">
            {/* Modal Header */}
            <div className="p-6 border-b flex items-start justify-between bg-gray-50">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xl uppercase">
                  {selectedUser.username.slice(0, 2)}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedUser.username}</h2>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <Mail className="w-4 h-4 text-gray-400" />
                    {selectedUser.email || 'No email registered'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedUser(null)}
                className="p-1 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="flex border-b bg-gray-50 px-6 gap-6">
              {[
                { id: 'profile', label: 'Profile General', icon: User },
                { id: 'subscription', label: 'Subscription Settings', icon: Award },
                { id: 'audit', label: 'Admin Audit Log', icon: Shield },
                { id: 'analytics', label: 'Engagement Stats', icon: Activity },
              ].map(tab => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 py-3 border-b-2 font-medium text-sm transition-colors ${
                      isActive 
                        ? 'border-blue-600 text-blue-600' 
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {/* Modal Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {modalLoading ? (
                <div className="py-20 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
              ) : (
                <>
                  {/* Tab 1: Profile Info */}
                  {activeTab === 'profile' && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="border rounded-xl p-5 space-y-4">
                          <h4 className="font-semibold text-gray-900 border-b pb-2 flex items-center gap-2">
                            <Info className="w-4 h-4 text-blue-500" /> Account Information
                          </h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between"><span className="text-gray-500">Username:</span> <span className="font-medium text-gray-900">{selectedUser.username}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">First Name:</span> <span className="font-medium text-gray-900">{selectedUser.first_name || 'N/A'}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Last Name:</span> <span className="font-medium text-gray-900">{selectedUser.last_name || 'N/A'}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Registration Date:</span> <span className="font-medium text-gray-900">{new Date(selectedUser.date_joined).toLocaleDateString()}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Staff Privileges:</span> <span className={`font-semibold ${selectedUser.is_staff ? 'text-green-600' : 'text-gray-500'}`}>{selectedUser.is_staff ? 'Staff Member' : 'Regular User'}</span></div>
                          </div>
                        </div>

                        <div className="border rounded-xl p-5 space-y-4">
                          <h4 className="font-semibold text-gray-900 border-b pb-2 flex items-center gap-2">
                            <Shield className="w-4 h-4 text-purple-500" /> Preferences & Settings
                          </h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-500">Preferred Language:</span> 
                              <span className="font-medium text-gray-900 uppercase">
                                {selectedUser.profile?.preferred_language || 'en'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500">Push Notifications:</span> 
                              <span className="font-medium text-gray-900">
                                {selectedUser.profile?.notification_enabled ? 'Enabled' : 'Disabled'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500">Account status:</span> 
                              <span className={`font-semibold ${selectedUser.is_active ? 'text-green-600' : 'text-red-600'}`}>
                                {selectedUser.is_active ? 'Active' : 'Suspended'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 2: Subscription Manager */}
                  {activeTab === 'subscription' && (
                    <div className="space-y-6">
                      {/* Current Active Plan Status */}
                      <div className="p-5 border rounded-xl bg-blue-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                          <p className="text-xs font-semibold text-blue-600 uppercase">Current Subscriptions Status</p>
                          {selectedUser.active_subscription ? (
                            <div className="mt-1">
                              <h4 className="text-lg font-bold text-gray-900">{selectedUser.active_subscription.plan_name}</h4>
                              <p className="text-sm text-gray-500 mt-0.5">
                                Granted on: {new Date(selectedUser.active_subscription.start_date).toLocaleDateString()}
                                {selectedUser.active_subscription.end_date && (
                                  <> | Expires: {new Date(selectedUser.active_subscription.end_date).toLocaleDateString()}</>
                                )}
                              </p>
                            </div>
                          ) : (
                            <h4 className="text-base font-medium text-gray-500 mt-1">Free Tier (No active premium subscription)</h4>
                          )}
                        </div>
                        {selectedUser.active_subscription && (
                          <div className="flex flex-col text-xs text-gray-500 md:text-right">
                            <span>Quota Read This Month:</span>
                            <span className="text-sm font-semibold text-gray-900 mt-1">
                              {selectedUser.active_subscription.articles_read_this_month} / {selectedUser.active_subscription.max_articles_per_month || 'Unlimited'} Articles
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Manual Assignment Form */}
                      <form onSubmit={handleAssignSubscription} className="border rounded-xl p-5 space-y-4">
                        <h4 className="font-semibold text-gray-900 border-b pb-2">Manual Plan Grant / Update Override</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Select Subscription Plan</label>
                            <select
                              required
                              value={selectedPlanId}
                              onChange={(e) => setSelectedPlanId(e.target.value)}
                              className="w-full p-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">-- Choose Plan --</option>
                              {plans.map(p => (
                                <option key={p.id} value={p.id}>{getLocalizedValue(p.name)}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">End Expiration Date (Optional)</label>
                            <input
                              type="date"
                              value={endDate}
                              onChange={(e) => setEndDate(e.target.value)}
                              className="w-full p-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className="text-[10px] text-gray-400 mt-1">Leave empty to use plan defaults or for Lifetime plans.</p>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Administrative Notes</label>
                          <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Add reason for manually granting or updating subscription plan..."
                            rows={3}
                            className="w-full p-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={submittingSub}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium text-sm rounded-lg flex items-center gap-2 transition-colors ml-auto shadow-sm"
                        >
                          {submittingSub && <Loader2 className="w-4 h-4 animate-spin" />}
                          Update Subscription Plan
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Tab 3: Admin Audit Log */}
                  {activeTab === 'audit' && (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900 border-b pb-2">Manual Subscription Modifications</h4>
                      {auditLogs.length > 0 ? (
                        <div className="border rounded-xl overflow-hidden divide-y">
                          {auditLogs.map((log: any) => (
                            <div key={log.id} className="p-4 hover:bg-gray-50 flex items-start gap-4 text-sm">
                              <div className="p-2 bg-yellow-100 text-yellow-700 rounded-lg">
                                <Shield className="w-4 h-4" />
                              </div>
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-gray-900 uppercase">{log.action}</span>
                                  <span className="text-xs text-gray-400 flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    {new Date(log.timestamp).toLocaleString()}
                                  </span>
                                </div>
                                <p className="text-gray-600">
                                  Changed from <span className="font-semibold text-gray-800">{log.old_plan_name}</span> to{' '}
                                  <span className="font-semibold text-blue-600">{log.new_plan_name}</span> by Admin{' '}
                                  <span className="font-semibold text-gray-800">{log.admin_username || 'System'}</span>.
                                </p>
                                {log.end_date && (
                                  <p className="text-[11px] text-gray-500">
                                    Expiration date set to: {new Date(log.end_date).toLocaleDateString()}
                                  </p>
                                )}
                                {log.notes && (
                                  <div className="mt-2 bg-gray-50 border-l-2 border-gray-300 p-2 text-xs italic text-gray-500">
                                    Notes: {log.notes}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-center py-12 text-gray-500 text-sm">
                          No manual subscription grants have been made for this user.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Tab 4: Engagement Analytics */}
                  {activeTab === 'analytics' && (
                    <div className="space-y-6">
                      {/* Metric Widgets */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="border rounded-xl p-5 flex items-center gap-4 shadow-sm bg-blue-50/20">
                          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                            <FileText className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="text-xs text-gray-500">Articles Read</span>
                            <h3 className="text-2xl font-bold text-gray-900">{selectedUser.profile?.total_articles_read || 0}</h3>
                          </div>
                        </div>
                        <div className="border rounded-xl p-5 flex items-center gap-4 shadow-sm bg-green-50/20">
                          <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                            <FileText className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="text-xs text-gray-500">PDF Pages Viewed</span>
                            <h3 className="text-2xl font-bold text-gray-900">{selectedUser.profile?.total_pdf_pages_read || 0}</h3>
                          </div>
                        </div>
                        <div className="border rounded-xl p-5 flex items-center gap-4 shadow-sm bg-orange-50/20">
                          <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
                            <Video className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="text-xs text-gray-500">Videos Watched</span>
                            <h3 className="text-2xl font-bold text-gray-900">{selectedUser.profile?.total_videos_watched || 0}</h3>
                          </div>
                        </div>
                      </div>

                      {/* Recent Detailed Activity Logs */}
                      <div className="space-y-4">
                        <h4 className="font-semibold text-gray-900 border-b pb-2 flex items-center gap-2">
                          <Activity className="w-4 h-4 text-blue-500" /> Recent Activities (30 Days Log)
                        </h4>
                        {activityLogs.length > 0 ? (
                          <div className="border rounded-xl divide-y overflow-hidden max-h-[300px] overflow-y-auto">
                            {activityLogs.map((activity: any) => {
                              const isArticle = activity.activity_type === 'article_read'
                              const isPDF = activity.activity_type === 'pdf_page_view'
                              return (
                                <div key={activity.id} className="p-3 hover:bg-gray-50 flex items-center justify-between text-sm">
                                  <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${
                                      isArticle ? 'bg-blue-100 text-blue-600' :
                                      isPDF ? 'bg-green-100 text-green-600' :
                                      'bg-orange-100 text-orange-600'
                                    }`}>
                                      {isArticle ? <FileText className="w-4 h-4" /> :
                                       isPDF ? <FileText className="w-4 h-4" /> :
                                       <Video className="w-4 h-4" />}
                                    </div>
                                    <div>
                                      <p className="font-medium text-gray-900">
                                        {isArticle ? 'Read Article' :
                                         isPDF ? 'Viewed PDF Page' :
                                         'Watched Video'}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        {activity.details?.title}
                                        {activity.details?.page_number !== undefined && (
                                          <span className="ml-1 font-semibold text-gray-700">
                                            (Page {activity.details.page_number})
                                          </span>
                                        )}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="text-xs text-gray-400">
                                    {new Date(activity.timestamp).toLocaleDateString()} at{' '}
                                    {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                              )
                            })}
                          </div>
                        ) : (
                          <p className="text-center py-12 text-gray-500 text-sm">
                            No reading or viewing activity recorded for this user.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
