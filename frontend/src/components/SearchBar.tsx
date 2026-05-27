'use client'

import { useState, useCallback } from 'react'
import { Search, X } from 'lucide-react'

interface SearchResult {
  id: string
  type: 'magazine' | 'article'
  title: string
  excerpt?: string
  magazine_title?: string
}

interface SearchProps {
  onResults?: (results: SearchResult[]) => void
  placeholder?: string
}

export default function SearchBar({ onResults, placeholder = 'Search magazines and articles...' }: SearchProps) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<SearchResult[]>([])
  const [showResults, setShowResults] = useState(false)

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([])
      setShowResults(false)
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/magazines/?search=${encodeURIComponent(searchQuery)}`)
      if (response.ok) {
        const data = await response.json()
        const mappedResults: SearchResult[] = data.results?.map((item: any) => ({
          id: item.id,
          type: 'magazine' as const,
          title: item.title?.en || item.title,
          excerpt: item.subtitle?.en,
        })) || []
        setResults(mappedResults)
        setShowResults(true)
        onResults?.(mappedResults)
      }
    } catch (error) {
      console.error('Search failed:', error)
    }
    setLoading(false)
  }, [onResults])

  // Debounce search
  useState(() => {
    const timer = setTimeout(() => {
      handleSearch(query)
    }, 300)
    return () => clearTimeout(timer)
  })

  const clearSearch = () => {
    setQuery('')
    setResults([])
    setShowResults(false)
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query && setShowResults(true)}
          onBlur={() => setTimeout(() => setShowResults(false), 200)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      {showResults && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-lg shadow-lg max-h-96 overflow-y-auto z-50">
          {loading ? (
            <div className="p-4 text-center text-gray-500">Searching...</div>
          ) : results.length === 0 ? (
            <div className="p-4 text-center text-gray-500">No results found</div>
          ) : (
            <div className="divide-y">
              {results.map((result) => (
                <a
                  key={result.id}
                  href={`/magazines/${result.type === 'magazine' ? result.id : `?article=${result.id}`}`}
                  className="block p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className={`px-2 py-0.5 text-xs rounded ${
                      result.type === 'magazine'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {result.type}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{result.title}</p>
                      {result.excerpt && (
                        <p className="text-sm text-gray-500 truncate">{result.excerpt}</p>
                      )}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
