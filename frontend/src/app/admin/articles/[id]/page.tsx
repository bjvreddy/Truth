'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Save, Plus, ArrowLeft, CheckCircle2, AlertCircle, Loader2, Layout, User, ChevronDown } from 'lucide-react'
import { articleApi, magazineApi } from '@/lib/api'
import SEOPreview from '@/components/SEOPreview'
import RichTextEditor from '@/components/RichTextEditor'
import Link from 'next/link'
import { LanguageSwitcher, useTranslation, useLocale } from '@/lib/i18n'

const LANGUAGES = [
  { code: 'te', name: 'Telugu', flag: '🇮🇳' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
]

export default function EditArticlePage() {
  const router = useRouter()
  const params = useParams()
  const articleId = params?.id as string
  const { locale } = useLocale()
  const tr = useTranslation()

  const [activeTab, setActiveTab] = useState('te')
  const [magazines, setMagazines] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    magazine: '',
    article_number: 1,
    title: { te: '', en: '', hi: '' },
    excerpt: { te: '', en: '', hi: '' },
    content_text: { te: '', en: '', hi: '' },
    author: '',
    is_premium: false,
    is_featured: false,
    featured_image_url: '',
    youtube_url: '',
    scheduled_at: '',
  })

  useEffect(() => {
    const init = async () => {
      try {
        // Fetch magazines
        const magRes: any = await magazineApi.listAll()
        setMagazines(Array.isArray(magRes) ? magRes : magRes.results || [])

        // Fetch article
        if (articleId && articleId !== 'new') {
          const article = await articleApi.get(articleId)
          
          const youtubeMedia = article.media?.find((m: any) => m.media_type === 'youtube');
          const youtubeUrl = youtubeMedia ? `https://www.youtube.com/watch?v=${youtubeMedia.youtube_video_id}` : '';

          setFormData({
            magazine: article.magazine || '',
            article_number: article.article_number || 1,
            title: { 
              te: article.title?.te || '', 
              en: article.title?.en || '', 
              hi: article.title?.hi || '' 
            },
            excerpt: { 
              te: article.excerpt?.te || '', 
              en: article.excerpt?.en || '', 
              hi: article.excerpt?.hi || '' 
            },
            content_text: { 
              te: article.content_text?.te || '', 
              en: article.content_text?.en || '', 
              hi: article.content_text?.hi || '' 
            },
            author: article.author || '',
            is_premium: article.is_premium || false,
            is_featured: article.is_featured || false,
            featured_image_url: article.featured_image_url || '',
            youtube_url: youtubeUrl,
            scheduled_at: article.scheduled_at ? new Date(article.scheduled_at).toISOString().slice(0, 16) : '',
          })
        }
      } catch (err: any) {
        console.error('Failed to load data', err)
        setError('Failed to load article data.')
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [articleId])

  const handleLanguageChange = (code: string) => {
    setActiveTab(code)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target as HTMLInputElement
    const { name, value, type, checked } = target
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleMultilingualChange = (field: 'title' | 'excerpt' | 'content_text', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        [activeTab]: value
      }
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(false)

    try {
      if (!formData.title.te) {
        throw new Error('Telugu title is required')
      }
      if (!formData.content_text.te) {
        throw new Error('Telugu content is required')
      }

      const payload = {
        ...formData,
        magazine: formData.magazine || null,
        scheduled_at: formData.scheduled_at || null,
      }

      if (articleId === 'new') {
        await articleApi.create(payload)
      } else {
        await articleApi.update(articleId, payload)
      }
      
      setSuccess(true)
      setTimeout(() => {
        router.push('/admin/articles')
      }, 2000)
    } catch (err: any) {
      setError(err.message || 'Failed to save article')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* 1. Header Section */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <img src="/Logo.png" alt="Truth Magazine" className="h-16 w-auto" />
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/plans" className="text-gray-700 hover:text-blue-700 font-medium transition-colors">
              {tr({ en: 'Subscription', te: 'చందా', hi: 'सदस्यత' })}
            </Link>
            <Link href="/articles" className="text-gray-700 hover:text-blue-700 font-medium transition-colors">
              {tr({ en: 'Articles', te: 'కథనాలు', hi: 'लेख' })}
            </Link>
            <Link href="/videos" className="text-gray-700 hover:text-blue-700 font-medium transition-colors">
              {tr({ en: 'Videos', te: 'వీడియోలు', hi: 'वीडियो' })}
            </Link>
            <Link href="/login" className="text-gray-700 hover:text-blue-700 font-medium transition-colors">
              {tr({ en: 'Login', te: 'లాగిన్', hi: 'लॉगिन' })}
            </Link>

            <LanguageSwitcher />

            {/* User Icon & Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors focus:outline-none"
              >
                <User className="w-5 h-5 text-gray-600" />
                <ChevronDown className="w-4 h-4 text-gray-600" />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{tr({ en: 'User Account', te: 'వినియోగదారు ఖాతా', hi: 'उपयोगकर्ता खाता' })}</p>
                    <p className="text-xs text-gray-500 truncate">user@example.com</p>
                  </div>
                  <Link href="/account" className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700">
                    {tr({ en: 'Settings', te: 'సెట్టింగులు', hi: 'सेटिंग्स' })}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto pb-20">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button onClick={() => router.push('/admin/articles')} className="p-2 text-gray-500 hover:text-gray-700 bg-white rounded-lg border shadow-sm transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{articleId === 'new' ? 'Create Article' : 'Edit Article'}</h1>
                <p className="text-gray-500 mt-1">Manage article content and settings</p>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors"
              >
                <Layout className="w-4 h-4" /> {showPreview ? 'Hide Preview' : 'Show SEO Preview'}
              </button>
              <button
                onClick={handleSubmit}
                disabled={saving}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 shadow-lg shadow-blue-100"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Save Changes</>}
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 flex items-center gap-3 rounded-lg shadow-sm">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 flex items-center gap-3 rounded-lg shadow-sm">
              <CheckCircle2 className="w-5 h-5" />
              Article saved successfully! Redirecting...
            </div>
          )}

          <form className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {showPreview ? (
                <div className="bg-gray-50 p-8 rounded-xl border border-gray-200">
                  <SEOPreview 
                    title={formData.title[activeTab as keyof typeof formData.title]}
                    description={formData.excerpt[activeTab as keyof typeof formData.excerpt]}
                    imageUrl=""
                  />
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="flex border-b border-gray-100">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => handleLanguageChange(lang.code)}
                        className={`flex-1 py-4 px-4 text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                          activeTab === lang.code
                            ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30'
                            : 'text-gray-400 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span>{lang.flag}</span>
                        {lang.name}
                      </button>
                    ))}
                  </div>

                  <div className="p-8 space-y-8">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Article Title ({LANGUAGES.find(l => l.code === activeTab)?.name}) *
                      </label>
                      <input
                        type="text"
                        value={formData.title[activeTab as keyof typeof formData.title]}
                        onChange={(e) => handleMultilingualChange('title', e.target.value)}
                        placeholder={`Enter ${activeTab} title...`}
                        lang={activeTab}
                        style={{
                          fontFamily: activeTab === 'te'
                            ? "'Noto Sans Telugu', var(--font-noto-telugu), sans-serif"
                            : "var(--font-inter), 'Inter', sans-serif"
                        }}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Short Excerpt ({LANGUAGES.find(l => l.code === activeTab)?.name})
                      </label>
                      <textarea
                        rows={3}
                        value={formData.excerpt[activeTab as keyof typeof formData.excerpt]}
                        onChange={(e) => handleMultilingualChange('excerpt', e.target.value)}
                        placeholder="A brief summary..."
                        lang={activeTab}
                        style={{
                          fontFamily: activeTab === 'te'
                            ? "'Noto Sans Telugu', var(--font-noto-telugu), sans-serif"
                            : "var(--font-inter), 'Inter', sans-serif"
                        }}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-4">
                        Content ({LANGUAGES.find(l => l.code === activeTab)?.name}) *
                      </label>
                      <RichTextEditor
                        value={formData.content_text[activeTab as keyof typeof formData.content_text]}
                        onChange={(content) => handleMultilingualChange('content_text', content)}
                        placeholder={`Write ${LANGUAGES.find(l => l.code === activeTab)?.name} content here...`}
                        minHeight={400}
                        language={activeTab}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Settings</h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Magazine Edition</label>
                    <select
                      name="magazine"
                      value={formData.magazine}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all shadow-sm"
                    >
                      <option value="">No Magazine (Stand-alone)</option>
                      {magazines.map((m) => (
                        <option key={m.id} value={m.id}>{m.title?.en} #{m.edition_number}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Author</label>
                    <input
                      type="text"
                      name="author"
                      value={formData.author}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all shadow-sm"
                      placeholder="e.g. John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Article Sort Number</label>
                    <input
                      type="number"
                      name="article_number"
                      value={formData.article_number}
                      onChange={handleInputChange}
                      min="1"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all shadow-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Featured Image URL</label>
                    <input
                      type="url"
                      name="featured_image_url"
                      value={formData.featured_image_url}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all shadow-sm"
                      placeholder="https://example.com/image.jpg"
                    />
                    {formData.featured_image_url && (
                      <div className="mt-2 rounded-xl overflow-hidden border border-gray-200 aspect-video bg-gray-50">
                        <img src={formData.featured_image_url} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">YouTube URL</label>
                    <input
                      type="url"
                      name="youtube_url"
                      value={formData.youtube_url}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all shadow-sm"
                      placeholder="https://www.youtube.com/watch?v=..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Schedule Publish Date</label>
                    <input
                      type="datetime-local"
                      name="scheduled_at"
                      value={formData.scheduled_at}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all shadow-sm"
                    />
                  </div>

                  <div className="pt-6 border-t border-gray-100 space-y-4">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="is_premium"
                          className="sr-only peer"
                          checked={formData.is_premium}
                          onChange={handleInputChange}
                        />
                        <div className="w-10 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                      </div>
                      <span className="text-sm font-bold text-gray-700 group-hover:text-red-600 transition-colors">Premium Content</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative">
                        <input
                          type="checkbox"
                          name="is_featured"
                          className="sr-only peer"
                          checked={formData.is_featured}
                          onChange={handleInputChange}
                        />
                        <div className="w-10 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-700"></div>
                      </div>
                      <span className="text-sm font-bold text-gray-700 group-hover:text-blue-700 transition-colors">Featured Article</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      <footer className="bg-white py-12 border-t border-gray-200 text-center">
        <div className="container mx-auto px-4">
          <p className="text-sm text-gray-400 font-medium">&copy; 2026 Truth Magazine. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}
