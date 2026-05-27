'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Filter, Loader2, User, ChevronDown } from 'lucide-react'
import { magazineApi, categoriesApi } from '@/lib/api'
import { Magazine, Category } from '@/lib/types'
import { getLocalizedValue } from '@/lib/utils'
import { useTranslation, useLocale, LanguageSwitcher } from '@/lib/i18n'
import Header from '@/components/Header'

export default function MagazinesPage() {
  const { locale } = useLocale()
  const tr = useTranslation()
  const [magazines, setMagazines] = useState<Magazine[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  useEffect(() => {
    async function fetchData() {
      try {
        const [magazinesData, categoriesData] = await Promise.all([
          magazineApi.list({ category: selectedCategory || undefined }),
          categoriesApi.list(),
        ])
        setMagazines((magazinesData as any).results || magazinesData || [])
        setCategories(Array.isArray(categoriesData) ? categoriesData : ((categoriesData as any).results || []))
      } catch (err) {
        console.error('Failed to fetch data:', err)
        setError('Could not load magazines')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [selectedCategory])

  return (
    <main className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Section */}
      <section className="bg-white border-b border-gray-100 py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {tr({ en: 'Explore Our Magazines', te: 'మా మ్యాగజైన్లను అన్వేషించండి', hi: 'हमारी पत्रिकाएं देखें' })}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {tr({
              en: 'Browse through our extensive collection of digital magazines, available in English, Telugu, and Hindi.',
              te: 'ఇంగ్లీష్, తెలుగు మరియు హిందీలలో అందుబాటులో ఉన్న మా విస్తృతమైన మ్యాగజైన్ల సేకరణను చూడండి.',
              hi: 'अंग्रेजी, तेलुगु और हिंदी में उपलब्ध पत्रिकाओं के हमारे विस्तृत संग्रह को देखें।'
            })}
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="py-6 bg-white border-b border-gray-100 sticky top-[81px] z-40">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl border border-gray-100">
              <Filter className="w-4 h-4 text-blue-700" />
              <span className="text-sm font-bold text-gray-700">{tr({ en: 'Filters', te: 'ఫిల్టర్లు', hi: 'फ़िल्टर' })}</span>
            </div>
            
            <select
              className="px-4 py-2 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all shadow-sm"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">{tr({ en: 'All Categories', te: 'అన్ని వర్గాలు', hi: 'सभी श्रेणियाँ' })}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {getLocalizedValue(cat.name, locale)}
                </option>
              ))}
            </select>

            <select className="px-4 py-2 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-700 transition-all shadow-sm">
              <option>{tr({ en: 'Newest First', te: 'కొత్తవి ముందు', hi: 'नवीनतम पहले' })}</option>
              <option>{tr({ en: 'Oldest First', te: 'పాతవి ముందు', hi: 'पुराने पहले' })}</option>
            </select>
          </div>
        </div>
      </section>

      {/* Magazines Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-blue-700" />
            </div>
          ) : error ? (
            <div className="text-center py-20 text-red-600 font-medium">{error}</div>
          ) : magazines.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No magazines found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {magazines.map((magazine) => (
                <Link
                  key={magazine.id}
                  href={`/magazines/${magazine.slug}`}
                  className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 group flex flex-col"
                >
                  <div className="aspect-[3/4] bg-gray-100 relative overflow-hidden">
                    {magazine.cover_image_url ? (
                      <img
                        src={magazine.cover_image_url}
                        alt={getLocalizedValue(magazine.title, locale)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200">
                        <BookOpen className="w-16 h-16 text-gray-300" />
                      </div>
                    )}
                    {magazine.is_premium && (
                      <div className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider shadow-md">
                        Premium
                      </div>
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest mb-2">
                      {tr({ en: 'Edition', te: 'ఎడిషన్', hi: 'संस्करण' })} {magazine.edition_number}
                    </span>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 leading-tight group-hover:text-blue-700 transition-colors">
                      {getLocalizedValue(magazine.title, locale)}
                    </h3>
                    <p className="text-gray-500 text-xs mb-4">
                      {magazine.pdf_page_count} {tr({ en: 'pages', te: 'పేజీలు', hi: 'पृष्ठ' })} • {new Date(magazine.edition_date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-50">
                      <span className="text-xs bg-gray-100 px-3 py-1 rounded-full text-gray-600 font-medium">
                        {magazine.category ? getLocalizedValue(magazine.category.name, locale) : tr({ en: 'General', te: 'సాధారణ', hi: 'सामान्य' })}
                      </span>
                      <span className="text-blue-700">
                        <ChevronDown className="w-4 h-4 -rotate-90" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-12 border-t border-gray-200 text-center mt-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-4 tracking-tight">
            <span className="text-blue-700">Truth</span>
            <span className="text-red-600">Magazine</span>
          </h2>
          <p className="text-sm text-gray-400 font-medium">&copy; 2026 Truth Magazine. {tr({ en: 'All rights reserved.', te: 'అన్ని హక్కులు ప్రత్యేకించబడినవి.', hi: 'सर्वाधिकार सुरक्षित।' })}</p>
        </div>
      </footer>
    </main>
  )
}
