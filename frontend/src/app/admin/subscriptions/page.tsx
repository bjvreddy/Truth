'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Edit, Trash2, DollarSign, Check, X, Loader2 } from 'lucide-react'
import { SubscriptionPlan } from '@/lib/types'
import { getLocalizedValue } from '@/lib/utils'
import { fetchApi } from '@/lib/api'

export default function PlanManagementPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null)
  const [addingPlan, setAddingPlan] = useState<Partial<SubscriptionPlan> | null>(null)
  const [saving, setSaving] = useState(false)

  const fetchPlans = async () => {
    try {
      const data: any = await fetchApi('/admin/plans/')
      setPlans(data.results || data)
    } catch (error) {
      console.error('Failed to fetch plans:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPlans()
  }, [])

  const handleSavePlan = async () => {
    if (!editingPlan) return
    setSaving(true)

    try {
      const updated = await fetchApi<SubscriptionPlan>(`/admin/plans/${editingPlan.id}/`, {
        method: 'PATCH',
        body: editingPlan
      })
      setPlans(plans.map(p => p.id === updated.id ? updated : p))
      setEditingPlan(null)
    } catch (error: any) {
      console.error('Failed to save plan:', error)
      alert(`Failed to save plan: ${error.message || 'An error occurred'}`)
    } finally {
      setSaving(false)
    }
  }

  const handleCreatePlan = async () => {
    if (!addingPlan) return
    if (!addingPlan.slug) {
      alert('Slug is required.')
      return
    }
    if (!addingPlan.name?.en || !addingPlan.name?.te || !addingPlan.name?.hi) {
      alert('Name in English, Telugu, and Hindi are all required to support localization.')
      return
    }
    setSaving(true)

    try {
      const created = await fetchApi<SubscriptionPlan>('/admin/plans/', {
        method: 'POST',
        body: addingPlan
      })
      setPlans([...plans, created])
      setAddingPlan(null)
    } catch (error: any) {
      console.error('Failed to create plan:', error)
      alert(`Failed to create plan: ${error.message || 'An error occurred'}`)
    } finally {
      setSaving(false)
    }
  }

  const handleDeletePlan = async (planId: string) => {
    if (!confirm('Are you sure you want to delete this plan?')) return

    try {
      await fetchApi(`/admin/plans/${planId}/`, {
        method: 'DELETE'
      })
      setPlans(plans.filter(p => p.id !== planId))
    } catch (error: any) {
      console.error('Failed to delete plan:', error)
      alert(`Failed to delete plan: ${error.message || 'An error occurred'}`)
    }
  }

  const initiateAddPlan = () => {
    setAddingPlan({
      slug: '',
      name: { en: '', te: '', hi: '' },
      description: { en: '', te: '', hi: '' },
      price_monthly: 0,
      price_yearly: 0,
      price_lifetime: undefined,
      currency: 'USD',
      duration_days: 30,
      tier_level: 1, // Basic
      max_articles_per_month: 10,
      is_active: true,
      sort_order: plans.length + 1
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b mb-6">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-gray-500 hover:text-gray-700">
              ← Back
            </Link>
            <h1 className="text-xl font-bold">Subscription Plans</h1>
          </div>
          <button 
            onClick={initiateAddPlan}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Plan
          </button>
        </div>
      </header>

      <div className="container mx-auto px-4">
        <div className="bg-white rounded-xl border overflow-hidden shadow-sm">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-4 font-semibold text-gray-600 text-sm">Plan</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600 text-sm">Pricing</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600 text-sm">Tier</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600 text-sm">Article Limit</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600 text-sm">Status</th>
                <th className="text-right px-6 py-4 font-semibold text-gray-600 text-sm">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {plans.length > 0 ? (
                plans.map((plan) => (
                  <tr key={plan.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-gray-900">{getLocalizedValue(plan.name)}</p>
                        <p className="text-xs text-gray-400">{plan.slug}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <div className="flex flex-col gap-0.5">
                        {plan.price_monthly !== undefined && plan.price_monthly !== null ? (
                          <span className="flex items-center gap-0.5 font-medium"><DollarSign className="w-3.5 h-3.5 text-gray-400" />{plan.price_monthly}/mo</span>
                        ) : null}
                        {plan.price_yearly !== undefined && plan.price_yearly !== null ? (
                          <span className="flex items-center gap-0.5 text-xs text-gray-500"><DollarSign className="w-3 h-3 text-gray-400" />{plan.price_yearly}/yr</span>
                        ) : null}
                        {plan.price_lifetime !== undefined && plan.price_lifetime !== null ? (
                          <span className="flex items-center gap-0.5 text-xs text-indigo-600 font-semibold"><DollarSign className="w-3 h-3 text-indigo-400" />{plan.price_lifetime} lifetime</span>
                        ) : null}
                        {plan.price_monthly === undefined && plan.price_yearly === undefined && plan.price_lifetime === undefined && (
                          <span className="text-green-600 font-medium">Free</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 bg-gray-100 rounded-full text-xs font-medium text-gray-800">
                        {['', 'Basic', 'Monthly', 'Yearly', 'Lifetime'][plan.tier_level] || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {plan.max_articles_per_month || 'Unlimited'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {plan.is_active ? (
                        <span className="inline-flex items-center gap-1 text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">
                          <Check className="w-3.5 h-3.5" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-600 font-medium bg-red-50 px-2 py-0.5 rounded-full">
                          <X className="w-3.5 h-3.5" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditingPlan(plan)}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Plan"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePlan(plan.id)}
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Plan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500 text-sm">
                    No subscription plans found. Click "Add Plan" to create your first plan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {addingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setAddingPlan(null)} />
          <div className="relative bg-white rounded-xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h2 className="text-lg font-bold text-gray-900">Add Subscription Plan</h2>
              <button onClick={() => setAddingPlan(null)} className="p-1 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Tier Level */}
              <div className="mb-2 border-b pb-4">
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Tier Level</label>
                <select
                  value={addingPlan.tier_level}
                  onChange={(e) => {
                    const tier = parseInt(e.target.value)
                    let updates = { tier_level: tier, duration_days: 30, price_monthly: addingPlan.price_monthly, price_yearly: addingPlan.price_yearly, price_lifetime: addingPlan.price_lifetime }
                    if (tier === 1) { updates.duration_days = 30; updates.price_monthly = undefined; updates.price_yearly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 2) { updates.duration_days = 30; updates.price_yearly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 3) { updates.duration_days = 365; updates.price_monthly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 4) { updates.duration_days = 5475; updates.price_monthly = undefined; updates.price_yearly = undefined; }
                    setAddingPlan({ ...addingPlan, ...updates })
                  }}
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value={1}>Basic (1)</option>
                  <option value={2}>Monthly (2)</option>
                  <option value={3}>Yearly (3)</option>
                  <option value={4}>Lifetime (4)</option>
                </select>
              </div>

              {/* Slug */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Slug (URL identifier)</label>
                <input
                  type="text"
                  placeholder="e.g. premium-tier"
                  value={addingPlan.slug}
                  onChange={(e) => setAddingPlan({ ...addingPlan, slug: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Multilingual Names */}
              <div className="border p-3 rounded-lg bg-gray-50">
                <span className="block text-xs font-bold text-gray-600 uppercase mb-2">Localized Names</span>
                <div className="grid gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Name (English)</label>
                    <input
                      type="text"
                      placeholder="e.g. Premium Plan"
                      value={addingPlan.name?.en || ''}
                      onChange={(e) => setAddingPlan({
                        ...addingPlan,
                        name: { ...addingPlan.name, en: e.target.value, te: addingPlan.name?.te || '', hi: addingPlan.name?.hi || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Name (Telugu)</label>
                    <input
                      type="text"
                      placeholder="ఉదాహరణ: ప్రీమియం ప్లాన్"
                      value={addingPlan.name?.te || ''}
                      onChange={(e) => setAddingPlan({
                        ...addingPlan,
                        name: { ...addingPlan.name, te: e.target.value, en: addingPlan.name?.en || '', hi: addingPlan.name?.hi || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Name (Hindi)</label>
                    <input
                      type="text"
                      placeholder="जैसे: प्रीमियम प्लान"
                      value={addingPlan.name?.hi || ''}
                      onChange={(e) => setAddingPlan({
                        ...addingPlan,
                        name: { ...addingPlan.name, hi: e.target.value, en: addingPlan.name?.en || '', te: addingPlan.name?.te || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Multilingual Descriptions */}
              <div className="border p-3 rounded-lg bg-gray-50">
                <span className="block text-xs font-bold text-gray-600 uppercase mb-2">Localized Descriptions</span>
                <div className="grid gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Description (English)</label>
                    <input
                      type="text"
                      placeholder="e.g. Unlimited access to all stories"
                      value={addingPlan.description?.en || ''}
                      onChange={(e) => setAddingPlan({
                        ...addingPlan,
                        description: { ...addingPlan.description, en: e.target.value, te: addingPlan.description?.te || '', hi: addingPlan.description?.hi || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Description (Telugu)</label>
                    <input
                      type="text"
                      placeholder="ఉదాహరణ: అన్ని వ్యాసాలకు అపరిమిత ప్రాప్తి"
                      value={addingPlan.description?.te || ''}
                      onChange={(e) => setAddingPlan({
                        ...addingPlan,
                        description: { ...addingPlan.description, te: e.target.value, en: addingPlan.description?.en || '', hi: addingPlan.description?.hi || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Description (Hindi)</label>
                    <input
                      type="text"
                      placeholder="जैसे: सभी लेखों तक असीमित पहुंच"
                      value={addingPlan.description?.hi || ''}
                      onChange={(e) => setAddingPlan({
                        ...addingPlan,
                        description: { ...addingPlan.description, hi: e.target.value, en: addingPlan.description?.en || '', te: addingPlan.description?.te || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing Row */}
              <div className="grid gap-4">
                {addingPlan.tier_level === 1 && (
                  <p className="text-sm text-gray-500 italic">Basic tier plans are free and do not require pricing.</p>
                )}
                {addingPlan.tier_level === 2 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Monthly Price ($)</label>
                    <input type="number" step="0.01" value={addingPlan.price_monthly ?? ''} onChange={(e) => setAddingPlan({...addingPlan, price_monthly: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
                {addingPlan.tier_level === 3 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Yearly Price ($)</label>
                    <input type="number" step="0.01" value={addingPlan.price_yearly ?? ''} onChange={(e) => setAddingPlan({...addingPlan, price_yearly: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
                {addingPlan.tier_level === 4 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Lifetime Price ($)</label>
                    <input type="number" step="0.01" value={addingPlan.price_lifetime ?? ''} onChange={(e) => setAddingPlan({...addingPlan, price_lifetime: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
              </div>

              {/* Limits Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Article Limit/Mo</label>
                  <input
                    type="number"
                    placeholder="Blank for unlimited"
                    value={addingPlan.max_articles_per_month ?? ''}
                    onChange={(e) => setAddingPlan({
                      ...addingPlan,
                      max_articles_per_month: e.target.value !== '' ? parseInt(e.target.value) : undefined
                    })}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Duration Days</label>
                  <input
                    type="number"
                    placeholder="Default 30"
                    value={addingPlan.duration_days ?? ''}
                    onChange={(e) => setAddingPlan({
                      ...addingPlan,
                      duration_days: e.target.value !== '' ? parseInt(e.target.value) : 30
                    })}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Status checkboxes */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={addingPlan.is_active}
                    onChange={(e) => setAddingPlan({ ...addingPlan, is_active: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 font-medium">Active</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
              <button
                onClick={() => setAddingPlan(null)}
                className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePlan}
                disabled={saving}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 flex items-center gap-1.5"
              >
                {saving ? 'Creating...' : 'Create Plan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setEditingPlan(null)} />
          <div className="relative bg-white rounded-xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h2 className="text-lg font-bold text-gray-900">Edit Subscription Plan</h2>
              <button onClick={() => setEditingPlan(null)} className="p-1 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Tier Level */}
              <div className="mb-2 border-b pb-4">
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Tier Level</label>
                <select
                  value={editingPlan.tier_level}
                  onChange={(e) => {
                    const tier = parseInt(e.target.value)
                    let updates = { tier_level: tier, duration_days: 30, price_monthly: editingPlan.price_monthly, price_yearly: editingPlan.price_yearly, price_lifetime: editingPlan.price_lifetime }
                    if (tier === 1) { updates.duration_days = 30; updates.price_monthly = undefined; updates.price_yearly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 2) { updates.duration_days = 30; updates.price_yearly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 3) { updates.duration_days = 365; updates.price_monthly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 4) { updates.duration_days = 5475; updates.price_monthly = undefined; updates.price_yearly = undefined; }
                    setEditingPlan({ ...editingPlan, ...updates })
                  }}
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value={1}>Basic (1)</option>
                  <option value={2}>Monthly (2)</option>
                  <option value={3}>Yearly (3)</option>
                  <option value={4}>Lifetime (4)</option>
                </select>
              </div>

              {/* Slug */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Slug (URL identifier)</label>
                <input
                  type="text"
                  value={editingPlan.slug}
                  disabled
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-100 text-gray-500 cursor-not-allowed focus:outline-none"
                />
              </div>

              {/* Multilingual Names */}
              <div className="border p-3 rounded-lg bg-gray-50">
                <span className="block text-xs font-bold text-gray-600 uppercase mb-2">Localized Names</span>
                <div className="grid gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Name (English)</label>
                    <input
                      type="text"
                      value={editingPlan.name?.en || ''}
                      onChange={(e) => setEditingPlan({
                        ...editingPlan,
                        name: { ...editingPlan.name, en: e.target.value, te: editingPlan.name?.te || '', hi: editingPlan.name?.hi || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Name (Telugu)</label>
                    <input
                      type="text"
                      value={editingPlan.name?.te || ''}
                      onChange={(e) => setEditingPlan({
                        ...editingPlan,
                        name: { ...editingPlan.name, te: e.target.value, en: editingPlan.name?.en || '', hi: editingPlan.name?.hi || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Name (Hindi)</label>
                    <input
                      type="text"
                      value={editingPlan.name?.hi || ''}
                      onChange={(e) => setEditingPlan({
                        ...editingPlan,
                        name: { ...editingPlan.name, hi: e.target.value, en: editingPlan.name?.en || '', te: editingPlan.name?.te || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Multilingual Descriptions */}
              <div className="border p-3 rounded-lg bg-gray-50">
                <span className="block text-xs font-bold text-gray-600 uppercase mb-2">Localized Descriptions</span>
                <div className="grid gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Description (English)</label>
                    <input
                      type="text"
                      value={editingPlan.description?.en || ''}
                      onChange={(e) => setEditingPlan({
                        ...editingPlan,
                        description: { ...editingPlan.description, en: e.target.value, te: editingPlan.description?.te || '', hi: editingPlan.description?.hi || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Description (Telugu)</label>
                    <input
                      type="text"
                      value={editingPlan.description?.te || ''}
                      onChange={(e) => setEditingPlan({
                        ...editingPlan,
                        description: { ...editingPlan.description, te: e.target.value, en: editingPlan.description?.en || '', hi: editingPlan.description?.hi || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Description (Hindi)</label>
                    <input
                      type="text"
                      value={editingPlan.description?.hi || ''}
                      onChange={(e) => setEditingPlan({
                        ...editingPlan,
                        description: { ...editingPlan.description, hi: e.target.value, en: editingPlan.description?.en || '', te: editingPlan.description?.te || '' }
                      })}
                      className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing Row */}
              <div className="grid gap-4">
                {editingPlan.tier_level === 1 && (
                  <p className="text-sm text-gray-500 italic">Basic tier plans are free and do not require pricing.</p>
                )}
                {editingPlan.tier_level === 2 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Monthly Price ($)</label>
                    <input type="number" step="0.01" value={editingPlan.price_monthly ?? ''} onChange={(e) => setEditingPlan({...editingPlan, price_monthly: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
                {editingPlan.tier_level === 3 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Yearly Price ($)</label>
                    <input type="number" step="0.01" value={editingPlan.price_yearly ?? ''} onChange={(e) => setEditingPlan({...editingPlan, price_yearly: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
                {editingPlan.tier_level === 4 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Lifetime Price ($)</label>
                    <input type="number" step="0.01" value={editingPlan.price_lifetime ?? ''} onChange={(e) => setEditingPlan({...editingPlan, price_lifetime: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
              </div>

              {/* Limits Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Article Limit/Mo</label>
                  <input
                    type="number"
                    value={editingPlan.max_articles_per_month ?? ''}
                    onChange={(e) => setEditingPlan({
                      ...editingPlan,
                      max_articles_per_month: e.target.value !== '' ? parseInt(e.target.value) : undefined
                    })}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Duration Days</label>
                  <input
                    type="number"
                    value={editingPlan.duration_days ?? ''}
                    onChange={(e) => setEditingPlan({
                      ...editingPlan,
                      duration_days: e.target.value !== '' ? parseInt(e.target.value) : 30
                    })}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Status checkboxes */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editingPlan.is_active}
                    onChange={(e) => setEditingPlan({ ...editingPlan, is_active: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 font-medium">Active</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
              <button
                onClick={() => setEditingPlan(null)}
                className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePlan}
                disabled={saving}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 flex items-center gap-1.5"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
