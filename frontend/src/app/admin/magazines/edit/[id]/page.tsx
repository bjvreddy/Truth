'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Save } from 'lucide-react'

interface Magazine {
  id: string
  title: { en: string; te: string; hi: string }
  subtitle: { en: string; te: string; hi: string }
  slug: string
  edition_number: number
  edition_date: string
  category_id: string
  tags: string[]
  is_premium: boolean
  status: string
}

export default function AdminEditMagazinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState<any[]>([])
  const [magazine, setMagazine] = useState<Magazine | null>(null)
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null)

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'
        
        // Fetch Categories
        const catRes = await fetch(`${API_BASE_URL}/categories/`)
        const catData = await catRes.json()
        setCategories(Array.isArray(catData) ? catData : catData.results || [])

        // Fetch Magazine
        const magRes = await fetch(`${API_BASE_URL}/magazines/${id}/`, {
          credentials: 'include'
        })
        if (!magRes.ok) throw new Error('Failed to fetch magazine')
        const magData = await magRes.json()
        
        // Transform for form
        setMagazine({
          ...magData,
          category_id: magData.category?.id || '',
          tags: Array.isArray(magData.tags) ? magData.tags : []
        })
      } catch (error) {
        console.error(error)
        showToast('Error loading data', 'error')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!magazine) return

    showToast('Saving changes...', 'success')
    
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'
      
      const response = await fetch(`${API_BASE_URL}/magazines/${id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(magazine),
        credentials: 'include'
      })

      if (!response.ok) throw new Error('Failed to save magazine')

      showToast('Magazine updated successfully!', 'success')
      setTimeout(() => {
        router.push('/admin/magazines')
      }, 1500)
    } catch (error) {
      showToast('Error saving changes', 'error')
    }
  }


  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div></div>
  if (!magazine) return <div className="text-center py-20">Magazine not found</div>

  return (
    <div className="max-w-4xl mx-auto pb-20">
      {toast && (
        <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'} z-50`}>
          {toast.message}
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <Link href="/admin/magazines" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
          <ChevronLeft className="w-4 h-4" />
          Back to Magazines
        </Link>
        <div className="flex gap-4">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold"
          >
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        <div className="bg-white rounded-2xl shadow-sm border p-8 space-y-6">
          <h2 className="text-xl font-bold border-b pb-4">Basic Information</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title (English)</label>
                <input
                  type="text"
                  value={magazine.title?.en ?? ''}
                  onChange={(e) => setMagazine({ ...magazine, title: { ...magazine.title, en: e.target.value } })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Title (Telugu)</label>
                <input
                  type="text"
                  value={magazine.title?.te ?? ''}
                  onChange={(e) => setMagazine({ ...magazine, title: { ...magazine.title, te: e.target.value } })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Edition Number</label>
                <input
                  type="number"
                  value={magazine.edition_number ?? ''}
                  onChange={(e) => setMagazine({ ...magazine, edition_number: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select
                  value={magazine.category_id ?? ''}
                  onChange={(e) => setMagazine({ ...magazine, category_id: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name?.en ?? 'Unnamed'}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>


      </form>
    </div>
  )
}
