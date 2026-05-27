'use client'

import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Check, X, Loader2, ShieldCheck, AlertCircle, Sparkles, Plus, ChevronDown, ChevronUp } from 'lucide-react'
import { plansApi } from '@/lib/api'
import { SubscriptionPlan } from '@/lib/types'
import { getLocalizedValue, formatPrice } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import Header from '@/components/Header'
import { useLocale, useTranslation } from '@/lib/i18n'

// Translations Dictionary for the Plans Page
const texts = {
  choosePlan: {
    en: 'Choose Your Plan',
    te: 'మీ ప్లాన్‌ను ఎంచుకోండి',
    hi: 'अपनी योजना चुनें'
  },
  choosePlanSubtitle: {
    en: 'Access premium content with our flexible plans. Select the billing cycle that fits you best.',
    te: 'మా అనుకూలమైన ప్లాన్‌లతో ప్రీమియం కంటెంట్‌ను యాక్సెస్ చేయండి. మీకు బాగా సరిపోయే బిల్లింగ్ విధానాన్ని ఎంచుకోండి.',
    hi: 'हमारी लचीली योजनाओं के साथ प्रीमियम सामग्री तक पहुँचें। वह बिलिंग चक्र चुनें जो आपके लिए सबसे उपयुक्त हो।'
  },
  monthly: {
    en: 'Monthly',
    te: 'నెలవారీ',
    hi: 'मासिक'
  },
  yearly: {
    en: 'Yearly',
    te: 'వార్షిక',
    hi: 'वार्षिक'
  },
  lifetime: {
    en: 'Lifetime',
    te: 'జీవితకాలం',
    hi: 'लाइफटाइम'
  },
  savePct: {
    en: 'Save ~17%',
    te: 'దాదాపు 17% ఆదా',
    hi: 'लगभग 17% बचत'
  },
  checkoutCancelled: {
    en: 'Checkout Cancelled',
    te: 'చెల్లింపు రద్దు చేయబడింది',
    hi: 'चेकआउट रद्द कर दिया गया'
  },
  checkoutCancelledDesc: {
    en: 'Your payment process was cancelled. You have not been charged.',
    te: 'మీ చెల్లింపు ప్రక్రియ రద్దు చేయబడింది. మీకు ఎటువంటి రుసుము విధించబడలేదు.',
    hi: 'आपकी भुगतान प्रक्रिया रद्द कर दी गई थी। आपसे कोई शुल्क नहीं लिया गया है।'
  },
  perMonth: {
    en: '/month',
    te: '/నెల',
    hi: '/माह'
  },
  perYear: {
    en: '/year',
    te: '/సంవత్సరం',
    hi: '/वर्ष'
  },
  perLifetime: {
    en: '/one-time',
    te: '/ఒకేసారి చెల్లింపు',
    hi: '/एक बार का भुगतान'
  },
  monthlyOnly: {
    en: 'Monthly Billing Only',
    te: 'నెలవారీ బిల్లింగ్ మాత్రమే',
    hi: 'केवल मासिक बिलिंग'
  },
  otherBillingOnly: {
    en: 'Monthly/Yearly Billing Only',
    te: 'నెలవారీ/వార్షిక బిల్లింగ్ మాత్రమే',
    hi: 'केवल मासिक/वार्षिक बिलिंग'
  },
  recommended: {
    en: 'Recommended',
    te: 'సిఫార్సు చేయబడింది',
    hi: 'अनुशंसित'
  },
  equivalentTo: {
    en: 'Equivalent to',
    te: 'సమానం',
    hi: 'के बराबर'
  },
  subscribe: {
    en: 'Subscribe Now',
    te: 'ఇప్పుడే చందా పొందండి',
    hi: 'अभी सदस्यता लें'
  },
  securePayment: {
    en: 'Secure payment processed by Stripe',
    te: 'Stripe ద్వారా సురక్షితమైన చెల్లింపు ప్రక్రియ',
    hi: 'Stripe द्वारा सुरक्षित भुगतान संसाधित'
  },
  faqTitle: {
    en: 'Frequently Asked Questions',
    te: 'తరచుగా అడిగే ప్రశ్నలు',
    hi: 'अक्सर पूछे जाने वाले प्रश्न'
  },
  basicPlanTitle: {
    en: 'Basic',
    te: 'ప్రాథమిక',
    hi: 'बुनियादी'
  },
  premiumPlanTitle: {
    en: 'Premium',
    te: 'ప్రీమియం',
    hi: 'प्रीमियम'
  },
  lifetimePlanTitle: {
    en: 'Lifetime',
    te: 'జీవితకాలం',
    hi: 'लाइफटाइम'
  },
  articlesPerMonth: {
    en: 'articles / month',
    te: 'వ్యాసాలు / నెల',
    hi: 'लेख / माह'
  },
  freeMagazinesAccess: {
    en: 'Free magazines access',
    te: 'ఉచిత మ్యాగజైన్ల ప్రాప్తి',
    hi: 'मुफ़्त पत्रिकाओं तक पहुँच'
  },
  pdfDownloads: {
    en: 'PDF downloads of all issues',
    te: 'అన్ని సంచికల PDF డౌన్‌లోడ్‌లు',
    hi: 'सभी अंकों के पीडीएफ डाउनलोड'
  },
  premiumContent: {
    en: 'Premium content & articles',
    te: 'ప్రీమియం కంటెంట్ మరియు వ్యాసాలు',
    hi: 'प्रीमियम सामग्री और लेख'
  },
  unlimitedArticles: {
    en: 'Unlimited articles',
    te: 'అపరిమిత వ్యాసాలు',
    hi: 'असीमित लेख'
  },
  premiumAccess: {
    en: 'Premium access',
    te: 'ప్రీమియం ప్రాప్తి',
    hi: 'प्रीमियम पहुंच'
  },
  adFreeExperience: {
    en: 'Ad-free experience',
    te: 'ప్రకటనలు లేని అనుభవం',
    hi: 'विज्ञापन-मुक्त अनुभव'
  },
  earlyAccess: {
    en: 'Early access to releases',
    te: 'కొత్త సంచికల ముందస్తు యాక్సెస్',
    hi: 'रिलीज़ तक जल्दी पहुँच'
  },
  exclusiveArticles: {
    en: 'Exclusive articles',
    te: 'ప్రత్యేక వ్యాసాలు',
    hi: 'विशेष लेख'
  },
  permanentAccess: {
    en: '15 years permanent access',
    te: '15 సంవత్సరాల శాశ్వత ప్రాప్తి',
    hi: '15 साल की स्थायी पहुंच'
  },
  viewComparison: {
    en: 'Compare Plans & Features',
    te: 'ప్లాన్‌లు & ఫీచర్‌లను పోల్చండి',
    hi: 'योजनाओं और सुविधाओं की तुलना करें'
  },
  featureMatrixTitle: {
    en: 'Plan Comparison Matrix',
    te: 'ప్లాన్ల వివరణాత్మక పోలిక',
    hi: 'योजना तुलना मैट्रिक्स'
  },
  featuresLabel: {
    en: 'Features',
    te: 'ఫీచర్లు',
    hi: 'विशेषताएं'
  }
}

