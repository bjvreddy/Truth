'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { BookOpen, FileText, Clock, User, ChevronLeft, Lock, Play, Music, Image, Loader2, Share2, Bookmark } from 'lucide-react'
import { articleApi, trackingApi } from '@/lib/api'
import { MagazineArticle } from '@/lib/types'
import { getLocalizedValue } from '@/lib/utils'
import { useLocale } from '@/lib/i18n'
import Header from '@/components/Header'

export default function ArticleDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { locale } = useLocale()
  const id = params.id as string
  
  const [article, setArticle] = useState<MagazineArticle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchArticle() {
      try {
        const data = await articleApi.get(id)
        setArticle(data)
        
        // Track article read if the user has access
        const hasAccess = data.has_access !== false
        if (hasAccess) {
          trackingApi.trackArticleRead(id).catch(err => {
            console.error('Failed to track article read:', err)
          })
        }
      } catch (err) {
        console.error('Failed to fetch article:', err)
        setError('Article not found')
      } finally {
        setLoading(false)
      }
    }
    fetchArticle()
  }, [id])

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-10 h-10 animate-spin text-blue-700" />
      </main>
    )
  }

  if (error || !article) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Article Not Found</h1>
          <Link href="/articles" className="text-blue-700 hover:underline">
            Back to Articles
          </Link>
        </div>
      </main>
    )
  }

  const hasAccess = (article as any).has_access !== false

  return (
    <main className="min-h-screen bg-white pb-20">
      <Header />

      <article className="max-w-3xl mx-auto px-4 py-12">
        {/* Article Header */}
        <header className="mb-12 text-center">
          <div className="flex items-center justify-center gap-4 text-sm text-blue-700 font-bold uppercase tracking-widest mb-6">
            <Link href={`/magazines/${(article as any).magazine_slug}`} className="hover:underline">
              {(article as any).magazine_title?.en || 'Magazine'}
            </Link>
            <span className="text-gray-300">•</span>
            <span className="text-gray-500">Article {article.article_number}</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-8 leading-tight">
            {getLocalizedValue(article.title, locale)}
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-6 text-gray-500 pb-8 border-b border-gray-100">
            {article.author && (
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900">By {article.author}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4" />
              <span>{article.read_time_minutes} min read</span>
            </div>
            {article.page_start && (
              <div className="flex items-center gap-2 text-sm">
                <FileText className="w-4 h-4" />
                <span>Pages {article.page_start}-{article.page_end}</span>
              </div>
            )}
          </div>
        </header>

        {/* Featured Image */}
        {article.featured_image_url && (
          <div className="mb-12 rounded-2xl overflow-hidden shadow-xl border border-gray-100">
            <img 
              src={article.featured_image_url} 
              alt={getLocalizedValue(article.title, locale)} 
              className="w-full aspect-[2/1] object-cover"
            />
          </div>
        )}

        {/* Article Content */}
        <div className="max-w-none">
          {article.excerpt && (
            <p className="text-xl text-gray-600 font-medium italic mb-10 leading-relaxed border-l-4 border-blue-700 pl-6 bg-gray-50 py-4 rounded-r-xl">
              {getLocalizedValue(article.excerpt, locale)}
            </p>
          )}

          {!hasAccess ? (
            <div className="bg-gray-50 rounded-3xl p-8 md:p-12 text-center border border-gray-100 shadow-sm mt-12">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Lock className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Premium Article</h2>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                This in-depth article is exclusive to our premium subscribers. Subscribe now to get unlimited access to all articles and magazines.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  href="/plans" 
                  className="px-8 py-3 bg-blue-700 text-white font-bold rounded-xl hover:bg-blue-800 transition-shadow shadow-lg shadow-blue-700/20"
                >
                  View Subscription Plans
                </Link>
                <Link 
                  href="/login" 
                  className="px-8 py-3 border-2 border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Login
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Media Section */}
              {article.media && article.media.length > 0 && (
                <div className="space-y-8">
                  {article.media.map((m) => (
                    <div key={m.id} className="bg-gray-50 rounded-2xl p-6 border border-gray-100 overflow-hidden">
                      {m.media_type === 'youtube' && m.youtube_video_id && (
                        <div className="space-y-4">
                          <h4 className="font-bold flex items-center gap-2 text-gray-900">
                            <Play className="w-4 h-4 text-red-600" /> 
                            {m.title ? getLocalizedValue(m.title, locale) : 'Related Video'}
                          </h4>
                          <div className="aspect-video rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-black">
                            <iframe
                              src={`https://www.youtube.com/embed/${m.youtube_video_id}`}
                              className="w-full h-full"
                              allowFullScreen
                            />
                          </div>
                        </div>
                      )}
                      {m.media_type === 'audio' && m.audio_file_url && (
                        <div className="space-y-4">
                          <h4 className="font-bold flex items-center gap-2 text-gray-900">
                            <Music className="w-4 h-4 text-blue-700" /> 
                            {m.title ? getLocalizedValue(m.title, locale) : 'Audio Version'}
                          </h4>
                          <audio controls className="w-full" src={m.audio_file_url} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Main Content Text */}
              <div 
                className="prose prose-lg md:prose-xl prose-blue max-w-none text-gray-800 leading-[1.8]"
                dangerouslySetInnerHTML={{ __html: getLocalizedValue(article.content_text, locale) || '' }}
              />

              {/* PDF Content Link (Only for PDF articles) */}
              {article.page_start && (
                <div className="bg-blue-50 rounded-2xl p-8 border border-blue-100 flex flex-col md:flex-row items-center justify-between gap-6 mt-12">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-blue-700" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">Read in original format</h4>
                      <p className="text-sm text-gray-600">This article is available on pages {article.page_start}-{article.page_end}</p>
                    </div>
                  </div>
                  <Link 
                    href={`/magazines/${(article as any).magazine_slug}`}
                    className="px-6 py-2 bg-white text-blue-700 font-bold rounded-lg border border-blue-200 hover:bg-blue-50 transition-colors shadow-sm"
                  >
                    Open Magazine
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </article>

      {/* Footer */}
      <footer className="bg-gray-50 border-t py-12 mt-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-500 mb-4">&copy; 2026 Truth Magazine. All rights reserved.</p>
          <div className="flex justify-center gap-6">
            <Link href="/privacy" className="text-sm text-gray-400 hover:text-gray-600">Privacy Policy</Link>
            <Link href="/terms" className="text-sm text-gray-400 hover:text-gray-600">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
