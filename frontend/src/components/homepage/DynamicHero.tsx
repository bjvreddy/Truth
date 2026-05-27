'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock } from 'lucide-react'
import { useTranslation } from '@/lib/i18n'

interface HeroSlide {
  tag: Record<string, string>;
  title: Record<string, string>;
  description: Record<string, string>;
  read_time: Record<string, string>;
  image_url: string;
}

interface DynamicHeroProps {
  title?: Record<string, string>;
  subtitle?: Record<string, string>;
  content: {
    ticker_text?: Record<string, string>;
    slides?: HeroSlide[];
  };
}

export default function DynamicHero({ content }: DynamicHeroProps) {
  const tr = useTranslation()
  const [activeHeroIndex, setActiveHeroIndex] = useState(0)
  const [isHeroHovered, setIsHeroHovered] = useState(false)
  const [progress, setProgress] = useState(0)

  const tickerText = content?.ticker_text || {
    en: 'Stay ahead with the latest business insights: comprehensive analysis, real-time updates, and in-depth coverage.',
    te: 'తాజా వ్యాపార అంతర్దృష్టులతో ముందంజలో ఉండండి: సమగ్ర విశ్లేషణ, నిజ-సమయ నవీకరణలు మరియు లోతైన కవరేజీ.',
    hi: 'नवीनतम व्यावसायिक अंतर्दृष्टि के साथ आगे रहें: व्यापक विश्लेषण, रीयल-टाइम अपडेट और गहन कवरेज।'
  }

  const slides = content?.slides || []

  useEffect(() => {
    if (slides.length <= 1 || isHeroHovered) {
      return
    }
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setActiveHeroIndex((index) => (index + 1) % slides.length)
          return 0
        }
        return prev + 1.25 // Increments of 1.25% every 100ms = 8 seconds total
      })
    }, 100)

    return () => clearInterval(interval)
  }, [isHeroHovered, slides.length])

  const selectHero = (idx: number) => {
    setActiveHeroIndex(idx)
    setProgress(0)
  }

  if (slides.length === 0) {
    return null
  }

  const activeSlide = slides[activeHeroIndex]

  return (
    <section className="pt-6 pb-12 bg-white">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Breaking News Ticker */}
        <div className="flex items-center gap-3 mb-6 bg-gray-50 border border-gray-100 px-4 py-2 rounded-lg text-sm shadow-sm">
          <span className="font-bold text-red-600 whitespace-nowrap uppercase tracking-wider text-xs">
            {tr({ en: 'Trending:', te: 'ట్రెండింగ్:', hi: 'ट्रेंडिंग:' })}
          </span>
          <span className="text-gray-700 truncate">
            {tr(tickerText)}
          </span>
        </div>

        <div 
          className="grid lg:grid-cols-12 gap-8"
          onMouseEnter={() => setIsHeroHovered(true)}
          onMouseLeave={() => setIsHeroHovered(false)}
        >
          {/* Left Featured Column */}
          <div className="lg:col-span-8 group cursor-pointer flex flex-col justify-between">
            <div className="relative overflow-hidden rounded-xl mb-5 aspect-[16/10] bg-gray-100 shadow-md border border-gray-100 flex-shrink-0">
              <AnimatePresence mode="wait">
                <motion.img 
                  key={activeHeroIndex}
                  src={activeSlide.image_url} 
                  alt={tr(activeSlide.title)}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                />
              </AnimatePresence>
              <div className="absolute top-4 left-4 z-10">
                <span className="bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-sm uppercase tracking-widest shadow-md">
                  {tr(activeSlide.tag)}
                </span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-6 pt-20 flex justify-between items-end z-10">
                <div className="flex items-center text-xs text-white/90 gap-1.5 backdrop-blur-md bg-black/40 px-3 py-1.5 rounded-full border border-white/10 font-medium">
                  <Clock className="w-3.5 h-3.5 text-red-400" />
                  <span>{tr(activeSlide.read_time)} {tr({ en: 'read', te: 'పఠనం', hi: 'पठन' })}</span>
                </div>
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeHeroIndex}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-3 group-hover:text-blue-700 transition-colors leading-tight tracking-tight">
                  {tr(activeSlide.title)}
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed line-clamp-3">
                  {tr(activeSlide.description)}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right List Column */}
          <div className="lg:col-span-4 flex flex-col gap-4 pt-1 justify-between">
            {slides.map((item, idx) => {
              const isActive = idx === activeHeroIndex;
              return (
                <div 
                  key={idx} 
                  onClick={() => selectHero(idx)}
                  className={`flex gap-4 p-3 rounded-xl cursor-pointer items-center transition-all duration-300 relative border overflow-hidden ${
                    isActive 
                      ? 'bg-blue-50/60 border-blue-200/80 shadow-md translate-x-1' 
                      : 'border-transparent hover:bg-gray-50/80 hover:border-gray-200/50 hover:translate-x-1'
                  }`}
                >
                  {/* Active Progress Bar indicator */}
                  {isActive && slides.length > 1 && (
                    <div className="absolute bottom-0 left-0 h-[3px] bg-blue-600 transition-all duration-100" style={{ width: `${progress}%`, zIndex: 20 }} />
                  )}
                  <div className="w-28 aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 shadow-sm relative border border-gray-200/40">
                    <img 
                      src={item.image_url} 
                      alt={tr(item.title)} 
                      className={`w-full h-full object-cover transition-transform duration-500 ${isActive ? 'scale-105' : 'hover:scale-110'}`} 
                    />
                    {isActive && (
                      <div className="absolute inset-0 bg-blue-900/10 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-center flex-1">
                    <span className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${isActive ? 'text-blue-700 font-extrabold' : 'text-gray-400'}`}>
                      {tr(item.tag)}
                    </span>
                    <h3 className={`font-bold text-sm leading-snug line-clamp-2 transition-colors ${
                      isActive ? 'text-blue-900 font-extrabold' : 'text-gray-900 hover:text-blue-700'
                    }`}>
                      {tr(item.title)}
                    </h3>
                    <div className="flex items-center text-[11px] text-gray-400 gap-1.5 mt-1.5">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span>{tr(item.read_time)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
