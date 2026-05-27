'use client'

import { Check } from 'lucide-react'
import { useTranslation } from '@/lib/i18n'

interface PlanTier {
  plan_slug: string;
  is_featured?: boolean;
  badge_text?: Record<string, string>;
  title: Record<string, string>;
  price: string;
  billing_period: Record<string, string>;
  features: Record<string, string>[];
  button_text: Record<string, string>;
  button_link?: string;
}

interface DynamicChooseYourPlanProps {
  title?: Record<string, string>;
  subtitle?: Record<string, string>;
  content: {
    plans?: PlanTier[];
  };
}

export default function DynamicChooseYourPlan({ title, subtitle, content }: DynamicChooseYourPlanProps) {
  const tr = useTranslation()

  const sectionTitle = title || {
    en: 'Choose Your Plan',
    te: 'మీ ప్లాన్‌ను ఎంచుకోండి',
    hi: 'अपनी योजना चुनें'
  }

  const sectionSubtitle = subtitle || {
    en: 'Unlock unlimited access to all magazines.',
    te: 'అన్ని మ్యాగజైన్లకు అపరిమిత ప్రాప్తిని పొందండి.',
    hi: 'सभी पत्रिकाओं तक असीमित पहुंच अनलॉक करें।'
  }

  const plans = content?.plans || []

  if (plans.length === 0) {
    return null
  }

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">{tr(sectionTitle)}</h2>
          <div className="w-24 h-1 bg-blue-700 mx-auto rounded-full"></div>
          <p className="text-gray-600 mt-6 text-lg">{tr(sectionSubtitle)}</p>
        </div>

        <div className="flex flex-col md:flex-row justify-center items-center gap-8 max-w-5xl mx-auto">
          {plans.map((plan, idx) => {
            const isFeatured = plan.is_featured;
            const link = plan.button_link || '/plans';

            return (
              <div 
                key={idx} 
                className={`flex-1 w-full max-w-md bg-white border rounded-3xl p-8 shadow-sm hover:shadow-lg transition-shadow relative overflow-hidden ${
                  isFeatured 
                    ? 'border-2 border-red-600 shadow-2xl md:-translate-y-4' 
                    : 'border-gray-200'
                }`}
              >
                {isFeatured ? (
                  plan.badge_text ? (
                    <div className="absolute top-5 right-5 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                      {tr(plan.badge_text)}
                    </div>
                  ) : (
                    <div className="absolute top-5 right-5 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                      {tr({ en: 'Best Value', te: 'ఉత్తమ విలువ', hi: 'सर्वोत्तम मूल्य' })}
                    </div>
                  )
                ) : (
                  <div className="h-2 bg-blue-700 absolute top-0 left-0 right-0"></div>
                )}
                
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{tr(plan.title)}</h3>
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-5xl font-extrabold text-gray-900">{plan.price}</span>
                  <span className="text-gray-500 font-medium">
                    {isFeatured ? '' : '/'}{tr(plan.billing_period)}
                  </span>
                </div>
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, fIdx) => (
                    <li 
                      key={fIdx} 
                      className={`flex items-center gap-3 ${isFeatured ? 'text-gray-900 font-medium' : 'text-gray-700'}`}
                    >
                      <Check className={`w-5 h-5 shrink-0 ${isFeatured ? 'text-red-600' : 'text-blue-700'}`} />
                      <span>{tr(feature)}</span>
                    </li>
                  ))}
                </ul>
                <a href={link} className="block w-full">
                  <button 
                    className={`w-full py-4 rounded-xl font-bold transition-colors ${
                      isFeatured 
                        ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg hover:shadow-red-600/30' 
                        : 'border-2 border-blue-700 text-blue-700 hover:bg-blue-50'
                    }`}
                  >
                    {tr(plan.button_text)}
                  </button>
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  )
}
