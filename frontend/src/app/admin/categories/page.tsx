'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Edit, Trash2, GripVertical, Loader2, Check, X } from 'lucide-react'
import { Category } from '@/lib/types'
import { fetchApi } from '@/lib/api'

export default function CategoryManagementPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [showNewForm, setShowNewForm] = useState(false)
  const [newCategory, setNewCategory] = useState({
    name_en: '',
    name_te: '',
    name_hi: '',
    slug: '',
    description_en: '',
    sort_order: 0
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function fetchCategories() {
      try {
        const data: any = await fetchApi('/categories/admin_list/')
        setCategories(data.results || data)
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCategories()
  }, [])

  const handleSaveCategory = async () => {
    if (editingCategory) {
      setSaving(true)
      try {
        const updated = await fetchApi<Category>(`/categories/${editingCategory.id}/`, {
          method: 'PATCH',
          body: {
            name: { en: editingCategory.name.en, te: editingCategory.name.te, hi: editingCategory.name.hi },
            slug: editingCategory.slug,
            description: { en: editingCategory.description?.en || '' },
            sort_order: editingCategory.sort_order,
            is_active: editingCategory.is_active
          }
        })
        setCategories(categories.map(c => c.id === updated.id ? updated : c))
        setEditingCategory(null)
      } catch (error) {
        console.error('Failed to update category:', error)
      }
      setSaving(false)
    } else if (showNewForm) {
      setSaving(true)
      try {
        const created = await fetchApi<Category>('/categories/', {
          method: 'POST',
          body: {
            name: { en: newCategory.name_en, te: newCategory.name_te, hi: newCategory.name_hi },
            slug: newCategory.slug,
            description: { en: newCategory.description_en },
            sort_order: newCategory.sort_order
          }
        })
        setCategories([...categories, created])
        setShowNewForm(false)
        setNewCategory({ name_en: '', name_te: '', name_hi: '', slug: '', description_en: '', sort_order: 0 })
      } catch (error) {
        console.error('Failed to create category:', error)
      }
      setSaving(false)
    }
  }

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return

    try {
      await fetchApi(`/categories/${categoryId}/`, { method: 'DELETE' })
      setCategories(categories.filter(c => c.id !== categoryId))
    } catch (error) {
      console.error('Failed to delete category:', error)
    }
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
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-gray-500 hover:text-gray-700">← Back</Link>
            <h1 className="text-xl font-bold">Categories</h1>
          </div>
          <button
            onClick={() => setShowNewForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-4 font-medium text-gray-600 w-10"></th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Name</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Slug</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Sort Order</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Status</th>
                <th className="text-right px-6 py-4 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {categories.map((category) => (
                <tr key={category.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <GripVertical className="w-4 h-4 text-gray-400 cursor-grab" />
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium">{category.name?.en}</p>
                      {category.name?.te && <p className="text-sm text-gray-500">{category.name.te}</p>}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{category.slug}</td>
                  <td className="px-6 py-4">{category.sort_order}</td>
                  <td className="px-6 py-4">
                    {category.is_active ? (
                      <span className="flex items-center gap-1 text-green-600"><Check className="w-4 h-4" /> Active</span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-600"><X className="w-4 h-4" /> Inactive</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setEditingCategory(category)}
                        className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.id)}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New/Edit Modal */}
      {(showNewForm || editingCategory) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => { setShowNewForm(false); setEditingCategory(null); }} />
          <div className="relative bg-white rounded-xl shadow-2xl max-w-lg w-full mx-4 p-6">
            <h2 className="text-lg font-bold mb-4">{editingCategory ? 'Edit Category' : 'New Category'}</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name (English) *</label>
                <input
                  type="text"
                  value={editingCategory?.name?.en || newCategory.name_en}
                  onChange={(e) => {
                    if (editingCategory) {
                      setEditingCategory({ ...editingCategory, name: { ...editingCategory.name, en: e.target.value } })
                    } else {
                      setNewCategory({ ...newCategory, name_en: e.target.value })
                    }
                  }}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telugu Name</label>
                  <input
                    type="text"
                    value={editingCategory?.name?.te || newCategory.name_te}
                    onChange={(e) => {
                      if (editingCategory) {
                        setEditingCategory({ ...editingCategory, name: { ...editingCategory.name, te: e.target.value } })
                      } else {
                        setNewCategory({ ...newCategory, name_te: e.target.value })
                      }
                    }}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hindi Name</label>
                  <input
                    type="text"
                    value={editingCategory?.name?.hi || newCategory.name_hi}
                    onChange={(e) => {
                      if (editingCategory) {
                        setEditingCategory({ ...editingCategory, name: { ...editingCategory.name, hi: e.target.value } })
                      } else {
                        setNewCategory({ ...newCategory, name_hi: e.target.value })
                      }
                    }}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
                <input
                  type="text"
                  value={editingCategory?.slug || newCategory.slug}
                  onChange={(e) => {
                    const slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')
                    if (editingCategory) {
                      setEditingCategory({ ...editingCategory, slug })
                    } else {
                      setNewCategory({ ...newCategory, slug })
                    }
                  }}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={editingCategory?.sort_order ?? newCategory.sort_order}
                  onChange={(e) => {
                    if (editingCategory) {
                      setEditingCategory({ ...editingCategory, sort_order: parseInt(e.target.value) })
                    } else {
                      setNewCategory({ ...newCategory, sort_order: parseInt(e.target.value) })
                    }
                  }}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => { setShowNewForm(false); setEditingCategory(null); }}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCategory}
                disabled={saving}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
