'use client'

import * as Icons from 'lucide-react'
import { useTranslation } from '@/lib/i18n'

interface BenefitCard {
  icon: string;
  title: Record<string, string>;
  description: Record<string, string>;
}

interface DynamicWhyChooseUsProps {
  title?: Record<string, string>;
  subtitle?: Record<string, string>;
  content: {
    cards?: BenefitCard[];
  };
}

// Dynamic Icon Resolver
function renderIcon(name: string, className = "w-6 h-6 text-blue-600") {
  if (!name) return <Icons.HelpCircle className={className} />;
  
  // Convert kebap-case (like book-open) to PascalCase (BookOpen)
  const formattedName = name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
  
  const IconComponent = (Icons as any)[formattedName] || Icons.HelpCircle;
  return <IconComponent className={className} />;
}

export default function DynamicWhyChooseUs({ title, content }: DynamicWhyChooseUsProps) {
  const tr = useTranslation()

  const sectionTitle = title || {
    en: 'Why Choose Us?',
    te: 'మమ్మల్ని ఎందుకు ఎంచుకోవాలి?',
    hi: 'हमें क्यों चुनें?'
  }

  const cards = content?.cards || []

  if (cards.length === 0) {
    return null
  }

  return (
    <section className="py-16 bg-gray-50/50 border-y border-gray-100/80">
      <div className="container mx-auto px-4 max-w-7xl">
        <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-12 tracking-tight">
          {tr(sectionTitle)}
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {cards.map((card, idx) => (
            <div 
              key={idx} 
              className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 border border-gray-100 flex flex-col items-center text-center"
            >
              <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center mb-5 border border-blue-100/50 shadow-inner">
                {renderIcon(card.icon, "w-7 h-7 text-blue-600")}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 tracking-tight">
                {tr(card.title)}
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm">
                {tr(card.description)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
