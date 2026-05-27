import os
import django
import sys

# Set up Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'truth_backend.settings')
django.setup()

from api.models import HomepageSection

def seed():
    print("Seeding homepage sections...")
    
    # 1. Hero Section
    hero_section, created = HomepageSection.objects.get_or_create(
        section_type="hero",
        defaults={
            "title": {"en": "Hero Section", "te": "హీరో విభాగం", "hi": "हीरो सेक्शन"},
            "subtitle": {"en": "Featured articles and breaking news", "te": "కథనాలు మరియు వార్తలు", "hi": "विशेष लेख और ताज़ा खबरें"},
            "sort_order": 0,
            "is_active": True,
            "content": {
                "ticker_text": {
                    "en": "Stay ahead with the latest business insights: comprehensive analysis, real-time updates, and in-depth coverage.",
                    "te": "తాజా వ్యాపార అంతర్దృష్టులతో ముందంజలో ఉండండి: సమగ్ర విశ్లేషణ, నిజ-సమయ నవీకరణలు మరియు లోతైన కవరేజీ.",
                    "hi": "नवीनतम व्यावसायिक अंतर्दृष्टि के साथ आगे रहें: व्यापक विश्लेषण, रीयल-टाइम अपडेट और गहन कवरेज।"
                },
                "slides": [
                    {
                        "tag": {"en": "Exclusive", "te": "ప్రత్యేకం", "hi": "अनन्य"},
                        "title": {
                            "en": "Record-Breaking, Stunning Performance Leads The Swimmer To A Victory, Securing Their Place In History.",
                            "te": "రికార్డు స్థాయిలో, అద్భుతమైన ప్రదర్శన ఈతగాడిని విజయం వైపు నడిపిస్తుంది, చరిత్రలో తమ స్థానాన్ని భద్రపరుచుకుంది.",
                            "hi": "रिकॉर्ड-तोड़, शानदार प्रदर्शन तैराक को जीत की ओर ले जाता है, इतिहास में अपनी जगह सुरक्षित करता है।"
                        },
                        "description": {
                            "en": "Dive into thousands of premium articles across multiple languages with our exclusive digital access. Explore our curated selection of top-tier magazines.",
                            "te": "మా ప్రత్యేక డిజిటల్ యాక్సెస్‌తో బహుళ భాషల్లో వేలాది ప్రీమియం కథనాలను చదవండి. అగ్రశ్రేణి మ్యాగజైన్‌ల యొక్క మా ఎంపికను అన్వేషించండి.",
                            "hi": "हमारे विशेष डिजिटल एक्सेस के साथ कई भाषाओं में हजारों प्रीमियम लेखों में गोता लगाएँ। शीर्ष स्तरीय पत्रिकाओं के हमारे क्यूरेटेड चयन का अन्वेषण करें।"
                        },
                        "read_time": {"en": "5 Minutes", "te": "5 నిమిషాలు", "hi": "5 मिनट"},
                        "image_url": "https://images.unsplash.com/photo-1588666309990-d68f08e3d4a6?auto=format&fit=crop&q=80&w=1200"
                    },
                    {
                        "tag": {"en": "Culture", "te": "సంస్కృతి", "hi": "संस्कृति"},
                        "title": {
                            "en": "A Quiet Moment in the Crowd: A Monk Dives into the News",
                            "te": "జనసమూహంలో ఒక నిశ్శబ్ద క్షణం: వార్తల్లో మునిగిపోయిన సన్యాసి",
                            "hi": "भीड़ में एक शांत क्षण: खबरों में डूबा एक भिक्षु"
                        },
                        "description": {
                            "en": "Amidst the hustle and bustle of a busy street, a monk quietly reads a newspaper, seemingly absorbed in the world and finding peace in everyday stories.",
                            "te": "రద్దీగా ఉండే వీధి గందరంగోళంలో, ఒక సన్యాసి నిశ్శబ్దంగా వార్తాపత్రికను చదువుతాడు, ప్రపంచంలో లీనమై ప్రశాంతతను పొందుతాడు.",
                            "hi": "एक व्यस्त सड़क की हलचल के बीच, एक भिक्षु चुपचाप अखबार पढ़ता है, दुनिया में लीन दिखाई देता है और रोजमर्रा की कहानियों में शांति पाता है।"
                        },
                        "read_time": {"en": "6 Minutes", "te": "6 నిమిషాలు", "hi": "6 मिनट"},
                        "image_url": "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=1200"
                    },
                    {
                        "tag": {"en": "Europe", "te": "యూరప్", "hi": "यूरोप"},
                        "title": {
                            "en": "Romania and Bulgaria fully join Europe's borderless travel zone",
                            "te": "యూరప్ సరిహద్దులు లేని ప్రయాణ జోన్‌లో రొమేనియా మరియు బల్గేరియా పూర్తిగా చేరాయి",
                            "hi": "रोमानिया और बुल्गारिया पूरी तरह से यूरोप के सीमाहीन यात्रा क्षेत्र में शामिल हुए"
                        },
                        "description": {
                            "en": "A historic milestone as both nations integrate completely into the Schengen area, opening up new opportunities for trade, travel, and seamless migration.",
                            "te": "శీఘ్ర వర్తకం, ప్రయాణం మరియు అతుకులు లేని వలసల కోసం కొత్త అవకాశాలను తెరుస్తూ, రెండు దేశాలు స్కెంజెన్ ప్రాంతంలో పూర్తిగా విలీనం అయ్యాయి.",
                            "hi": "एक ऐतिहासिक मील का पत्थर क्योंकि दोनों देश पूरी तरह से शेंगेन क्षेत्र में एकीकृत हो गए हैं, जिससे व्यापार, यात्रा और निर्बाध प्रवास के नए अवसर खुल रहे हैं।"
                        },
                        "read_time": {"en": "10 Minutes", "te": "10 నిమిషాలు", "hi": "10 मिनट"},
                        "image_url": "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=1200"
                    },
                    {
                        "tag": {"en": "Technology", "te": "సాంకేతికత", "hi": "तकनीक"},
                        "title": {
                            "en": "Emerging Startups Showcase Innovations at Local Tech Expo",
                            "te": "స్థానిక టెక్ ఎక్స్‌పోలో తాజా ఆవిష్కరణలను ప్రదర్శిస్తున్న అభివృద్ధి చెందుతున్న స్టార్టప్‌లు",
                            "hi": "स्थानीय टेक एक्सपो में नवाचारों का प्रदर्शन करते उभरते स्टार्टअप"
                        },
                        "description": {
                            "en": "Discover how local entrepreneurs are leveraging artificial intelligence and green technology to solve critical real-world challenges in this year's tech summit.",
                            "te": "ఈ సంవత్సరం జరిగిన టెక్ సమ్మిట్‌లో స్థానిక వ్యవస్థాపకులు ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ మరియు గ్రీన్ టెక్నాలజీని ఎలా ఉపయోగిస్తున్నారో తెలుసుకోండి.",
                            "hi": "जानें कि कैसे स्थानीय उद्यमी इस वर्ष के तकनीकी शिखर सम्मेलन में वास्तविक दुनिया की गंभीर चुनौतियों को हल करने के लिए कृत्रिम बुद्धिमत्ता और हरित तकनीक का लाभ उठा रहे हैं।"
                        },
                        "read_time": {"en": "12 Minutes", "te": "12 నిమిషాలు", "hi": "12 मिनट"},
                        "image_url": "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=1200"
                    }
                ]
            }
        }
    )
    if created:
        print("Hero Section created.")
    else:
        print("Hero Section already exists.")

    # 2. Why Choose Us Section
    wcu_section, created = HomepageSection.objects.get_or_create(
        section_type="why_choose_us",
        defaults={
            "title": {"en": "Why Choose Us?", "te": "మమ్మల్ని ఎందుకు ఎంచుకోవాలి?", "hi": "हमें क्यों चुनें?"},
            "subtitle": {"en": "", "te": "", "hi": ""},
            "sort_order": 1,
            "is_active": True,
            "content": {
                "cards": [
                    {
                        "icon": "book-open",
                        "title": {"en": "Premium Magazines", "te": "ప్రీమియం మ్యాగజైన్లు", "hi": "प्रीमियम पत्रिकाएं"},
                        "description": {
                            "en": "Access a curated collection of high-quality magazines spanning numerous genres, thoughtfully written to engage and inform.",
                            "te": "అనేక శైలులలో విస్తరించి ఉన్న అధిక-నాణ్యత మ్యాగజైన్ల సేకరణను పొందండి.",
                            "hi": "कई शैलियों में फैली उच्च गुणवत्ता वाली पत्रिकाओं के क्यूरेटेड संग्रह तक पहुँचें।"
                        }
                    },
                    {
                        "icon": "shield",
                        "title": {"en": "Secure Payments", "te": "సురక్షిత చెల్లింపులు", "hi": "सुरक्षित भुगतान"},
                        "description": {
                            "en": "Your data and transactions are protected. We utilize state-of-the-art encryption and industry-leading secure infrastructure.",
                            "te": "మీ డేటా మరియు లావాదేవీలు రక్షించబడతాయి. మేము అత్యాధునిక ఎన్క్రిప్షన్‌ను ఉపయోగిస్తాము.",
                            "hi": "आपका डेटा और लेनदेन सुरक्षित हैं। हम अत्याधुनिक एन्क्रिप्शन का उपयोग करते हैं।"
                        }
                    },
                    {
                        "icon": "languages",
                        "title": {"en": "Multilingual Support", "te": "బహుభాషా మద్దతు", "hi": "बहुभाषी समर्थन"},
                        "description": {
                            "en": "Enjoy content in your preferred language. We proudly support English, Telugu, and Hindi natively across our platform.",
                            "te": "మీకు నచ్చిన భాషలో కంటెంట్‌ను ఆస్వాదించండి. మేము ఇంగ్లీష్, తెలుగు మరియు హిందీకి మద్దతు ఇస్తాము.",
                            "hi": "अपनी पसंद की भाषा में सामग्री का आनंद लें। हम अंग्रेजी, तेलुगु और हिंदी का समर्थन करते हैं।"
                        }
                    }
                ]
            }
        }
    )
    if created:
        print("Why Choose Us Section created.")
    else:
        print("Why Choose Us Section already exists.")

    # 3. Choose Your Plan Section
    plan_section, created = HomepageSection.objects.get_or_create(
        section_type="choose_your_plan",
        defaults={
            "title": {"en": "Choose Your Plan", "te": "మీ ప్లాన్‌ను ఎంచుకోండి", "hi": "अपनी योजना चुनें"},
            "subtitle": {"en": "Unlock unlimited access to all magazines.", "te": "అన్ని మ్యాగజైన్లకు అపరిమిత ప్రాప్తిని పొందండి.", "hi": "सभी पत्रिकाओं तक असीमित पहुंच अनलॉक करें।"},
            "sort_order": 2,
            "is_active": True,
            "content": {
                "plans": [
                    {
                        "plan_slug": "annual",
                        "is_featured": False,
                        "title": {"en": "Annual", "te": "వార్షిక", "hi": "वार्षिक"},
                        "price": "$49",
                        "billing_period": {"en": "year", "te": "సంవత్సరం", "hi": "वर्ष"},
                        "features": [
                            {"en": "Full access to all magazines", "te": "అన్ని మ్యాగజైన్లకు పూర్తి ప్రాప్తి", "hi": "सभी पत्रिकाओं तक पूर्ण पहुंच"},
                            {"en": "Multilingual reading", "te": "బహుభాషా పఠనం", "hi": "बहुभाषी पढ़ना"},
                            {"en": "Offline downloads", "te": "ఆఫ్‌లైన్ డౌన్‌లోడ్‌లు", "hi": "ऑफ़लाइन डाउनलोड"}
                        ],
                        "button_text": {"en": "Subscribe Annually", "te": "వార్షికంగా సబ్‌స్క్రైబ్ చేయండి", "hi": "वार्षिक सदस्यता लें"},
                        "button_link": "/plans"
                    },
                    {
                        "plan_slug": "lifetime",
                        "is_featured": True,
                        "badge_text": {"en": "Best Value", "te": "ఉత్తమ విలువ", "hi": "सर्वोत्तम मूल्य"},
                        "title": {"en": "Lifetime", "te": "జీవితకాలం", "hi": "लाइफटाइम"},
                        "price": "$199",
                        "billing_period": {"en": "one-time", "te": "ఒక్కసారి మాత్రమే", "hi": "एक बार"},
                        "features": [
                            {"en": "Forever access to all content", "te": "అన్ని కంటెంట్‌కు ఎప్పటికీ ప్రాప్తి", "hi": "सभी सामग्री तक हमेशा के लिए पहुंच"},
                            {"en": "All future updates included", "te": "భవిష్యత్ అప్‌డేట్‌లన్నీ ఉన్నాయి", "hi": "सभी भविष्य के अपडेट शामिल हैं"},
                            {"en": "Priority customer support", "te": "Priority Customer Support", "hi": "प्राथमिकता ग्राहक सहायता"}
                        ],
                        "button_text": {"en": "Get Lifetime Access", "te": "జీవితకాల ప్రాప్తిని పొందండి", "hi": "लाइफटाइम एक्सेस प्राप्त करें"},
                        "button_link": "/plans"
                    }
                ]
            }
        }
    )
    if created:
        print("Choose Your Plan Section created.")
    else:
        print("Choose Your Plan Section already exists.")

    # 4. Latest Magazines Section
    mag_section, created = HomepageSection.objects.get_or_create(
        section_type="latest_magazines",
        defaults={
            "title": {"en": "Latest Magazines", "te": "తాజా మ్యాగజైన్లు", "hi": "नवीनतम पत्रिकाएं"},
            "subtitle": {"en": "", "te": "", "hi": ""},
            "sort_order": 3,
            "is_active": True,
            "content": {
                "limit": 6,
                "view_all_link": "/magazines"
            }
        }
    )
    if created:
        print("Latest Magazines Section created.")
    else:
        print("Latest Magazines Section already exists.")

    # 5. FAQs Section
    faq_section, created = HomepageSection.objects.get_or_create(
        section_type="faqs",
        defaults={
            "title": {"en": "Frequently Asked Questions", "te": "తరచుగా అడిగే ప్రశ్నలు", "hi": "अक्सर पूछे जाने वाले प्रश्न"},
            "subtitle": {"en": "", "te": "", "hi": ""},
            "sort_order": 4,
            "is_active": True,
            "content": {
                "faqs": [
                    {
                        "q": {"en": "What languages do you support?", "te": "మీరు ఏ భాషలకు మద్దతు ఇస్తారు?", "hi": "आप किन भाषाओं का समर्थन करते हैं?"},
                        "a": {"en": "We currently support English, Telugu, and Hindi.", "te": "మేము ప్రస్తుతం ఇంగ్లీష్, తెలుగు మరియు హిందీకి మద్దతు ఇస్తున్నాము.", "hi": "हम वर्तमान में अंग्रेजी, तेलुगु और हिंदी का समर्थन करते हैं।"}
                    },
                    {
                        "q": {"en": "How secure are my payments?", "te": "నా చెల్లింపులు ఎంత సురక్షితం?", "hi": "मेरे भुगतान कितने सुरक्षित हैं?"},
                        "a": {"en": "Extremely secure. We use Stripe for all payment processing, which is an industry leader in security.", "te": "చాలా సురక్షితం. మేము స్ట్రైప్‌ను ఉపయోగిస్తాము.", "hi": "अत्यंत सुरक्षित। हम स्ट्राइप का उपयोग करते हैं।"}
                    },
                    {
                        "q": {"en": "What is the Lifetime subscription?", "te": "జీవితకాల చందా అంటే ఏమిటి?", "hi": "लाइफटाइम सब्सक्रिप्शन क्या है?"},
                        "a": {"en": "The Lifetime subscription gives you unlimited access to all present and future magazines forever with a one-time payment.", "te": "జీవితకాల చందా మీకు అన్ని మ్యాగజైన్లకు అపరిమిత ప్రాప్తిని ఇస్తుంది.", "hi": "लाइफटाइम सब्सक्रिप्शन आपको सभी पत्रिकाओं तक असीमित पहुंच प्रदान करता है।"}
                    },
                    {
                        "q": {"en": "Can I cancel my Annual subscription?", "te": "నేను నా వార్షిక చందాను రద్దు చేయవచ్చా?", "hi": "क्या मैं अपना वार्षिक सब्सक्रिप्शन रद्द कर सकता हूँ?"},
                        "a": {"en": "Yes, you can cancel your Annual subscription at any time from your account settings.", "te": "అవును, మీరు ఎప్పుడైనా మీ వార్షిక చందాను రద్దు చేయవచ్చు.", "hi": "हाँ, आप किसी भी समय अपनी वार्षिक सदस्यता रद्द कर सकते हैं।"}
                    },
                    {
                        "q": {"en": "Are the magazines available offline?", "te": "మ్యాగజైన్లు ఆఫ్‌లైన్‌లో అందుబాటులో ఉన్నాయా?", "hi": "क्या पत्रिकाएं ऑफ़लाइन उपलब्ध हैं?"},
                        "a": {"en": "Yes, our mobile app allows you to download magazines for offline reading.", "te": "అవును, మా మొబైల్ యాప్ ఆఫ్‌లైన్ రీడింగ్‌ను అనుమతిస్తుంది.", "hi": "हाँ, हमारा मोबाइल ऐप ऑफ़लाइन पढ़ने की अनुमति देता है।"}
                    },
                    {
                        "q": {"en": "How often are new magazines added?", "te": "కొత్త మ్యాగజైన్లు ఎంత తరచుగా జోడించబడతాయి?", "hi": "नई पत्रिकाएं कितनी बार जोड़ी जाती हैं?"},
                        "a": {"en": "We add new magazines on a weekly basis, covering a variety of topics.", "te": "మేము వారం వారం కొత్త మ్యాగజైన్లను జోడిస్తాము.", "hi": "हम साप्ताहिक आधार पर नई पत्रिकाएं जोड़ते हैं।"}
                    },
                    {
                        "q": {"en": "Can I share my account with family?", "te": "నేను నా ఖాతాను కుటుంబంతో పంచుకోవచ్చా?", "hi": "क्या मैं अपना खाता परिवार के साथ साझा कर सकता हूँ?"},
                        "a": {"en": "Currently, accounts are for individual use only. Family plans are coming soon!", "te": "ప్రస్తుతం, ఖాతాలు వ్యక్తిగత ఉపయోగం కోసం మాత్రమే.", "hi": "वर्तमान में, खाते केवल व्यक्तिगत उपयोग के लिए हैं।"}
                    }
                ]
            }
        }
    )
    if created:
        print("FAQs Section created.")
    else:
        print("FAQs Section already exists.")

    print("Homepage seeding complete!")

if __name__ == "__main__":
    seed()
