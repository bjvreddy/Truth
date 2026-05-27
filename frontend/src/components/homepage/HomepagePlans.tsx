'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Loader2, Sparkles } from 'lucide-react'
import { useLocale, useTranslation } from '@/lib/i18n'
import { plansApi } from '@/lib/api'
import { SubscriptionPlan } from '@/lib/types'
import { getLocalizedValue, formatPrice } from '@/lib/utils'

export default function HomepagePlans() {
  const { locale } = useLocale()
  const tr = useTranslation()
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchPlans() {
      try {
        const data: any = await plansApi.list()
        const planList = Array.isArray(data) ? data : (data.results || [])
        const sorted = [...planList].sort((a, b) => a.tier_level - b.tier_level)
        setPlans(sorted)
      } catch (err) {
        console.error('Failed to fetch plans:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchPlans()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-blue-700" />
      </div>
    )
  }

  if (plans.length === 0) {
    return null
  }

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            {tr({ en: 'Choose Your Plan', te: 'మీ ప్లాన్‌ను ఎంచుకోండి', hi: 'अपनी योजना चुनें' })}
          </h2>
          <div className="w-24 h-1 bg-blue-700 mx-auto rounded-full"></div>
          <p className="text-gray-600 mt-6 text-lg">
            {tr({ en: 'Unlock unlimited access to all magazines.', te: 'అన్ని మ్యాగజైన్లకు అపరిమిత ప్రాప్తిని పొందండి.', hi: 'सभी पत्रिकाओं तक असीमित पहुंच अनलॉक करें।' })}
          </p>
        </div>

        <div className="flex flex-col md:flex-row justify-center items-stretch gap-8 max-w-6xl mx-auto flex-wrap">
          {plans.slice(0, 3).map((plan) => (
            <div key={plan.id} className={`flex-1 w-full min-w-[280px] max-w-md bg-white border ${plan.is_default ? 'border-2 border-red-600 shadow-2xl md:-translate-y-4' : 'border-gray-200 shadow-sm'} rounded-3xl p-8 hover:shadow-lg transition-all relative overflow-hidden flex flex-col`}>
              {plan.is_default ? (
                <div className="absolute top-5 right-5 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                  <Sparkles className="w-3 h-3 fill-white" />
                  {tr({ en: 'Recommended', te: 'సిఫార్సు చేయబడింది', hi: 'अनुशंसित' })}
                </div>
              ) : (
                <div className="h-2 bg-blue-700 absolute top-0 left-0 right-0"></div>
              )}
              
              <h3 className={`text-2xl font-bold ${plan.is_default ? 'text-red-600' : 'text-gray-900'} mb-2`}>
                {getLocalizedValue(plan.name, locale)}
              </h3>
              
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-5xl font-extrabold text-gray-900">
                  {plan.price_monthly !== null && plan.price_monthly !== undefined 
                    ? formatPrice(plan.price_monthly, plan.currency) 
                    : plan.price_yearly !== null && plan.price_yearly !== undefined
                      ? formatPrice(plan.price_yearly, plan.currency)
                      : plan.price_lifetime !== null && plan.price_lifetime !== undefined
                        ? formatPrice(plan.price_lifetime, plan.currency)
                        : '$0'}
                </span>
                <span className="text-gray-500 font-medium text-sm">
                  {plan.price_monthly !== null && plan.price_monthly !== undefined 
                    ? tr({ en: '/month', te: '/నెల', hi: '/माह' }) 
                    : plan.price_yearly !== null && plan.price_yearly !== undefined
                      ? tr({ en: '/year', te: '/సంవత్సరం', hi: '/वर्ष' })
                      : tr({ en: '/lifetime', te: '/జీవితకాలం', hi: '/लाइफटाइम' })}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 mb-6 flex-grow">
                {getLocalizedValue(plan.description, locale)}
              </p>

              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3">
                  <Check className={`w-5 h-5 shrink-0 ${plan.is_default ? 'text-red-600' : 'text-blue-700'}`} />
                  <span className="text-gray-700 text-sm">
                    {plan.max_articles_per_month ? `${plan.max_articles_per_month} ${tr({ en: 'articles / month', te: 'వ్యాసాలు / నెల', hi: 'लेख / माह' })}` : tr({ en: 'Unlimited articles', te: 'అపరిమిత వ్యాసాలు', hi: 'असीमित लेख' })}
                  </span>
                </li>
                {plan.tier_level > 1 && (
                  <li className="flex items-center gap-3">
                    <Check className={`w-5 h-5 shrink-0 ${plan.is_default ? 'text-red-600' : 'text-blue-700'}`} />
                    <span className="text-gray-700 text-sm">{tr({ en: 'Premium content', te: 'ప్రీమియం కంటెంట్', hi: 'प्रीमियम सामग्री' })}</span>
                  </li>
                )}
              </ul>
              
              <Link href="/plans" className="block mt-auto w-full">
                <button className={`w-full py-4 rounded-xl font-bold transition-colors shadow-sm ${plan.is_default ? 'bg-red-600 text-white hover:bg-red-700 hover:shadow-red-600/30 shadow-lg' : 'border-2 border-blue-700 text-blue-700 hover:bg-blue-50'}`}>
                  {tr({ en: 'View Details', te: 'వివరాలు చూడండి', hi: 'विवरण देखें' })}
                </button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
