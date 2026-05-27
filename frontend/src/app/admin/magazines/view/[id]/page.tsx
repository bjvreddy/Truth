'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Edit, BookOpen, Calendar, Hash, Tag, Globe, FileText, Download } from 'lucide-react'
import { getLocalizedValue } from '@/lib/utils'

interface Magazine {
  id: string
  title?: { en?: string; te?: string; hi?: string } | null
  subtitle?: { en?: string; te?: string; hi?: string } | null
  slug: string
  edition_number: number
  edition_date: string
  category?: { name?: { en?: string } } | null
  tags: string[]
  cover_image_url: string
  pdf_url: string
  pdf_page_count: number
  pdf_file_size_bytes: number
  status: string
  is_premium: boolean
  articles: Array<{
    id: string
    title?: { en?: string; te?: string; hi?: string } | null
    author: string
    page_start: number
    page_end: number
  }>
}

export default function AdminViewMagazinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [magazine, setMagazine] = useState<Magazine | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMagazine = async () => {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'
        const response = await fetch(`${API_BASE_URL}/magazines/${id}/`, {
          credentials: 'include'
        })
        if (!response.ok) throw new Error('Failed to fetch magazine details')
        const data = await response.json()
        setMagazine(data)
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchMagazine()
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div>
      </div>
    )
  }

  if (!magazine) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Magazine not found</h2>
        <Link href="/admin/magazines" className="text-primary-600 hover:underline mt-4 inline-block">
          Back to list
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between mb-8">
        <Link
          href="/admin/magazines"
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Magazines
        </Link>
        <Link
          href={`/admin/magazines/edit/${id}`}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Edit className="w-4 h-4" />
          Edit Magazine
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left: Cover and PDF Actions */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="aspect-[3/4] bg-gray-100 relative">
              {magazine.cover_image_url ? (
                <img 
                  src={magazine.cover_image_url} 
                  alt="Cover" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <BookOpen className="w-12 h-12" />
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-3">
            <h3 className="font-semibold text-gray-900">Files</h3>
            <a 
              href={magazine.pdf_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-sm"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary-600" />
                <span className="font-medium">Original PDF</span>
              </div>
              <Download className="w-4 h-4 text-gray-400" />
            </a>
            <div className="text-xs text-gray-500 px-1">
              {magazine.pdf_page_count} pages • {(magazine.pdf_file_size_bytes / 1024 / 1024).toFixed(2)} MB
            </div>
          </div>
        </div>

        {/* Right: Detailed Info */}
        <div className="md:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-2 py-1 text-xs font-bold rounded uppercase ${
                    magazine.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {magazine.status}
                  </span>
                  {magazine.is_premium && (
                    <span className="px-2 py-1 text-xs font-bold rounded uppercase bg-amber-100 text-amber-700">
                      Premium
                    </span>
                  )}
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{magazine.title?.en || 'Untitled'}</h1>
                {magazine.title?.te && <p className="text-xl text-gray-600 font-medium mb-1">{magazine.title?.te}</p>}
                {magazine.subtitle?.en && <p className="text-gray-500 italic">{magazine.subtitle?.en}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-y border-gray-100">
              <div className="space-y-1">
                <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Edition</p>
                <div className="flex items-center gap-1.5 font-semibold">
                  <Hash className="w-4 h-4 text-gray-400" />
                  #{magazine.edition_number}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Release Date</p>
                <div className="flex items-center gap-1.5 font-semibold">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  {new Date(magazine.edition_date).toLocaleDateString()}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Category</p>
                <div className="flex items-center gap-1.5 font-semibold text-primary-600">
                  <Tag className="w-4 h-4" />
                  {magazine.category?.name?.en || 'None'}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Slug</p>
                <div className="flex items-center gap-1.5 font-mono text-xs text-gray-500 truncate">
                  {magazine.slug}
                </div>
              </div>
            </div>

            {magazine.tags && magazine.tags.length > 0 && (
              <div className="mt-6">
                <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-3">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {magazine.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-gray-50 text-gray-600 rounded-full text-sm">#{tag}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary-600" />
                Table of Contents ({magazine.articles.length})
              </h2>
            </div>
            <div className="divide-y divide-gray-50">
              {magazine.articles.map((article, index) => (
                <div key={article.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-xs font-bold text-gray-400 w-6">0{index + 1}</span>
                        <h4 className="font-bold text-gray-900">{article.title?.en || 'Untitled'}</h4>
                      </div>
                      {article.title?.te && <p className="text-sm text-gray-600 font-medium ml-9 mb-1">{article.title?.te}</p>}
                      <div className="flex items-center gap-4 ml-9 text-xs text-gray-400">
                        {article.author && <span>By {article.author}</span>}
                        <span className="flex items-center gap-1">
                          <Globe className="w-3 h-3" />
                          Pages {article.page_start} - {article.page_end}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
