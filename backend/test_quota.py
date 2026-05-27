import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'truth_backend.settings')
django.setup()

from api.services.access_control import AccessControlService
from magazines.models import Magazine, MagazineArticle, Category
from users.models import DeviceQuota
from subscriptions.models import QuotaSettings
import uuid

def run_tests():
    print("Setting up QuotaSettings (3 articles, 1 magazine)...")
    settings = QuotaSettings.get_settings()
    settings.free_articles = 3
    settings.free_magazines = 1
    settings.save()

    print("Creating test magazine and article...")
    cat, _ = Category.objects.get_or_create(slug="test-cat", defaults={"name": {"en": "Test Cat"}})
    mag, _ = Magazine.objects.get_or_create(slug="test-mag", defaults={
        "category": cat,
        "title": {"en": "Test Mag"},
        "edition_number": 100,
        "edition_date": "2023-01-01",
        "is_premium": True,
        "status": "published"
    })
    art, _ = MagazineArticle.objects.get_or_create(magazine=mag, title={"en": "Test Art"}, defaults={
        "is_premium": True
    })

    device_id = str(uuid.uuid4())
    print(f"Testing with device ID: {device_id}")
    
    svc = AccessControlService(user=None, device_id=device_id)

    # 1. Read first time
    has_access, _, _ = svc.can_read_article_with_quota(art)
    print(f"Read 1 access: {has_access}")
    svc.record_article_read(art)

    # 2. Read second time
    has_access, _, _ = svc.can_read_article_with_quota(art)
    print(f"Read 2 access: {has_access}")
    svc.record_article_read(art)

    # 3. Read third time
    has_access, _, _ = svc.can_read_article_with_quota(art)
    print(f"Read 3 access: {has_access}")
    svc.record_article_read(art)

    # 4. Read fourth time (should fail!)
    has_access, _, _ = svc.can_read_article_with_quota(art)
    print(f"Read 4 access (should be False): {has_access}")

    quota = DeviceQuota.objects.get(device_id=device_id)
    print(f"Final recorded articles for device: {quota.articles_read}")

if __name__ == "__main__":
    run_tests()
