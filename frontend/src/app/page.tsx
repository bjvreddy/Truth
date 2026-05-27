'use client'

import { useEffect, useState } from 'react'
import { homepageApi } from '@/lib/api'
import { LanguageSwitcher, useTranslation, useLocale } from '@/lib/i18n'
import Header from '@/components/Header'

// Import dynamic sections
import DynamicHero from '@/components/homepage/DynamicHero'
import DynamicWhyChooseUs from '@/components/homepage/DynamicWhyChooseUs'
import DynamicChooseYourPlan from '@/components/homepage/DynamicChooseYourPlan'
import DynamicLatestMagazines from '@/components/homepage/DynamicLatestMagazines'
import DynamicFAQs from '@/components/homepage/DynamicFAQs'
import DynamicCustomSection from '@/components/homepage/DynamicCustomSection'
import HomepagePlans from '@/components/homepage/HomepagePlans'

// Original static fallbacks
import { Clock, BookOpen, Shield, Languages, Check, Plus, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { magazineApi } from '@/lib/api'
import { Magazine } from '@/lib/types'
import { getLocalizedValue } from '@/lib/utils'

const heroImages = [
  "https://images.unsplash.com/photo-1588666309990-d68f08e3d4a6?auto=format&fit=crop&q=80&w=1200",
  "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=1200",
  "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=1200",
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=1200"
];

const fallbackHeroSlides = [
  {
    tag: { en: 'Exclusive', te: 'ప్రత్యేకం', hi: 'अनన्य' },
    title: {
      en: 'Record-Breaking, Stunning Performance Leads The Swimmer To A Victory, Securing Their Place In History.',
      te: 'రికార్డు స్థాయిలో, అద్భుతమైన ప్రదర్శన ఈతగాడిని విజయం వైపు నడిపిస్తుంది, చరిత్రలో తమ స్థానాన్ని భద్రపరుచుకుంది.',
      hi: 'रिकॉर्ड-तोड़, शानदार प्रदर्शन तैराक को जीत की ओर ले जाता है, इतिहास में अपनी जगह सुरक्षित करता है।'
    },
    description: {
      en: 'Dive into thousands of premium articles across multiple languages with our exclusive digital access. Explore our curated selection of top-tier magazines.',
      te: 'మా ప్రత్యేక డిజిటల్ యాక్సెస్‌తో బహుళ భాషల్లో వేలాది ప్రీమియం కథనాలను చదవండి. అగ్రశ్రేణి మ్యాగజైన్‌ల యొక్క మా ఎంపికను అన్వేషించండి.',
      hi: 'हमारे विशेष डिजिटल एक्सेस के साथ कई भाषाओं में हजारों प्रीमियम लेखों में गोता लगाएँ।  शीर्ष स्तरीय पत्रिकाओं के हमारे क्यूरेटेड चयन का अन्वेषण करें।'
    },
    read_time: { en: '5 Minutes', te: '5 నిమిషాలు', hi: '5 मिनट' },
    image_url: heroImages[0]
  },
  {
    tag: { en: 'Culture', te: 'సంస్కృతి', hi: 'संस्कृति' },
    title: {
      en: "A Quiet Moment in the Crowd: A Monk Dives into the News",
      te: "జనసమూహంలో ఒక నిశ్శబ్ద క్షణం: వార్తల్లో మునిగిపోయిన సన్యాసి",
      hi: "भीड़ में एक शांत क्षण: खबरों में डूबा एक भिक्षु"
    },
    description: {
      en: "Amidst the hustle and bustle of a busy street, a monk quietly reads a newspaper, seemingly absorbed in the world and finding peace in everyday stories.",
      te: "రద్దీగా ఉండే వీధి గందరంగోళంలో, ఒక సన్యాసి నిశ్శబ్దంగా వార్తాపత్రికను చదువుతాడు, ప్రపంచంలో లీనమై ప్రశాంతతను పొందుతాడు.",
      hi: "एक व्यस्त सड़क की हलचल के बीच, एक भिक्षु चुपचाप अखबार पढ़ता है, दुनिया में लीन दिखाई देता है और रोजमर्रा की कहानियों में शांति पाता है।"
    },
    read_time: { en: '6 Minutes', te: '6 నిమిషాలు', hi: '6 मिनट' },
    image_url: heroImages[1]
  },
  {
    tag: { en: 'Europe', te: 'యూరప్', hi: 'यूरोप' },
    title: {
      en: "Romania and Bulgaria fully join Europe's borderless travel zone",
      te: "యూరప్ సరిహద్దులు లేని ప్రయాణ జోన్‌లో రొమేనియా మరియు బల్గేరియా పూర్తిగా చేరాయి",
      hi: "रोमानिया और बुल्गारिया पूरी तरह से यूरोप के सीमाहीन यात्रा क्षेत्र में शामिल हुए"
    },
    description: {
      en: "A historic milestone as both nations integrate completely into the Schengen area, opening up new opportunities for trade, travel, and seamless migration.",
      te: "శీఘ్ర వర్తకం, ప్రయాణం మరియు అతుకులు లేని వలసల కోసం కొత్త అవకాశాలను తెరుస్తూ, రెండు దేశాలు స్కెంజెన్ ప్రాంతంలో పూర్తిగా విలీనం అయ్యాయి.",
      hi: "एक ऐतिहासिक मील का पत्थर क्योंकि दोनों देश पूरी तरह से शेंगेन क्षेत्र में एकीकृत हो गए हैं, जिससे व्यापार, यात्रा और निर्बाध प्रवास के नए अवसर खुल रहे हैं।"
    },
    read_time: { en: '10 Minutes', te: '10 నిమిషాలు', hi: '10 मिनट' },
    image_url: heroImages[2]
  },
  {
    tag: { en: 'Technology', te: 'సాంకేతికత', hi: 'तकनीక' },
    title: {
      en: "Emerging Startups Showcase Innovations at Local Tech Expo",
      te: "స్థానిక టెక్ ఎక్స్‌పోలో తాజా ఆవిష్కరణలను ప్రదర్శిస్తున్న అభివృద్ధి చెందుతున్న స్టార్టప్‌లు",
      hi: "स्थानीय टेक एक्सपो में नवाचारों का प्रदर्शन करते उभरते स्टार्टअप"
    },
    description: {
      en: "Discover how local entrepreneurs are leveraging artificial intelligence and green technology to solve critical real-world challenges in this year's tech summit.",
      te: "ఈ సంవత్సరం జరిగిన టెక్ సమ్మిట్‌లో స్థానిక వ్యవస్థాపకులు ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ మరియు గ్రీన్ టెక్నాలజీని ఎలా ఉపయోగిస్తున్నారో తెలుసుకోండి.",
      hi: "जानें कि कैसे स्थानीय उद्यमी इस वर्ष के तकनीकी शिखर सम्मेलन में वास्तविक दुनिया की गंभीर चुनौतियों को हल करने के लिए कृत्रिम बुद्धिमत्ता और हरित तकनीक का लाभ उठा रहे हैं।"
    },
    read_time: { en: '12 Minutes', te: '12 నిమిషాలు', hi: '12 मिनट' },
    image_url: heroImages[3]
  }
];

const fallbackFaqs = [
  { q: "What languages do you support?", a: "We currently support English, Telugu, and Hindi." },
  { q: "How secure are my payments?", a: "Extremely secure. We use Stripe for all payment processing, which is an industry leader in security." },
  { q: "What is the Lifetime subscription?", a: "The Lifetime subscription gives you unlimited access to all present and future magazines forever with a one-time payment." },
  { q: "Can I cancel my Annual subscription?", a: "Yes, you can cancel your Annual subscription at any time from your account settings." },
  { q: "Are the magazines available offline?", a: "Yes, our mobile app allows you to download magazines for offline reading." },
  { q: "How often are new magazines added?", a: "We add new magazines on a weekly basis, covering a variety of topics." },
  { q: "Can I share my account with family?", a: "Currently, accounts are for individual use only. Family plans are coming soon!" }
];

export default function Home() {
  const { locale } = useLocale()
  const tr = useTranslation()

  // Dynamic layout states
  const [sections, setSections] = useState<any[]>([])
  const [sectionsLoading, setSectionsLoading] = useState(true)

  // Fallback interactive states
  const [fallbackMags, setFallbackMags] = useState<Magazine[]>([])
  const [fallbackLoading, setFallbackLoading] = useState(true)
  const [fallbackError, setFallbackError] = useState<string | null>(null)
  const [fallbackCarouselIdx, setFallbackCarouselIdx] = useState(0)
  const [fallbackActiveHeroIdx, setFallbackActiveHeroIdx] = useState(0)
  const [fallbackHeroHovered, setFallbackHeroHovered] = useState(false)
  const [fallbackHeroProgress, setFallbackHeroProgress] = useState(0)
  const [fallbackFaqOpenIdx, setFallbackFaqOpenIdx] = useState<number | null>(null)

  useEffect(() => {
    async function loadSections() {
      try {
        const data = await homepageApi.list()
        const sectionsList = Array.isArray(data) ? data : (data?.results || [])
        const sorted = [...sectionsList].sort((a: any, b: any) => a.sort_order - b.sort_order)
        setSections(sorted)
      } catch (err) {
        console.error('Failed to load homepage sections from backend:', err)
      } finally {
        setSectionsLoading(false)
      }
    }
    loadSections()
  }, [])

  // Only fetch fallback magazines if sections list is loading or empty
  useEffect(() => {
    if (sectionsLoading || sections.length > 0) return

    async function fetchFallbackMags() {
      try {
        const data = await magazineApi.list({ page: 1 })
        const magazinesArray = Array.isArray(data) ? data : (data.results || [])
        setFallbackMags(magazinesArray.slice(0, 6))
      } catch (err) {
        console.error('Failed to fetch fallback magazines:', err)
        setFallbackError('Could not load magazines')
      } finally {
        setFallbackLoading(false)
      }
    }
    fetchFallbackMags()
  }, [sections, sectionsLoading])

  // Fallback Hero Slides timer
  useEffect(() => {
    if (sections.length > 0 || fallbackHeroHovered || fallbackHeroSlides.length <= 1) return

    const interval = setInterval(() => {
      setFallbackHeroProgress((prev) => {
        if (prev >= 100) {
          setFallbackActiveHeroIdx((idx) => (idx + 1) % fallbackHeroSlides.length)
          return 0
        }
        return prev + 1.25
      })
    }, 100)

    return () => clearInterval(interval)
  }, [fallbackHeroHovered, sections])

  if (sectionsLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-blue-700" />
          <p className="text-gray-500 font-medium">{tr({ en: 'Loading...', te: 'లోడ్ అవుతోంది...', hi: 'लोड हो रहा है...' })}</p>
        </div>
      </div>
    )
  }

  const hasBackendLayout = sections.length > 0

  const nextMags = () => {
    setFallbackCarouselIdx((prev) => Math.min(prev + 2, Math.max(0, fallbackMags.length - 2)))
  }

  const prevMags = () => {
    setFallbackCarouselIdx((prev) => Math.max(prev - 2, 0))
  }

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <Header />

      {hasBackendLayout ? (
        // Render Backend-driven dynamic sections
        sections.map((section) => {
          switch (section.section_type) {
            case 'hero':
              return <DynamicHero key={section.id} content={section.content} />;
            case 'why_choose_us':
              return <DynamicWhyChooseUs key={section.id} title={section.title} content={section.content} />;
            case 'choose_your_plan':
              return <DynamicChooseYourPlan key={section.id} title={section.title} subtitle={section.subtitle} content={section.content} />;
            case 'latest_magazines':
              return <DynamicLatestMagazines key={section.id} title={section.title} content={section.content} />;
            case 'faqs':
              return <DynamicFAQs key={section.id} title={section.title} content={section.content} />;
            case 'custom':
              return <DynamicCustomSection key={section.id} title={section.title} subtitle={section.subtitle} content={section.content} />;
            default:
              return null;
          }
        })
      ) : (
        // Render hardcoded fallback layout
        <>
          {/* Fallback Hero */}
          <section className="pt-6 pb-12 bg-white">
            <div className="container mx-auto px-4 max-w-7xl">
              <div className="flex items-center gap-3 mb-6 bg-gray-50 border border-gray-100 px-4 py-2 rounded-lg text-sm shadow-sm">
                <span className="font-bold text-red-600 whitespace-nowrap uppercase tracking-wider text-xs">{tr({ en: 'Trending:', te: 'ట్రెండింగ్:', hi: 'ट्रेंडिंग:' })}</span>
                <span className="text-gray-700 truncate">
                  {tr({
                    en: 'Stay ahead with the latest business insights: comprehensive analysis, real-time updates, and in-depth coverage.',
                    te: 'తాజా వ్యాపార అంతర్దృష్టులతో ముందంజలో ఉండండి: సమగ్ర విశ్లేషణ, నిజ-సమయ నవీకరణలు మరియు లోతైన కవరేజీ.',
                    hi: 'नवीनतम व्यावसायिक अंतर्दृष्टि के साथ आगे रहें: व्यापक विश्लेषण, रीयल-टाइम अपडेट और गहन कवरेज।'
                  })}
                </span>
              </div>

              <div 
                className="grid lg:grid-cols-12 gap-8"
                onMouseEnter={() => setFallbackHeroHovered(true)}
                onMouseLeave={() => setFallbackHeroHovered(false)}
              >
                <div className="lg:col-span-8 group cursor-pointer flex flex-col justify-between">
                  <div className="relative overflow-hidden rounded-xl mb-5 aspect-[16/10] bg-gray-100 shadow-md border border-gray-100 flex-shrink-0">
                    <img 
                      src={fallbackHeroSlides[fallbackActiveHeroIdx].image_url} 
                      alt={tr(fallbackHeroSlides[fallbackActiveHeroIdx].title)}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    />
                    <div className="absolute top-4 left-4 z-10">
                      <span className="bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-sm uppercase tracking-widest shadow-md">
                        {tr(fallbackHeroSlides[fallbackActiveHeroIdx].tag)}
                      </span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-6 pt-20 flex justify-between items-end z-10">
                      <div className="flex items-center text-xs text-white/90 gap-1.5 backdrop-blur-md bg-black/40 px-3 py-1.5 rounded-full border border-white/10 font-medium">
                        <Clock className="w-3.5 h-3.5 text-red-400" />
                        <span>{tr(fallbackHeroSlides[fallbackActiveHeroIdx].read_time)} {tr({ en: 'read', te: 'పఠనం', hi: 'पठन' })}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-3 group-hover:text-blue-700 transition-colors leading-tight tracking-tight">
                      {tr(fallbackHeroSlides[fallbackActiveHeroIdx].title)}
                    </h2>
                    <p className="text-gray-600 text-lg leading-relaxed line-clamp-3">
                      {tr(fallbackHeroSlides[fallbackActiveHeroIdx].description)}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-4 pt-1 justify-between">
                  {fallbackHeroSlides.map((item, idx) => {
                    const isActive = idx === fallbackActiveHeroIdx;
                    return (
                      <div 
                        key={idx} 
                        onClick={() => { setFallbackActiveHeroIdx(idx); setFallbackHeroProgress(0); }}
                        className={`flex gap-4 p-3 rounded-xl cursor-pointer items-center transition-all duration-300 relative border overflow-hidden ${
                          isActive ? 'bg-blue-50/60 border-blue-200/80 shadow-md translate-x-1' : 'border-transparent hover:bg-gray-50/80 hover:border-gray-200/50 hover:translate-x-1'
                        }`}
                      >
                        {isActive && (
                          <div className="absolute bottom-0 left-0 h-[3px] bg-blue-600 transition-all duration-100" style={{ width: `${fallbackHeroProgress}%`, zIndex: 20 }} />
                        )}
                        <div className="w-28 aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 shadow-sm relative border border-gray-200/40">
                          <img src={item.image_url} alt={tr(item.title)} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex flex-col justify-center flex-1">
                          <span className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${isActive ? 'text-blue-700 font-extrabold' : 'text-gray-400'}`}>{tr(item.tag)}</span>
                          <h3 className={`font-bold text-sm leading-snug line-clamp-2 ${isActive ? 'text-blue-900 font-extrabold' : 'text-gray-900 hover:text-blue-700'}`}>{tr(item.title)}</h3>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Fallback Why Choose Us */}
          <section className="py-24 bg-gray-50">
            <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">{tr({ en: 'Why Choose Us?', te: 'మమ్మల్ని ఎందుకు ఎంచుకోవాలి?', hi: 'हमें क्यों चुनें?' })}</h2>
                <div className="w-24 h-1 bg-red-600 mx-auto rounded-full"></div>
              </div>
              <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <BookOpen className="w-8 h-8 text-blue-700" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-gray-900">{tr({ en: 'Premium Magazines', te: 'ప్రీమియం మ్యాగజైన్లు', hi: 'प्रीमियम पत्रिकाएं' })}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {tr({
                      en: 'Access a curated collection of high-quality magazines spanning numerous genres, thoughtfully written to engage and inform.',
                      te: 'అనేక శైలులలో విస్తరించి ఉన్న అధిక-నాణ్యత మ్యాగజైన్ల సేకరణను పొందండి.',
                      hi: 'कई शैलियों में फैली उच्च गुणवत्ता वाली पत्रिकाओं के क्यूरेटेड संग्रह तक पहुँचें।'
                    })}
                  </p>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center">
                  <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Shield className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-gray-900">{tr({ en: 'Secure Payments', te: 'సురక్షిత చెల్లింపులు', hi: 'सुरक्षित भुगतान' })}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {tr({
                      en: 'Your data and transactions are protected. We utilize state-of-the-art encryption and industry-leading secure infrastructure.',
                      te: 'మీ డేటా మరియు లావాదేవీలు రక్షించబడతాయి. మేము అత్యాధునిక ఎన్క్రిప్షన్‌ను ఉపయోగిస్తాము.',
                      hi: 'आपका डेटा और लेनदेन सुरक्षित हैं। हम अत्याधुनिक एन्क्रिप्शन का उपयोग करते हैं।'
                    })}
                  </p>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Languages className="w-8 h-8 text-blue-700" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-gray-900">{tr({ en: 'Multilingual Support', te: 'బహుభాషా మద్దతు', hi: 'बहुभाषी समर्थन' })}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {tr({
                      en: 'Enjoy content in your preferred language. We proudly support English, Telugu, and Hindi natively across our platform.',
                      te: 'మీకు నచ్చిన భాషలో కంటెంట్‌ను ఆస్వాదించండి. మేము ఇంగ్లీష్, తెలుగు మరియు హిందీకి మద్దతు ఇస్తాము.',
                      hi: 'अपनी पसंद की भाषा में सामग्री का आनंद लें। हम अंग्रेजी, तेलुगु और हिंदी का समर्थन करते हैं।'
                    })}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Fallback Plans */}
            <HomepagePlans />

            {/* Fallback Magazines */}
          <section className="py-24 bg-gray-50 border-t border-b border-gray-200">
            <div className="container mx-auto px-4 max-w-6xl">
              <div className="flex items-center justify-between mb-12">
                <div>
                  <h2 className="text-4xl font-bold text-gray-900 mb-4">{tr({ en: 'Latest Magazines', te: 'తాజా మ్యాగజైన్లు', hi: 'नवीनतम पत्रिकाएं' })}</h2>
                  <div className="w-24 h-1 bg-blue-700 rounded-full"></div>
                </div>
                <div className="flex items-center gap-6">
                  <Link href="/magazines" className="text-sm font-bold text-blue-700 hover:text-blue-800 hover:underline flex items-center gap-1">
                    {tr({ en: 'View All', te: 'అన్నీ చూడండి', hi: 'सभी देखें' })} →
                  </Link>
                  <div className="flex gap-3">
                    <button
                      onClick={prevMags}
                      disabled={fallbackCarouselIdx === 0}
                      className="p-3 rounded-full border border-gray-300 bg-white text-gray-600 hover:text-blue-700 hover:border-blue-700 disabled:opacity-40 disabled:hover:border-gray-300 disabled:hover:text-gray-600 transition-all shadow-sm"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button
                      onClick={nextMags}
                      disabled={fallbackMags.length <= 2 || fallbackCarouselIdx >= fallbackMags.length - 2}
                      className="p-3 rounded-full border border-gray-300 bg-white text-gray-600 hover:text-blue-700 hover:border-blue-700 disabled:opacity-40 disabled:hover:border-gray-300 disabled:hover:text-gray-600 transition-all shadow-sm"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>

              {fallbackLoading ? (
                <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-blue-700" /></div>
              ) : fallbackError ? (
                <div className="text-center py-20 text-red-600">{fallbackError}</div>
              ) : fallbackMags.length === 0 ? (
                <div className="text-center py-20 text-gray-500 text-lg">No magazines available at the moment.</div>
              ) : (
                <div className="grid md:grid-cols-2 gap-8">
                  {fallbackMags.slice(fallbackCarouselIdx, fallbackCarouselIdx + 2).map((magazine) => (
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
                          <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Premium</div>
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

          {/* Fallback FAQs */}
          <section className="py-24 bg-white">
            <div className="container mx-auto px-4 max-w-3xl">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">{tr({ en: 'Frequently Asked Questions', te: 'తరచుగా అడిగే ప్రశ్నలు', hi: 'అक्सर पूछे जाने वाले प्रश्न' })}</h2>
                <div className="w-24 h-1 bg-red-600 mx-auto rounded-full"></div>
              </div>
              <div className="space-y-4">
                {fallbackFaqs.map((faq, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-xl overflow-hidden bg-white hover:border-blue-200 transition-colors shadow-sm">
                    <button
                      onClick={() => setFallbackFaqOpenIdx(fallbackFaqOpenIdx === idx ? null : idx)}
                      className="w-full px-6 py-5 flex items-center justify-between bg-white focus:outline-none"
                    >
                      <span className="font-semibold text-lg text-gray-900 text-left pr-4">{faq.q}</span>
                      <span className={`transform transition-transform duration-300 shrink-0 ${fallbackFaqOpenIdx === idx ? 'rotate-45 text-red-600' : 'text-blue-700'}`}>
                        <Plus className="w-6 h-6" />
                      </span>
                    </button>
                    <div className={`px-6 text-gray-600 leading-relaxed overflow-hidden transition-all duration-300 ease-in-out ${fallbackFaqOpenIdx === idx ? 'max-h-40 pb-5 opacity-100' : 'max-h-0 opacity-0'}`}>
                      {faq.a}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Footer */}
      <footer className="bg-gray-50 py-12 border-t border-gray-200 text-center">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-4 tracking-tight">
            <span className="text-blue-700">Truth</span>
            <span className="text-red-600">Magazine</span>
          </h2>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            {tr({
              en: 'Empowering readers with unbiased truth and knowledge across the globe.',
              te: 'ప్రపంచవ్యాప్తంగా నిష్పాక్షికమైన నిజం మరియు విజ్ఞానంతో పాఠకులను శక్తివంతం చేయడం.',
              hi: 'दुनिया भर में निष्पक्ष सच्चाई और ज्ञान के साथ पाठकों को सशक्त बनाना।'
            })}
          </p>
          <p className="text-sm text-gray-400 font-medium">&copy; 2026 Truth Magazine. {tr({ en: 'All rights reserved.', te: 'అన్ని హక్కులు ప్రత్యేకించబడినవి.', hi: 'सर्वाधिकार सुरक्षित।' })}</p>
        </div>
      </footer>
    </main>
  )
}
