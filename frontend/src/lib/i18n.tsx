'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Globe, ChevronDown, Check } from 'lucide-react'

type Language = 'en' | 'te' | 'hi'

interface LocaleContextType {
  locale: Language
  setLocale: (lang: Language) => void
  t: (translations: Record<Language, string>) => string
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined)

const LOCALES: Language[] = ['en', 'te', 'hi']
const LOCALE_NAMES: Record<Language, string> = {
  en: 'English',
  te: 'Telugu',
  hi: 'Hindi'
}

// Translations
const translations: Record<string, Record<Language, string>> = {
  'nav.home': { en: 'Home', te: 'హోమ్', hi: 'होम' },
  'nav.magazines': { en: 'Magazines', te: 'మ్యాగజైన్లు', hi: 'पत्रिकाएं' },
  'nav.plans': { en: 'Plans', te: 'ప్లాన్‌లు', hi: 'योजनाएं' },
  'nav.account': { en: 'My Account', te: 'నా ఖాతా', hi: 'मेरा खाता' },
  'nav.login': { en: 'Login', te: 'లాగిన్', hi: 'लॉगिन' },
  'nav.logout': { en: 'Logout', te: 'లాగ్అవుట్', hi: 'लॉगआउट' },
  'hero.title': { en: 'Truth Magazine', te: 'ట్రూత్ మ్యాగజైన్', hi: 'ट्रुथ मैगज़ीन' },
  'hero.subtitle': { en: 'Premium multilingual content', te: 'ప్రీమియమ్ బహుభాషా కంటెంట్', hi: 'प्रीमियम बहुभाषी सामग्री' },
  'magazine.articles': { en: 'Articles', te: 'వ్యాసాలు', hi: 'लेख' },
  'magazine.pages': { en: 'pages', te: 'పేజీలు', hi: 'पृष्ठ' },
  'common.loading': { en: 'Loading...', te: 'లోడ్ అవుతోంది...', hi: 'लोड हो रहा है...' },
  'common.error': { en: 'An error occurred', te: 'ఒక లోపం సంభవించింది', hi: 'एक त्रुटि हुई' },
  'footer.about': { en: 'About', te: 'గురించి', hi: 'के बारे में' },
  'footer.contact': { en: 'Contact', te: 'సంప్రదించండి', hi: 'संपर्क करें' },
  'footer.terms': { en: 'Terms', te: 'నియమాలు', hi: 'नियम' },
  'footer.privacy': { en: 'Privacy', te: 'గోప్యత', hi: 'गोपनीयता' },
  'cta.subscribe': { en: 'Subscribe Now', te: 'ఇప్పుడే సబ్‌స్క్రైబ్ చేయండి', hi: 'अभी सदस्यता लें' },
  'cta.readMore': { en: 'Read More', te: 'ఇంకా చదవండి', hi: 'और पढ़ें' },
  'cta.signup': { en: 'Sign Up', te: 'సైన్ అప్', hi: 'साइन अप' },
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Language>('en')
  const router = useRouter()
  const pathname = usePathname()

  // Extract locale from URL or localStorage
  useEffect(() => {
    // Check URL path
    const pathLocale = pathname?.match(/^\/(en|te|hi)\//)?.[1] as Language
    if (pathLocale && LOCALES.includes(pathLocale)) {
      setLocaleState(pathLocale)
      return
    }

    // Check stored preference
    const stored = localStorage.getItem('truth_locale') as Language
    if (stored && LOCALES.includes(stored)) {
      setLocaleState(stored)
    }
  }, [pathname])

  const setLocale = (lang: Language) => {
    setLocaleState(lang)
    localStorage.setItem('truth_locale', lang)
  }

  const t = (translationsMap: Record<Language, string>) => {
    return translationsMap[locale] || translationsMap['en']
  }

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  )
}

export function useLocale() {
  const context = useContext(LocaleContext)
  if (context === undefined) {
    throw new Error('useLocale must be used within LocaleProvider')
  }
  return context
}

// Language Switcher Component
export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const handleOutsideClick = () => setIsOpen(false)
    window.addEventListener('click', handleOutsideClick)
    return () => window.removeEventListener('click', handleOutsideClick)
  }, [isOpen])

  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors text-sm text-gray-700 font-medium focus:outline-none"
      >
        <Globe className="w-4 h-4 text-gray-500" />
        <span>{LOCALE_NAMES[locale]}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-50 origin-top-right transition-all">
          {LOCALES.map((lang) => (
            <button
              key={lang}
              onClick={() => {
                setLocale(lang)
                setIsOpen(false)
              }}
              className={`w-full flex items-center justify-between px-4 py-2 text-sm text-left transition-colors ${
                locale === lang
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span>{LOCALE_NAMES[lang]}</span>
              {locale === lang && <Check className="w-4 h-4 text-blue-700" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// Localized Link component
interface LocalizedLinkProps {
  href: string
  locale?: Language
  children: ReactNode
  className?: string
}

export function LocalizedLink({ href, locale, children, className }: LocalizedLinkProps) {
  const { locale: currentLocale } = useLocale()
  const lang = locale || currentLocale

  // Don't add prefix for default locale
  const localePrefix = lang === 'en' ? '' : `/${lang}`

  return (
    <a href={`${localePrefix}${href}`} className={className}>
      {children}
    </a>
  )
}

// Helper to generate localized URLs
export function localizedUrl(path: string, locale: Language): string {
  // Remove existing locale prefix if present
  let cleanPath = path
  for (const l of LOCALES) {
    if (cleanPath.startsWith(`/${l}/`)) {
      cleanPath = cleanPath.slice(3)
      break
    }
  }

  const prefix = locale === 'en' ? '' : `/${locale}`
  return `${prefix}${cleanPath}`
}

// Hook for getting translation
export function useTranslation() {
  const { t } = useLocale()
  return t
}
