'use client'

import { useState, useEffect } from 'react'
import YouTube from 'react-youtube'
import { Share2, Link as LinkIcon, Loader2, PlayCircle, Video as VideoIcon } from 'lucide-react'
import { videoApi, trackingApi } from '@/lib/api'
import Link from 'next/link'
import { LanguageSwitcher, useTranslation, useLocale } from '@/lib/i18n'
import { User, ChevronDown, Search } from 'lucide-react'
import Header from '@/components/Header'

interface YouTubeVideo {
  id: string
  title: string
  youtube_id: string
  description: string
  published_at: string
  is_active: boolean
}

export default function VideosPage() {
  const { locale } = useLocale()
  const tr = useTranslation()
  const [videos, setVideos] = useState<YouTubeVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const handlePlayVideo = (video: YouTubeVideo) => {
    setPlayingVideoId(video.youtube_id)
    trackingApi.trackVideoPlay(video.youtube_id, undefined, video.title).catch(err => {
      console.error('Failed to track video play:', err)
    })
  }

  useEffect(() => {
    async function fetchVideos() {
      try {
        const data = await videoApi.list() as any
        const videosArray = Array.isArray(data) ? data : data.results || []
        setVideos(videosArray)
      } catch (error) {
        console.error('Failed to fetch videos:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchVideos()
  }, [])

  const handleShareFacebook = (video: YouTubeVideo) => {
    const url = `https://www.youtube.com/watch?v=${video.youtube_id}`
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank')
  }

  const handleCopyLink = (video: YouTubeVideo) => {
    const url = `https://www.youtube.com/watch?v=${video.youtube_id}`
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(video.id)
      setTimeout(() => setCopiedId(null), 2000)
    })
  }

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <Header />

      {/* Videos Content */}
      <div className="bg-gray-50 py-12 min-h-[calc(100-81px)]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {tr({ en: 'Featured Videos', te: 'ఫీచర్ చేసిన వీడియోలు', hi: 'विशेष वीडियो' })}
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {tr({
                en: 'Watch our latest exclusive interviews, debates, and editorial analyses directly from Truth Magazine.',
                te: 'ట్రూత్ మ్యాగజైన్ నుండి నేరుగా మా తాజా ప్రత్యేక ఇంటర్వ్యూలు, చర్చలు మరియు ఎడిటోరియల్ విశ్లేషణలను చూడండి.',
                hi: 'ट्रुथ मैगजीन से सीधे हमारे नवीनतम विशेष साक्षात्कार, बहस और संपादकीय विश्लेषण देखें।'
              })}
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-blue-700" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {videos.filter(v => v.is_active).map((video) => (
                <div key={video.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden group hover:shadow-xl transition-all duration-300">
                  <div className="relative aspect-video bg-gray-900 cursor-pointer" onClick={() => handlePlayVideo(video)}>
                    {playingVideoId === video.youtube_id ? (
                      <YouTube
                        videoId={video.youtube_id}
                        opts={{ width: '100%', height: '100%', playerVars: { autoplay: 1 } }}
                        className="absolute inset-0 w-full h-full"
                      />
                    ) : (
                      <>
                        <img
                          src={`https://img.youtube.com/vi/${video.youtube_id}/maxresdefault.jpg`}
                          onError={(e) => {
                            e.currentTarget.src = `https://img.youtube.com/vi/${video.youtube_id}/hqdefault.jpg`;
                          }}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-colors">
                          <PlayCircle className="w-16 h-16 text-white opacity-80 group-hover:opacity-100 transition-all transform group-hover:scale-110 drop-shadow-2xl" />
                        </div>
                      </>
                    )}
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-700 transition-colors">{video.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-3 text-sm leading-relaxed">{video.description}</p>
                    
                    <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="text-xs text-gray-400 font-medium">
                        {new Date(video.published_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                      </span>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleShareFacebook(video)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Share on Facebook"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                        </button>
                        <button
                          onClick={() => handleCopyLink(video)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors text-xs font-bold"
                          title="Copy Link"
                        >
                          {copiedId === video.id ? (
                            <><CheckIcon className="w-3 h-3 text-green-600" /> {tr({ en: 'Copied', te: 'కాపీ చేయబడింది', hi: 'कॉपी किया गया' })}</>
                          ) : (
                            <><LinkIcon className="w-3 h-3" /> {tr({ en: 'Copy Link', te: 'లింక్ కాపీ', hi: 'लिंक कॉपी करें' })}</>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {videos.filter(v => v.is_active).length === 0 && (
                <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-gray-200 border-dashed">
                  <VideoIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-gray-900 mb-1">
                    {tr({ en: 'No videos yet', te: 'ఇంకా వీడియోలు లేవు', hi: 'अभी तक कोई वीडियो नहीं' })}
                  </h3>
                  <p className="text-gray-500">
                    {tr({ en: 'Check back later for new content.', te: 'కొత్త కంటెంట్ కోసం మళ్ళీ చూడండి.', hi: 'नई सामग्री के लिए बाद में फिर से देखें।' })}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white py-12 border-t border-gray-200 text-center">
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

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  )
}
