'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Search, Filter, Clock, Lock, Loader2, ChevronRight, Languages, User, ChevronDown } from 'lucide-react'
import { articleApi, categoriesApi } from '@/lib/api'
import { MagazineArticle, Category } from '@/lib/types'
import { getLocalizedValue } from '@/lib/utils'
import { useTranslation, useLocale, LanguageSwitcher } from '@/lib/i18n'
import Header from '@/components/Header'

export default function ArticlesPage() {
  const { locale } = useLocale()
  const tr = useTranslation()
  const [articles, setArticles] = useState<MagazineArticle[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  // Filter states
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('')
  const [premiumOnly, setPremiumOnly] = useState(false)

  useEffect(() => {
    async function fetchCategories() {
      try {
        const data = await categoriesApi.list()
        setCategories(Array.isArray(data) ? data : (data.results || []))
      } catch (err) {
        console.error('Failed to fetch categories:', err)
      }
    }
    fetchCategories()
  }, [])

  useEffect(() => {
    async function fetchArticles() {
      setLoading(true)
      try {
        const data = await articleApi.list({
          search: search || undefined,
          category: selectedCategory || undefined,
          language: selectedLanguage || undefined,
          is_premium: premiumOnly ? true : undefined,
        })
        setArticles(Array.isArray(data) ? data : (data.results || []))
      } catch (err) {
        console.error('Failed to fetch articles:', err)
        setError('Could not load articles')
      } finally {
        setLoading(false)
      }
    }
    
    const timer = setTimeout(() => {
      fetchArticles()
    }, 300)

    return () => clearTimeout(timer)
  }, [search, selectedCategory, selectedLanguage, premiumOnly])

  return (
    <main className="min-h-screen bg-gray-50">
      {/* 1. Header Section */}
      <Header />

      {/* Hero / Search Section */}
      <section className="bg-white border-b py-12">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="text-4xl font-bold mb-6">
            {tr({ en: 'Explore Our Articles', te: 'మా కథనాలను అన్వేషించండి', hi: 'हमारे लेख देखें' })}
          </h1>
          <p className="text-gray-600 mb-8 text-lg">
            {tr({
              en: 'Deep dives, exclusive interviews, and investigative reports across English, Telugu, and Hindi.',
              te: 'ఇంగ్లీష్, తెలుగు మరియు హిందీలలో లోతైన విశ్లేషణలు, ప్రత్యేక ఇంటర్వ్యూలు మరియు పరిశోధనాత్మక నివేదికలు.',
              hi: 'अंग्रेजी, तेलुगु और हिंदी में गहन विश्लेषण, विशेष साक्षात्कार और खोजी रिपोर्ट।'
            })}
          </p>
          
          <div className="relative max-w-2xl mx-auto">
            <input
              type="text"
              placeholder={tr({ en: 'Search by title, author, or keywords...', te: 'శీర్షిక, రచయిత లేదా కీలకపదాల ద్వారా వెతకండి...', hi: 'शीर्षक, लेखक या कीवर्ड द्वारा खोजें...' })}
              className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent text-lg bg-gray-50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search className="w-6 h-6 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="w-full lg:w-64 space-y-8">
            <div>
              <h3 className="font-bold mb-4 flex items-center gap-2 text-gray-900">
                <Filter className="w-4 h-4 text-blue-700" /> {tr({ en: 'Categories', te: 'వర్గాలు', hi: 'श्रेणियाँ' })}
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedCategory('')}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-all ${
                    selectedCategory === '' ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-100' : 'text-gray-600 hover:bg-white hover:text-blue-700 border border-transparent hover:border-blue-100'
                  }`}
                >
                  {tr({ en: 'All Categories', te: 'అన్ని వర్గాలు', hi: 'सभी श्रेणियाँ' })}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-all ${
                      selectedCategory === cat.slug ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-100' : 'text-gray-600 hover:bg-white hover:text-blue-700 border border-transparent hover:border-blue-100'
                    }`}
                  >
                    {getLocalizedValue(cat.name, locale)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold mb-4 flex items-center gap-2 text-gray-900">
                <Languages className="w-4 h-4 text-blue-700" /> {tr({ en: 'Language', te: 'భాష', hi: 'भाषा' })}
              </h3>
              <select
                className="w-full p-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent transition-all shadow-sm"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
              >
                <option value="">{tr({ en: 'All Languages', te: 'అన్ని భాషలు', hi: 'सभी भाषाएँ' })}</option>
                <option value="en">English</option>
                <option value="te">Telugu</option>
                <option value="hi">Hindi</option>
              </select>
            </div>

            <div className="pt-6 border-t border-gray-200">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={premiumOnly}
                    onChange={(e) => setPremiumOnly(e.target.checked)}
                  />
                  <div className="w-10 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                </div>
                <span className="text-sm font-bold text-gray-700 group-hover:text-red-600 transition-colors">
                  {tr({ en: 'Premium Only', te: 'ప్రీమియం మాత్రమే', hi: 'केवल प्रीमियम' })}
                </span>
              </label>
            </div>
          </aside>

          {/* Articles Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-blue-700" />
              </div>
            ) : error ? (
              <div className="text-center py-20 text-red-600 font-medium">{error}</div>
            ) : articles.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {tr({ en: 'No articles found matching your criteria.', te: 'మీ శోధనకు తగిన కథనాలు ఏవీ లభించలేదు.', hi: 'आपके मानदंडों से मेल खाने वाला कोई लेख नहीं मिला।' })}
                </p>
                <button 
                  onClick={() => { setSearch(''); setSelectedCategory(''); setSelectedLanguage(''); setPremiumOnly(false); }}
                  className="mt-4 text-blue-700 font-bold hover:underline"
                >
                  {tr({ en: 'Clear all filters', te: 'అన్ని ఫిల్టర్‌లను తొలగించండి', hi: 'सभी फ़िल्टर हटाएँ' })}
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-8">
                {articles.map((article) => (
                  <Link
                    key={article.id}
                    href={`/articles/${article.id}`}
                    className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 group flex flex-col"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-lg">
                        {(article as any).magazine_title?.[locale as any] || (article as any).magazine_title?.en || tr({ en: 'Article', te: 'కథనం', hi: 'लेख' })}
                      </span>
                      {article.is_premium && (
                        <div className="bg-red-50 p-1.5 rounded-lg">
                          <Lock className="w-4 h-4 text-red-600" />
                        </div>
                      )}
                    </div>
                    
                    <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-blue-700 transition-colors line-clamp-2 leading-tight">
                      {getLocalizedValue(article.title, locale)}
                    </h3>
                    
                    <p className="text-gray-500 text-sm line-clamp-3 mb-8 leading-relaxed">
                      {getLocalizedValue(article.excerpt, locale)}
                    </p>
                    
                    <div className="flex items-center justify-between mt-auto pt-6 border-t border-gray-50">
                      <div className="flex items-center gap-4 text-xs text-gray-400 font-medium">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-blue-700" /> {article.read_time_minutes} min
                        </span>
                        {article.author && (
                          <span className="flex items-center gap-1.5">
                            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                            {article.author}
                          </span>
                        )}
                      </div>
                      <span className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-blue-700 group-hover:bg-blue-700 group-hover:text-white transition-all transform group-hover:rotate-[-45deg]">
                        <ChevronRight className="w-5 h-5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
