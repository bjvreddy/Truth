'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import { magazineApi } from '@/lib/api'
import { Magazine } from '@/lib/types'
import { getLocalizedValue } from '@/lib/utils'
import { useTranslation, useLocale } from '@/lib/i18n'

interface DynamicLatestMagazinesProps {
  title?: Record<string, string>;
  subtitle?: Record<string, string>;
  content: {
    limit?: number;
    view_all_link?: string;
  };
}

export default function DynamicLatestMagazines({ title, content }: DynamicLatestMagazinesProps) {
  const tr = useTranslation()
  const { locale } = useLocale()
  
  const [magazines, setMagazines] = useState<Magazine[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [magCarouselIndex, setMagCarouselIndex] = useState(0)

  const sectionTitle = title || {
    en: 'Latest Magazines',
    te: 'తాజా మ్యాగజైన్లు',
    hi: 'नवीनतम पत्रिकाएं'
  }

  const limit = content?.limit || 6;
  const viewAllLink = content?.view_all_link || '/magazines';

  useEffect(() => {
    async function fetchMagazines() {
      try {
        const data = await magazineApi.list({ page: 1 })
        const magazinesArray = Array.isArray(data) ? data : (data.results || [])
        setMagazines(magazinesArray.slice(0, limit))
      } catch (err) {
        console.error('Failed to fetch magazines:', err)
        setError('Could not load magazines')
      } finally {
        setLoading(false)
      }
    }
    fetchMagazines()
  }, [limit])

  const nextMags = () => {
    setMagCarouselIndex((prev) => Math.min(prev + 2, Math.max(0, magazines.length - 2)))
  }

  const prevMags = () => {
    setMagCarouselIndex((prev) => Math.max(prev - 2, 0))
  }

  return (
    <section className="py-24 bg-gray-50 border-t border-b border-gray-200">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">{tr(sectionTitle)}</h2>
            <div className="w-24 h-1 bg-blue-700 rounded-full"></div>
          </div>
          <div className="flex items-center gap-6">
            <Link href={viewAllLink} className="text-sm font-bold text-blue-700 hover:text-blue-800 hover:underline flex items-center gap-1">
              {tr({ en: 'View All', te: 'అన్నీ చూడండి', hi: 'सभी देखें' })} →
            </Link>
            <div className="flex gap-3">
              <button
                onClick={prevMags}
                disabled={magCarouselIndex === 0}
                className="p-3 rounded-full border border-gray-300 bg-white text-gray-600 hover:text-blue-700 hover:border-blue-700 disabled:opacity-40 disabled:hover:border-gray-300 disabled:hover:text-gray-600 transition-all shadow-sm"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={nextMags}
                disabled={magazines.length <= 2 || magCarouselIndex >= magazines.length - 2}
                className="p-3 rounded-full border border-gray-300 bg-white text-gray-600 hover:text-blue-700 hover:border-blue-700 disabled:opacity-40 disabled:hover:border-gray-300 disabled:hover:text-gray-600 transition-all shadow-sm"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-blue-700" /></div>
        ) : error ? (
          <div className="text-center py-20 text-red-600">{error}</div>
        ) : magazines.length === 0 ? (
          <div className="text-center py-20 text-gray-500 text-lg">No magazines available at the moment.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {magazines.slice(magCarouselIndex, magCarouselIndex + 2).map((magazine) => (
              <div key={magazine.id} className="flex flex-col sm:flex-row bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-xl transition-all duration-300">
                <div className="w-full sm:w-2/5 aspect-[3/4] bg-gray-100 relative overflow-hidden flex-shrink-0">
                  {magazine.cover_image_url ? (
                    <img src={magazine.cover_image_url} alt={getLocalizedValue(magazine.title, locale)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200">
                      <BookOpen className="w-16 h-16 text-gray-300" />
                    </div>
                  )}
                  {magazine.is_premium && (
                    <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                      Premium
                    </div>
                  )}
                </div>
                <div className="w-full sm:w-3/5 p-6 md:p-8 flex flex-col justify-center">
                  <span className="text-xs font-bold text-blue-700 uppercase tracking-widest mb-2">{tr({ en: 'Edition', te: 'ఎడిషన్', hi: 'संस्करण' })} {magazine.edition_number}</span>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 line-clamp-2">{getLocalizedValue(magazine.title, locale)}</h3>
                  <p className="text-gray-600 mb-6 line-clamp-3 text-sm leading-relaxed">
                    {tr({
                      en: `Explore the latest insights and stories inside this comprehensive edition spanning ${magazine.pdf_page_count} pages. Perfect for readers seeking truth.`,
                      te: `${magazine.pdf_page_count} పేజీల ఈ ఎడిషన్‌లో తాజా అంతర్దృష్టులు మరియు కథనాలను అన్వేషించండి. సత్యాన్ని కోరుకునే పాఠకులకు సరైనది.`,
                      hi: `${magazine.pdf_page_count} पृष्ठों के इस व्यापक संस्करण के भीतर नवीनतम अंतर्दृष्टि और कहानियों का पता लगाएं। सत्य चाहने वाले पाठकों के लिए बिल्कुल सही।`
                    })}
                  </p>
                  <Link href={`/magazines/${magazine.slug}`} className="inline-flex items-center gap-2 text-blue-700 font-bold hover:text-blue-800 group-hover:underline decoration-2 underline-offset-4">
                    {tr({ en: 'Read Edition', te: 'ఎడిషన్ చదవండి', hi: 'संस्करण पढ़ें' })} <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
