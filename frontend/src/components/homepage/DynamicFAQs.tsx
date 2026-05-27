'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useTranslation } from '@/lib/i18n'

interface FAQItem {
  q: Record<string, string>;
  a: Record<string, string>;
}

interface DynamicFAQsProps {
  title?: Record<string, string>;
  subtitle?: Record<string, string>;
  content: {
    faqs?: FAQItem[];
  };
}

export default function DynamicFAQs({ title, content }: DynamicFAQsProps) {
  const tr = useTranslation()
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const sectionTitle = title || {
    en: 'Frequently Asked Questions',
    te: 'తరచుగా అడిగే ప్రశ్నలు',
    hi: 'अक्सर पूछे जाने वाले प्रश्न'
  }

  const faqs = content?.faqs || []

  if (faqs.length === 0) {
    return null
  }

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">{tr(sectionTitle)}</h2>
          <div className="w-24 h-1 bg-red-600 mx-auto rounded-full"></div>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div 
              key={idx} 
              className="border border-gray-200 rounded-xl overflow-hidden bg-white hover:border-blue-200 transition-colors shadow-sm"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-6 py-5 flex items-center justify-between bg-white focus:outline-none"
              >
                <span className="font-semibold text-lg text-gray-900 text-left pr-4">
                  {tr(faq.q)}
                </span>
                <span className={`transform transition-transform duration-300 shrink-0 ${
                  openFaq === idx ? 'rotate-45 text-red-600' : 'text-blue-700'
                }`}>
                  <Plus className="w-6 h-6" />
                </span>
              </button>
              <div
                className={`px-6 text-gray-600 leading-relaxed overflow-hidden transition-all duration-300 ease-in-out ${
                  openFaq === idx ? 'max-h-60 pb-5 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                {tr(faq.a)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
