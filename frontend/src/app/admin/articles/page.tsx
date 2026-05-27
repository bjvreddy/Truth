'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  FileText, Search, Plus, Edit, Trash2, ExternalLink,
  Lock, Star, Loader2, BookOpen, AlertCircle, RefreshCw,
  CheckCircle, Clock, Archive, ChevronDown, User
} from 'lucide-react'
import { articleApi } from '@/lib/api'
import { getLocalizedValue } from '@/lib/utils'
import { LanguageSwitcher, useTranslation, useLocale } from '@/lib/i18n'

export default function AdminArticlesPage() {
  const { locale } = useLocale()
  const tr = useTranslation()
  const [articles, setArticles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const fetchArticles = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await articleApi.list({ admin: true, search: search || undefined })
      setArticles(Array.isArray(data) ? data : ((data as any).results || []))
    } catch (err) {
      console.error('Failed to fetch articles:', err)
      setError('Failed to load articles. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const timer = setTimeout(fetchArticles, 300)
    return () => clearTimeout(timer)
  }, [fetchArticles])

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete article "${title}"? This cannot be undone.`)) return
    setDeletingId(id)
    try {
      await articleApi.delete(id)
      setArticles(prev => prev.filter(a => a.id !== id))
      showToast('Article deleted successfully', 'success')
    } catch (err) {
      showToast('Failed to delete article', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  const getMagazineStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-green-50 text-green-700 text-[9px] font-bold rounded uppercase tracking-wide">
            <CheckCircle className="w-2.5 h-2.5" /> Published
          </span>
        )
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-yellow-50 text-yellow-700 text-[9px] font-bold rounded uppercase tracking-wide">
            <Clock className="w-2.5 h-2.5" /> Draft
          </span>
        )
      case 'archived':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-gray-100 text-gray-600 text-[9px] font-bold rounded uppercase tracking-wide">
            <Archive className="w-2.5 h-2.5" /> Archived
          </span>
        )
      default:
        return (
          <span className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-[9px] font-bold rounded uppercase">
            {status}
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
          {/* Toast */}
          {toast && (
            <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl text-white text-sm font-medium transition-all ${
              toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
            }`}>
              {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {toast.message}
            </div>
          )}

          {/* Admin Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <FileText className="w-6 h-6 text-blue-600" />
                {tr({ en: 'Manage Articles', te: 'కథనాల నిర్వహణ', hi: 'लेख प्रबंधित करें' })}
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">
                {!loading && `${articles.length} article${articles.length !== 1 ? 's' : ''} total`}
              </p>
            </div>
            <div className="flex gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search articles..."
                  className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button
                onClick={fetchArticles}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-white rounded-lg border border-gray-200 transition-colors shadow-sm"
                title="Refresh"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <Link
                href="/admin/articles/new"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
              >
                <Plus className="w-4 h-4" />
                {tr({ en: 'Create Article', te: 'కొత్త కథనం', hi: 'लेख बनाएँ' })}
              </Link>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <p className="text-sm text-gray-500">Loading articles...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <AlertCircle className="w-10 h-10 text-red-400" />
                <p className="text-red-600 font-medium">{error}</p>
                <button
                  onClick={fetchArticles}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm hover:bg-red-100 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" /> Try Again
                </button>
              </div>
            ) : articles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <BookOpen className="w-14 h-14 text-gray-200" />
                <div className="text-center">
                  <p className="text-gray-700 font-semibold text-lg">No articles yet</p>
                  <p className="text-gray-400 text-sm mt-1">Create your first article to get started</p>
                </div>
                <Link
                  href="/admin/articles/new"
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                >
                  <Plus className="w-4 h-4" />
                  Create First Article
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/50 border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Article</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Magazine</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Author</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Flags</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {articles.map((article) => {
                      const title =
                        (typeof article.title === 'object'
                          ? article.title?.en || article.title?.te || article.title?.hi
                          : article.title) || 'Untitled Article'
                      const magTitle =
                        typeof article.magazine_title === 'object'
                          ? article.magazine_title?.en || article.magazine_title?.te || 'Unnamed Magazine'
                          : article.magazine_title || 'N/A'

                      return (
                        <tr key={article.id} className="hover:bg-gray-50/50 transition-colors group">
                          {/* Article */}
                          <td className="px-6 py-4 max-w-xs">
                            <div className="font-semibold text-gray-900 truncate" title={title}>
                              {title}
                            </div>
                            {article.excerpt?.en && (
                              <div className="text-xs text-gray-400 mt-0.5 truncate" title={article.excerpt.en}>
                                {article.excerpt.en}
                              </div>
                            )}
                            <div className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                              <span>{article.read_time_minutes || 0} min read</span>
                              {article.page_start && (
                                <>
                                  <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                                  <span>pp. {article.page_start}–{article.page_end}</span>
                                </>
                              )}
                            </div>
                          </td>

                          {/* Magazine */}
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-700 truncate max-w-[160px]" title={magTitle}>
                              {magTitle}
                            </div>
                            <div className="mt-1">
                              {getMagazineStatusBadge(article.magazine_status || 'draft')}
                            </div>
                          </td>

                          {/* Author */}
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-600 font-medium">
                              {article.author || <span className="text-gray-300 italic">—</span>}
                            </span>
                          </td>

                          {/* Flags */}
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              {article.is_premium && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-700 text-[10px] font-bold rounded uppercase">
                                  <Lock className="w-2.5 h-2.5" /> Premium
                                </span>
                              )}
                              {article.is_featured && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-50 text-yellow-700 text-[10px] font-bold rounded uppercase">
                                  <Star className="w-2.5 h-2.5" /> Featured
                                </span>
                              )}
                              {!article.is_premium && !article.is_featured && (
                                <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-bold rounded uppercase">
                                  Standard
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                              <Link
                                href={`/articles/${article.id}`}
                                target="_blank"
                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="View on site"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </Link>
                              <Link
                                href={`/admin/articles/${article.id}`}
                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit article"
                              >
                                <Edit className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => handleDelete(article.id, title)}
                                disabled={deletingId === article.id}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
                                title="Delete article"
                              >
                                {deletingId === article.id
                                  ? <Loader2 className="w-4 h-4 animate-spin" />
                                  : <Trash2 className="w-4 h-4" />
                                }
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
    </div>
  )
}