const faqItems = [
  {
    q: {
      en: 'Can I cancel my subscription anytime?',
      te: 'నేను నా చందాను ఎప్పుడైనా రద్దు చేసుకోవచ్చా?',
      hi: 'क्या मैं अपनी सदस्यता कभी भी रद्द कर सकता हूँ?'
    },
    a: {
      en: 'Absolutely. You can cancel your monthly or yearly recurring subscription at any time directly from your dashboard settings. You will continue to have full access to your plan benefits until the end of your current billing period.',
      te: 'ఖచ్చితంగా. మీరు మీ డ్యాష్‌బోర్డ్ సెట్టింగ్‌ల నుండి ఎప్పుడైనా మీ నెలవారీ లేదా వార్షిక పునరావృత చందాను రద్దు చేయవచ్చు. ప్రస్తుత బిల్లింగ్ వ్యవధి ముగిసే వరకు మీకు ప్లాన్ ప్రయోజనాలు అందుబాటులో ఉంటాయి.',
      hi: 'बिल्कुल। आप अपने डैशबोर्ड सेटिंग्स से सीधे किसी भी समय अपनी मासिक या वार्षिक आवर्ती सदस्यता को रद्द कर सकते हैं। आप अपने वर्तमान बिलिंग चक्र के अंत तक अपनी योजना के लाभों का उपयोग जारी रख सकेंगे।'
    }
  },
  {
    q: {
      en: 'What billing cycles are available?',
      te: 'ఎటువంటి బిల్లింగ్ సైకిళ్లు అందుబాటులో ఉన్నాయి?',
      hi: 'कौन से बिलिंग चक्र उपलब्ध हैं?'
    },
    a: {
      en: 'We support Monthly, Yearly, and Lifetime billing. Selecting Yearly saves you roughly 17% compared to monthly billing. Our Lifetime plan is a one-time charge providing full access for a duration of 15 years.',
      te: 'మేము నెలవారీ, వార్షిక మరియు జీవితకాల బిల్లింగ్‌ను సమర్ధిస్తాము. నెలవారీతో పోలిస్తే వార్షిక ప్లాన్‌ను ఎంచుకుంటే దాదాపు 17% ఆదా అవుతుంది. జీవితకాల ప్లాన్ అనేది ఒకేసారి చెల్లింపుతో 15 సంవత్సరాల పూర్తి ప్రాప్తిని అందిస్తుంది.',
      hi: 'हम मासिक, वार्षिक और लाइफटाइम बिलिंग का समर्थन करते हैं। मासिक बिलिंग की तुलना में वार्षिक चुनने पर आपको लगभग 17% की बचत होती है। हमारी लाइफटाइम योजना 15 वर्षों की अवधि के लिए पूर्ण पहुंच प्रदान करने वाला एक बार का शुल्क है।'
    }
  },
  {
    q: {
      en: 'Is my payment secure?',
      te: 'నా చెల్లింపు సురక్షితమేనా?',
      hi: 'क्या मेरा भुगतान सुरक्षित है?'
    },
    a: {
      en: 'Yes. All transactions are securely routed, encrypted, and processed using industry standard Stripe infrastructure. We never store your full payment card details on our servers.',
      te: 'అవును. అన్ని లావాదేవీలు పరిశ్రమ ప్రమాణమైన Stripe మౌలిక సదుపాయాలను ఉపయోగించి సురక్షితంగా రౌట్ చేయబడతాయి, ఎన్‌క్రిప్ట్ చేయబడతాయి మరియు ప్రాసెస్ చేయబడతాయి. మేము మీ పూర్తి కార్డ్ వివరాలను మా సర్వర్లలో ఎప్పటికీ నిల్వ చేయము.',
      hi: 'हाँ। सभी लेनदेन सुरक्षित रूप से रूट, एन्क्रिप्ट और उद्योग मानक Stripe बुनियादी ढांचे का उपयोग करके संसाधित किए जाते हैं। हम कभी भी आपके पूर्ण भुगतान कार्ड विवरण को अपने सर्वर पर संग्रहीत नहीं करते हैं।'
    }
  },
  {
    q: {
      en: 'Can I change my plan later?',
      te: 'నేను నా ప్లాన్‌ను తర్వాత మార్చుకోవచ్చా?',
      hi: 'क्या मैं बाद में अपनी योजना बदल सकता हूँ?'
    },
    a: {
      en: 'Yes, you can upgrade or downgrade your plan from your account page. If upgrading, the remaining balance of your current cycle will be prorated.',
      te: 'అవును, మీ ఖాతా పేజీ నుండి మీ ప్లాన్‌ను అప్‌గ్రేడ్ లేదా డౌన్‌గ్రేడ్ చేయవచ్చు. అప్‌గ్రేడ్ చేసుకుంటే మీ ప్రస్తుత వ్యవధిలో మిగిలిన బ్యాలెన్స్ సర్దుబాటు చేయబడుతుంది.',
      hi: 'हाँ, आप अपने खाता पृष्ठ से अपनी योजना को अपग्रेड या डाउनग्रेड कर सकते हैं। यदि अपग्रेड कर रहे हैं, तो आपके वर्तमान चक्र की शेष राशि का आनुपातिक समायोजन किया जाएगा।'
    }
  },
  {
    q: {
      en: 'Is there a trial period?',
      te: 'ఉచిత ట్రయల్ వ్యవధి ఉందా?',
      hi: 'क्या कोई परीक्षण अवधि है?'
    },
    a: {
      en: 'We do not offer a free trial at this moment. However, you can register a free account which gives you access to a limited number of free articles per month and free magazine releases.',
      te: 'ప్రస్తుతానికి మేము ఉచిత ట్రయల్స్ ఆఫర్ చేయడం లేదు. అయితే, మీరు ఉచిత ఖాతాను నమోదు చేసుకోవడం ద్వారా నెలకు పరిమిత సంఖ్యలో ఉచిత వ్యాసాలను మరియు ఉచిత మ్యాగజైన్ సంచికలను చదవవచ్చు.',
      hi: 'हम इस समय कोई निःशुल्क परीक्षण अवधि प्रदान नहीं करते हैं। हालाँकि, आप एक निःशुल्क खाता पंजीकृत कर सकते हैं जो आपको प्रति माह सीमित संख्या में निःशुल्क लेख और निःशुल्क पत्रिका रिलीज़ तक पहुँच प्रदान करता है।'
    }
  }
]

