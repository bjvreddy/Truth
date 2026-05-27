from django.core.management.base import BaseCommand
from subscriptions.models import SubscriptionPlan, PlanFeature


class Command(BaseCommand):
    help = "Seed the database with subscription plans"

    def handle(self, *args, **options):
        self.stdout.write("Seeding subscription plans...")

        # Free Plan
        free_plan, created = SubscriptionPlan.objects.get_or_create(
            slug="free",
            defaults={
                "name": {"en": "Free", "te": "ఫ్రీ", "hi": "मुक्त"},
                "description": {"en": "Free access to public articles", "te": "ఉచిత వ్యాసాలకు ఉచిత ప్రాప్తి", "hi": "मुफ्त लेखों तक पहुंच"},
                "price_monthly": 0,
                "price_yearly": 0,
                "price_lifetime": 0,
                "duration_days": 365,
                "tier_level": 0,
                "max_articles_per_month": 2,  # Admin configurable
                "is_active": True,
                "is_default": True,
                "sort_order": 0,
            }
        )
        if created:
            self.stdout.write(f"  Created: {free_plan.name['en']}")

        # Basic Plan
        basic_plan, created = SubscriptionPlan.objects.get_or_create(
            slug="basic",
            defaults={
                "name": {"en": "Basic", "te": "బేసిక్", "hi": "बेसिक"},
                "description": {"en": "Basic plan with limited articles", "te": "పరిమిత వ్యాసాలతో ప్రాథమిక ప్రణాళిక", "hi": "सीमित लेखों वाली बुनियादी योजना"},
                "price_monthly": 0,  # Admin defined pricing
                "price_yearly": 0,
                "price_lifetime": 0,
                "duration_days": 30,
                "tier_level": 1,
                "max_articles_per_month": 2,  # Configurable by admin
                "is_active": True,
                "is_default": False,
                "sort_order": 1,
            }
        )
        if created:
            self.stdout.write(f"  Created: {basic_plan.name['en']}")

        # Premium Plan
        premium_plan, created = SubscriptionPlan.objects.get_or_create(
            slug="premium",
            defaults={
                "name": {"en": "Premium", "te": "ప్రీమియం", "hi": "प्रीमियम"},
                "description": {
                    "en": "Premium annual subscription - $10/year (2 months free!)",
                    "te": "ప్రీమియం వార్షిక సభ్యత్వం - సంవత్సరానికి $10 (2 నెలలు ఉచితం!)",
                    "hi": "प्रीमियम वार्षिक सदस्यता - $10/वर्ष (2 महीने मुफ्त!)"
                },
                "price_monthly": 1,
                "price_yearly": 10,  # 2 months free
                "price_lifetime": 0,
                "duration_days": 365,
                "tier_level": 2,
                "max_articles_per_month": None,  # Unlimited
                "is_active": True,
                "is_default": False,
                "sort_order": 2,
            }
        )
        if created:
            self.stdout.write(f"  Created: {premium_plan.name['en']}")
            # Add features
            PlanFeature.objects.get_or_create(
                plan=premium_plan,
                feature_key="access_premium_magazines",
                defaults={
                    "feature_value": True,
                    "display_name": {"en": "Premium Magazine Access"},
                }
            )
            PlanFeature.objects.get_or_create(
                plan=premium_plan,
                feature_key="ad_free",
                defaults={
                    "feature_value": True,
                    "display_name": {"en": "Ad-Free Experience"},
                }
            )

        # Lifetime Plan
        lifetime_plan, created = SubscriptionPlan.objects.get_or_create(
            slug="lifetime",
            defaults={
                "name": {"en": "Lifetime", "te": "జీవితకాల", "hi": "आजीवन"},
                "description": {
                    "en": "One-time payment for 15 years of access - $150",
                    "te": "15 సంవత్సరాల ప్రాప్తి కోసం ఒకసారి చెల్లింపు - $150",
                    "hi": "15 साल की पहुंच के लिए एकमुश्त भुगतान - $150"
                },
                "price_monthly": 0,
                "price_yearly": 0,
                "price_lifetime": 150,
                "duration_days": 5475,  # 15 years
                "tier_level": 3,
                "max_articles_per_month": None,  # Unlimited
                "is_active": True,
                "is_default": False,
                "sort_order": 3,
            }
        )
        if created:
            self.stdout.write(f"  Created: {lifetime_plan.name['en']}")
            # Add features
            PlanFeature.objects.get_or_create(
                plan=lifetime_plan,
                feature_key="access_premium_magazines",
                defaults={
                    "feature_value": True,
                    "display_name": {"en": "Premium Magazine Access"},
                }
            )
            PlanFeature.objects.get_or_create(
                plan=lifetime_plan,
                feature_key="ad_free",
                defaults={
                    "feature_value": True,
                    "display_name": {"en": "Ad-Free Experience"},
                }
            )
            PlanFeature.objects.get_or_create(
                plan=lifetime_plan,
                feature_key="early_access",
                defaults={
                    "feature_value": True,
                    "display_name": {"en": "Early Access to New Issues"},
                }
            )

        self.stdout.write(self.style.SUCCESS("\nSubscription plans seeded successfully!"))
        self.stdout.write(f"\nPlans created:")
        for plan in SubscriptionPlan.objects.all():
            self.stdout.write(f"  - {plan.name['en']} (Tier {plan.tier_level})")
