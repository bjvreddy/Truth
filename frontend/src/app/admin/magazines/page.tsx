'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Search, BookOpen, Edit, Trash2, Eye, User, ChevronDown, Loader2 } from 'lucide-react'
import { LanguageSwitcher, useTranslation, useLocale } from '@/lib/i18n'

interface Magazine {
  id: string
  title: { en: string }
  slug: string
  edition_number: number
  status: string
  is_premium: boolean
  article_count: number
}

export default function AdminMagazinesPage() {
  const { locale } = useLocale()
  const tr = useTranslation()
  const [magazines, setMagazines] = useState<Magazine[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const fetchMagazines = async () => {
    setLoading(true)
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'
      const response = await fetch(`${API_BASE_URL}/magazines/admin_list/`, {
        credentials: 'include'
      })
      if (!response.ok) throw new Error('Failed to fetch magazines')
      const data = await response.json()
      setMagazines(data)
    } catch (error) {
      console.error('Error fetching magazines:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMagazines()
  }, [])

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'
      const response = await fetch(`${API_BASE_URL}/magazines/${id}/`, {
        method: 'DELETE',
        credentials: 'include'
      })
      if (!response.ok) throw new Error('Failed to delete magazine')
      
      // Refresh the list
      fetchMagazines()
    } catch (error) {
      alert('Failed to delete magazine')
      console.error(error)
    }
  }

  const filteredMagazines = magazines.filter(mag => {
    const titleEn = mag.title?.en || ''
    const matchesSearch = titleEn.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'All Status' || mag.status.toLowerCase() === statusFilter.toLowerCase()
    return matchesSearch && matchesStatus
  })

  return (
    <div>
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{tr({ en: 'Magazines', te: 'మ్యాగజైన్లు', hi: 'पत्रिकाएं' })}</h1>
          <Link
            href="/admin/magazines/new"
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            <Plus className="w-5 h-5" />
            {tr({ en: 'Add New Magazine', te: 'కొత్త మ్యాగజైన్', hi: 'नई पत्रिका जोड़ें' })}
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm mb-8 p-6 border border-gray-100 flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={tr({ en: 'Search magazines...', te: 'మ్యాగజైన్లను వెతకండి...', hi: 'पत्रिकाएं खोजें...' })}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-48 px-4 py-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all shadow-sm"
          >
            <option>All Status</option>
            <option>Published</option>
            <option>Draft</option>
            <option>Review</option>
            <option>Archived</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
          {loading ? (
            <div className="p-24 text-center">
              <Loader2 className="w-10 h-10 animate-spin text-blue-700 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">Loading magazines...</p>
            </div>
          ) : filteredMagazines.length === 0 ? (
            <div className="p-24 text-center">
              <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-200" />
              <p className="text-gray-500 text-lg font-medium">No magazines found.</p>
              <button onClick={() => { setSearch(''); setStatusFilter('All Status'); }} className="mt-4 text-blue-700 font-bold hover:underline">Clear filters</button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50/50 border-b border-gray-100">
                  <tr>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Magazine</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Edition</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Articles</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Access</th>
                    <th className="px-8 py-5 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredMagazines.map((mag) => (
                    <tr key={mag.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-16 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0 group-hover:border-blue-200 transition-colors">
                            <BookOpen className="w-6 h-6 text-gray-300 group-hover:text-blue-300" />
                          </div>
                          <span className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{mag.title?.en || 'Untitled'}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-sm font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded">#{mag.edition_number}</span>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1.5 text-[10px] font-bold rounded-lg uppercase tracking-wider ${
                          mag.status === 'published' ? 'bg-green-100 text-green-700' :
                          mag.status === 'draft' ? 'bg-gray-100 text-gray-600' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {mag.status}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-sm font-bold text-gray-700">{mag.article_count}</span>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1.5 text-[10px] font-bold rounded-lg uppercase tracking-wider ${mag.is_premium ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {mag.is_premium ? 'Premium' : 'Free'}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                          <Link 
                            href={`/admin/magazines/view/${mag.id}`}
                            className="p-2 bg-white hover:bg-blue-50 border border-gray-100 rounded-xl text-gray-400 hover:text-blue-700 transition-all shadow-sm" 
                            title="View"
                          >
                            <Eye className="w-5 h-5" />
                          </Link>
                          <Link 
                            href={`/admin/magazines/edit/${mag.id}`}
                            className="p-2 bg-white hover:bg-blue-50 border border-gray-100 rounded-xl text-gray-400 hover:text-blue-700 transition-all shadow-sm" 
                            title="Edit"
                          >
                            <Edit className="w-5 h-5" />
                          </Link>
                          <button 
                            onClick={() => handleDelete(mag.id, mag.title?.en || 'Magazine')}
                            className="p-2 bg-white hover:bg-red-50 border border-gray-100 rounded-xl text-gray-400 hover:text-red-600 transition-all shadow-sm" 
                            title="Delete"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
  )
}