const comparisonFeatures = [
  {
    name: {
      en: 'Monthly Article Access',
      te: 'నెలవారీ వ్యాసాల ప్రాప్తి',
      hi: 'मासिक लेख पहुंच'
    },
    basic: { en: '2 Articles', te: '2 వ్యాసాలు', hi: '2 लेख' },
    premium: { en: 'Unlimited', te: 'అపరిమితం', hi: 'असीमित' },
    lifetime: { en: 'Unlimited', te: 'అపరిమితం', hi: 'असीमित' }
  },
  {
    name: {
      en: 'Telugu Content & Support',
      te: 'తెలుగు కంటెంట్ మరియు మద్దతు',
      hi: 'तेलुगु सामग्री और समर्थन'
    },
    basic: true,
    premium: true,
    lifetime: true
  },
  {
    name: {
      en: 'English & Hindi Content',
      te: 'ఇంగ్లీష్ మరియు హిందీ కంటెంట్',
      hi: 'अंग्रेजी और हिंदी सामग्री'
    },
    basic: true,
    premium: true,
    lifetime: true
  },
  {
    name: {
      en: 'Audio TTS Player (Read-Aloud)',
      te: 'ఆడియో TTS ప్లేయర్ (వినిపించే సౌకర్యం)',
      hi: 'ऑडियो टीटीएस प्लेयर (बोलकर पढ़ना)'
    },
    basic: { en: 'Free articles only', te: 'ఉచిత వ్యాసాలకు మాత్రమే', hi: 'केवल मुफ्त लेखों के लिए' },
    premium: true,
    lifetime: true
  },
  {
    name: {
      en: 'Ad-Free Reading Experience',
      te: 'ప్రకటనలు లేని పఠన అనుభవం',
      hi: 'विज्ञापन-मुक्त पढ़ने का अनुभव'
    },
    basic: false,
    premium: true,
    lifetime: true
  },
  {
    name: {
      en: 'Download issues in PDF',
      te: 'మ్యాగజైన్ సంచికలను PDFలో డౌన్‌లోడ్ చేయండి',
      hi: 'पीडीएफ में पत्रिका अंक डाउनलोड करें'
    },
    basic: false,
    premium: true,
    lifetime: true
  },
  {
    name: {
      en: 'Early Release Access',
      te: 'కొత్త సంచికల ముందస్తు యాక్సెస్',
      hi: 'रिलीज़ तक जल्दी पहुँच'
    },
    basic: false,
    premium: true,
    lifetime: true
  },
  {
    name: {
      en: 'Duration/Validity',
      te: 'వ్యవధి/పరిమితి',
      hi: 'अवधि/वैधता'
    },
    basic: { en: '30 Days recurring', te: '30 రోజులు పునరావృతం', hi: '30 दिन आवर्ती' },
    premium: { en: 'Monthly/Yearly recurring', te: 'నెలవారీ/వార్షిక పునరావృతం', hi: 'मासिक/वार्षिक आवर्ती' },
    lifetime: { en: '15 Years access', te: '15 సంవత్సరాల ప్రాప్తి', hi: '15 वर्षों तक पहुंच' }
  }
]

function PlansPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated } = useAuth()
  const { locale } = useLocale()
  
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submittingPlanId, setSubmittingPlanId] = useState<string | null>(null)
  const [paymentStatus, setPaymentStatus] = useState<'cancelled' | null>(null)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [showMatrix, setShowMatrix] = useState(false)

  // Local helper to translate simple keys
  const trText = (key: keyof typeof texts) => {
    return texts[key][locale] || texts[key]['en']
  }

  const trObj = (obj: any) => {
    if (!obj) return ''
    return obj[locale] || obj['en'] || ''
  }

  useEffect(() => {
    async function fetchPlans() {
      try {
        const data: any = await plansApi.list()
        const planList = Array.isArray(data) ? data : (data.results || [])
        // Sort plans by tier level
        const sorted = [...planList].sort((a, b) => a.tier_level - b.tier_level)
        setPlans(sorted)
      } catch (err) {
        console.error('Failed to fetch plans:', err)
        setError(locale === 'te' ? 'ప్లాన్‌లను లోడ్ చేయలేకపోయాము' : locale === 'hi' ? 'योजनाएं लोड नहीं की जा सकीं' : 'Could not load plans')
      } finally {
        setLoading(false)
      }
    }
    fetchPlans()
  }, [locale])

  useEffect(() => {
    const status = searchParams.get('payment')
    if (status === 'cancelled') {
      setPaymentStatus('cancelled')
    } else {
      setPaymentStatus(null)
    }
  }, [searchParams])


  const handleSubscribe = async (plan: SubscriptionPlan, cycle: string) => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/plans`)
      return
    }

    setSubmittingPlanId(plan.id)
    try {
      const response = await plansApi.createCheckoutSession({
        plan_id: plan.id,
        billing_cycle: cycle,
        success_url: `${window.location.origin}/account?payment=success`,
        cancel_url: `${window.location.origin}/plans?payment=cancelled`,
      })
      if (response && response.url) {
        window.location.href = response.url
      } else {
        throw new Error('No redirect URL received')
      }
    } catch (err: any) {
      console.error('Checkout error:', err)
      alert(err.message || 'Failed to initialize subscription flow')
    } finally {
      setSubmittingPlanId(null)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col justify-between font-sans">
      <Header />

      {/* Main Content */}
      <div className="flex-grow py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header Typography Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight mb-4">
              {trText('choosePlan')}
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {trText('choosePlanSubtitle')}
            </p>
            <div className="w-16 h-1 bg-red-600 mx-auto rounded-full mt-6"></div>
          </div>

          {/* Payment Status Notification Banner */}
          {paymentStatus === 'cancelled' && (
            <div className="max-w-md mx-auto mb-8 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-amber-800 shadow-sm animate-fade-in">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600" />
              <div>
                <p className="font-bold text-sm">{trText('checkoutCancelled')}</p>
                <p className="text-xs text-amber-700 mt-0.5">{trText('checkoutCancelledDesc')}</p>
              </div>
            </div>
          )}

          
                    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
            {plans.map((plan) => (
              <div key={plan.id} className="bg-white rounded-3xl border border-gray-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between p-8 relative overflow-hidden">
                {plan.is_default && (
                  <div className="absolute top-0 right-6 bg-red-600 text-white text-[10px] font-black tracking-wider uppercase px-4 py-1.5 rounded-b-xl flex items-center gap-1 shadow-sm z-10">
                    <Sparkles className="w-3 h-3 fill-white" /> {trText('recommended')}
                  </div>
                )}
                <div className={plan.is_default ? "h-1.5 bg-red-600 absolute top-0 left-0 right-0" : "h-1.5 bg-gray-200 absolute top-0 left-0 right-0"}></div>
                <div>
                  <h3 className={`text-xl font-bold tracking-tight mb-2 ${plan.is_default ? 'text-red-600' : 'text-gray-900'}`}>
                    {trObj(plan.name)}
                  </h3>
                  
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-4xl font-extrabold text-gray-900">
                      {plan.price_monthly !== null && plan.price_monthly !== undefined 
                        ? formatPrice(plan.price_monthly, plan.currency) 
                        : plan.price_yearly !== null && plan.price_yearly !== undefined
                          ? formatPrice(plan.price_yearly, plan.currency)
                          : plan.price_lifetime !== null && plan.price_lifetime !== undefined
                            ? formatPrice(plan.price_lifetime, plan.currency)
                            : 'Free'}
                    </span>
                    <span className="text-gray-500 font-medium text-sm">
                      {plan.price_monthly !== null && plan.price_monthly !== undefined 
                        ? `/ ${trText('monthly')}` 
                        : plan.price_yearly !== null && plan.price_yearly !== undefined
                          ? `/ ${trText('yearly')}`
                          : plan.price_lifetime !== null && plan.price_lifetime !== undefined
                            ? `/ ${trText('lifetime')}`
                            : ''}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 text-sm leading-relaxed mb-6">
                    {trObj(plan.description)}
                  </p>
                  <hr className="my-6 border-gray-100" />
                  
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600 text-sm font-medium">
                        {plan.max_articles_per_month ? `${plan.max_articles_per_month} ${trText('articlesPerMonth')}` : trText('unlimitedArticles')}
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600 text-sm font-medium">{trText('freeMagazinesAccess')}</span>
                    </li>
                    {plan.tier_level > 1 && (
                      <>
                        <li className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-600 text-sm font-medium">{trText('premiumContent')}</span>
                        </li>
                        <li className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-600 text-sm font-medium">{trText('adFreeExperience')}</span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>
                
                <div className="mt-8">
                  <button
                    onClick={() => handleSubscribe(plan, plan.price_monthly !== null && plan.price_monthly !== undefined ? 'monthly' : plan.price_yearly !== null && plan.price_yearly !== undefined ? 'yearly' : 'lifetime')}
                    disabled={submittingPlanId !== null}
                    className={`w-full py-3 px-4 rounded-xl font-bold transition-all shadow-sm flex items-center justify-center border-2 ${plan.is_default ? 'bg-red-600 text-white border-red-600 hover:bg-red-700' : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'}`}
                  >
                    Subscribe Now
                  </button>
                </div>
              </div>
            ))}
          </div>


          {/* Secure Stripe Notice */}
          <div className="flex items-center justify-center gap-2 mt-16 text-sm text-gray-500 font-medium">
            <ShieldCheck className="w-5 h-5 text-red-600" />
            <span>{trText('securePayment')}</span>
          </div>

          {/* PLAN COMPARISON MATRIX */}
          <div className="mt-20 max-w-4xl mx-auto text-center">
            <button
              onClick={() => setShowMatrix(!showMatrix)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-full text-sm font-bold text-gray-800 hover:bg-gray-50 transition-colors shadow-sm focus:outline-none"
            >
              <span>{trText('viewComparison')}</span>
              {showMatrix ? <ChevronUp className="w-4 h-4 text-gray-600" /> : <ChevronDown className="w-4 h-4 text-gray-600" />}
            </button>

            {showMatrix && (
              <div className="mt-8 bg-white border border-gray-200 rounded-3xl shadow-xl overflow-hidden animate-fade-in text-left">
                <div className="p-6 border-b border-gray-150 bg-gray-50/50">
                  <h3 className="text-lg font-black text-gray-900">{trText('featureMatrixTitle')}</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 font-bold border-b border-gray-150">
                        <th className="px-6 py-4 font-bold text-left">{trText('featuresLabel')}</th>
                        <th className="px-6 py-4 font-bold text-center w-36">{trText('basicPlanTitle')}</th>
                        <th className="px-6 py-4 font-bold text-center w-36">{trText('premiumPlanTitle')}</th>
                        <th className="px-6 py-4 font-bold text-center w-36">{trText('lifetimePlanTitle')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {comparisonFeatures.map((feat, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/40 transition-colors">
                          <td className="px-6 py-4 font-medium text-gray-800">{trObj(feat.name)}</td>
                          
                          {/* Basic Column */}
                          <td className="px-6 py-4 text-center">
                            {typeof feat.basic === 'boolean' ? (
                              feat.basic ? (
                                <Check className="w-5 h-5 text-green-600 mx-auto" />
                              ) : (
                                <X className="w-4 h-4 text-red-500 mx-auto" />
                              )
                            ) : (
                              <span className="text-gray-500 font-semibold">{trObj(feat.basic)}</span>
                            )}
                          </td>

                          {/* Premium Column */}
                          <td className="px-6 py-4 text-center bg-red-50/10 font-medium">
                            {typeof feat.premium === 'boolean' ? (
                              feat.premium ? (
                                <Check className="w-5 h-5 text-green-600 mx-auto font-bold" />
                              ) : (
                                <X className="w-4 h-4 text-red-500 mx-auto" />
                              )
                            ) : (
                              <span className="text-red-700 font-bold">{trObj(feat.premium)}</span>
                            )}
                          </td>

                          {/* Lifetime Column */}
                          <td className="px-6 py-4 text-center">
                            {typeof feat.lifetime === 'boolean' ? (
                              feat.lifetime ? (
                                <Check className="w-5 h-5 text-green-600 mx-auto" />
                              ) : (
                                <X className="w-4 h-4 text-red-500 mx-auto" />
                              )
                            ) : (
                              <span className="text-gray-900 font-bold">{trObj(feat.lifetime)}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* ACCORDION FAQ SECTION */}
          <div className="mt-24 max-w-3xl mx-auto border-t border-gray-200/80 pt-16">
            <h2 className="text-3xl font-black text-gray-900 text-center mb-12">
              {trText('faqTitle')}
            </h2>
            <div className="space-y-4">
              {faqItems.map((faq, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div 
                    key={idx} 
                    className="border border-gray-200 rounded-2xl overflow-hidden bg-white hover:border-gray-300 transition-all shadow-sm"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-6 py-5 flex items-center justify-between bg-white focus:outline-none transition-colors"
                    >
                      <span className="font-bold text-base sm:text-lg text-gray-900 text-left pr-4">
                        {trObj(faq.q)}
                      </span>
                      <span className={`transform transition-transform duration-300 shrink-0 ${
                        isOpen ? 'rotate-45 text-red-600' : 'text-slate-500'
                      }`}>
                        <Plus className="w-5 h-5" />
                      </span>
                    </button>
                    <div
                      className={`px-6 text-gray-600 leading-relaxed overflow-hidden transition-all duration-300 ease-in-out ${
                        isOpen ? 'max-h-60 pb-5 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <p className="text-sm sm:text-base">{trObj(faq.a)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      </div>

      {/* Footer */}
      <footer className="py-10 bg-white border-t border-gray-200 mt-20">
        <div className="container mx-auto px-4 text-center text-gray-500 text-xs sm:text-sm font-medium">
          <p>&copy; {new Date().getFullYear()} Truth Magazine. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}

export default function PlansPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
      </main>
    }>
      <PlansPageContent />
    </Suspense>
  )
}
