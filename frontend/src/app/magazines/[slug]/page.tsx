'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { BookOpen, Lock, Play, Music, Image, Loader2, ChevronLeft, Calendar, FileText, Maximize2 } from 'lucide-react'
import { magazineApi, trackingApi } from '@/lib/api'
import { Magazine, MagazineArticle } from '@/lib/types'
import { getLocalizedValue, formatDate } from '@/lib/utils'
import PDFReader from '@/components/PDFReader'
import Header from '@/components/Header'

export default function MagazineDetailPage() {
  const params = useParams()
  const slug = params.slug as string
  const [magazine, setMagazine] = useState<Magazine | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedArticle, setSelectedArticle] = useState<MagazineArticle | null>(null)

  useEffect(() => {
    async function fetchMagazine() {
      try {
        const data = await magazineApi.get(slug)
        setMagazine(data)
        if (data.articles?.length > 0) {
          setSelectedArticle(data.articles[0])
        }
      } catch (err) {
        console.error('Failed to fetch magazine:', err)
        setError('Could not load magazine')
      } finally {
        setLoading(false)
      }
    }
    fetchMagazine()
  }, [slug])

  // Track initial page load when magazine/article changes
  useEffect(() => {
    if (magazine?.id && selectedArticle) {
      const page = selectedArticle.page_start ?? 1
      trackingApi.trackPageRead(magazine.id, page).catch(err => {
        console.error('Failed to track initial PDF page read:', err)
      })
    }
  }, [magazine?.id, selectedArticle?.id])

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </main>
    )
  }

  if (error || !magazine) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Magazine Not Found</h1>
          <Link href="/magazines" className="text-primary-600 hover:underline">
            Back to Magazines
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 overflow-hidden h-[calc(100vh-73px)]">
        <div className="w-full h-full bg-gray-100/50 flex flex-col overflow-hidden">
          <div className="flex-1 p-4 md:p-6 lg:p-8 flex flex-col min-h-0">
            {selectedArticle && (
              <div className="max-w-6xl mx-auto mb-4 w-full">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                  <FileText className="w-3 h-3" />
                  <span>Article {selectedArticle.article_number}</span>
                  <span>•</span>
                  <span>Pages {selectedArticle.page_start}-{selectedArticle.page_end}</span>
                  {selectedArticle.author && (
                    <>
                      <span>•</span>
                      <span>By {selectedArticle.author}</span>
                    </>
                  )}
                </div>
                <div className="flex items-start justify-between gap-4">
                  <h1 className="text-xl font-bold truncate">
                    {getLocalizedValue(selectedArticle.title)}
                  </h1>
                  
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        const url = typeof window !== 'undefined' ? window.location.href : '';
                        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1877F2] text-white hover:bg-[#1864D9] rounded-lg transition-colors text-sm font-medium"
                      title="Share on Facebook"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                      Share
                    </button>
                    <button
                      onClick={() => {
                        const url = typeof window !== 'undefined' ? window.location.href : '';
                        navigator.clipboard.writeText(url).then(() => {
                          alert('Link copied to clipboard!');
                        });
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium"
                      title="Copy Link"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                      Copy Link
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white border rounded-xl overflow-hidden shadow-2xl flex-1 max-w-7xl mx-auto w-full relative">
              {magazine.pdf_url ? (
                <PDFReader
                  pdfUrl={magazine.pdf_url}
                  pageStart={selectedArticle?.page_start ?? 1}
                  pageEnd={selectedArticle?.page_end ?? magazine.pdf_page_count ?? 1}
                  onPageChange={(page) => {
                    if (magazine?.id) {
                      trackingApi.trackPageRead(magazine.id, page).catch(err => {
                        console.error('Failed to track PDF page view:', err)
                      })
                    }
                  }}
                />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50">
                  <BookOpen className="w-16 h-16 mb-4" />
                  <p>PDF content not available</p>
                </div>
              )}
            </div>

            {selectedArticle && (
              <div className="max-w-6xl mx-auto flex justify-between items-center mt-4 w-full">
                <button
                  className="px-4 py-1.5 text-xs font-bold border rounded-lg hover:bg-white disabled:opacity-30 bg-gray-50/50 uppercase tracking-widest transition-all"
                  disabled={!magazine.articles?.find(a => a.id === selectedArticle.id && a.article_number > 1)}
                  onClick={() => {
                    const prev = magazine.articles?.find(a => a.article_number === selectedArticle.article_number - 1)
                    if (prev) setSelectedArticle(prev)
                  }}
                >
                  ← Previous
                </button>
                <button
                  className="px-4 py-1.5 text-xs font-bold border rounded-lg hover:bg-white disabled:opacity-30 bg-gray-50/50 uppercase tracking-widest transition-all"
                  disabled={!magazine.articles?.find(a => a.article_number === selectedArticle.article_number + 1)}
                  onClick={() => {
                    const next = magazine.articles?.find(a => a.article_number === selectedArticle.article_number + 1)
                    if (next) setSelectedArticle(next)
                  }}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
