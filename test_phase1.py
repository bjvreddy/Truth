import os
import django
import sys

# Set up Django environment
sys.path.append(os.path.join(os.getcwd(), 'backend'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'truth_backend.settings')
django.setup()

from magazines.models import Magazine, MagazineArticle, Category, ArticleMedia
from magazines.serializers import MagazineArticleSerializer
from django.utils import timezone
from rest_framework.exceptions import ValidationError

def test_manual_article_creation():
    print("Testing manual article creation...")
    
    # Setup: Create a category and magazine
    category, _ = Category.objects.get_or_create(
        slug="test-category",
        defaults={"name": {"te": "పరీక్ష", "en": "Test"}}
    )
    
    magazine, _ = Magazine.objects.get_or_create(
        slug="test-magazine",
        defaults={
            "title": {"te": "పరీక్ష పత్రిక", "en": "Test Magazine"},
            "edition_number": 1,
            "edition_date": timezone.now().date(),
            "category": category
        }
    )
    
    # 1. Test Valid Manual Article (No page range, has Telugu)
    print("Scenario 1: Valid manual article...")
    valid_data = {
        "magazine": magazine.id,
        "title": {"te": "తెలుగు శీర్షిక", "en": "English Title"},
        "content_text": {"te": "తెలుగు కంటెంట్", "en": "English Content"},
        "youtube_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    }
    
    serializer = MagazineArticleSerializer(data=valid_data)
    if serializer.is_valid():
        article = serializer.save()
        print(f"✅ Success: Article created with ID {article.id}")
        
        # Verify YouTube media creation
        media = ArticleMedia.objects.filter(article=article, media_type="youtube").first()
        if media and media.youtube_video_id == "dQw4w9WgXcQ":
            print("✅ Success: YouTube media created correctly")
        else:
            print("❌ Failure: YouTube media not created or incorrect ID")
    else:
        print(f"❌ Failure: Serializer should be valid. Errors: {serializer.errors}")

    # 2. Test Invalid Manual Article (Missing Telugu Title)
    print("\nScenario 2: Missing Telugu Title...")
    invalid_data_1 = {
        "magazine": magazine.id,
        "title": {"en": "English Only"},
        "content_text": {"te": "Some content"}
    }
    serializer = MagazineArticleSerializer(data=invalid_data_1)
    if not serializer.is_valid():
        print(f"✅ Success: Validation caught missing Telugu title: {serializer.errors}")
    else:
        print("❌ Failure: Serializer should be invalid due to missing Telugu title")

    # 3. Test Invalid Manual Article (Missing Telugu Content)
    print("\nScenario 3: Missing Telugu Content for manual article...")
    invalid_data_2 = {
        "magazine": magazine.id,
        "title": {"te": "శీర్షిక"},
        "content_text": {"en": "English Only"}
    }
    serializer = MagazineArticleSerializer(data=invalid_data_2)
    if not serializer.is_valid():
        print(f"✅ Success: Validation caught missing Telugu content: {serializer.errors}")
    else:
        print("❌ Failure: Serializer should be invalid due to missing Telugu content")

    # 4. Test Valid PDF Article (Has page range, no content_text)
    print("\nScenario 4: Valid PDF article (no content_text required)...")
    valid_pdf_data = {
        "magazine": magazine.id,
        "title": {"te": "PDF శీర్షిక"},
        "page_start": 1,
        "page_end": 2
    }
    serializer = MagazineArticleSerializer(data=valid_pdf_data)
    if serializer.is_valid():
        article = serializer.save()
        print(f"✅ Success: PDF Article created with ID {article.id}")
    else:
        print(f"❌ Failure: Serializer should be valid for PDF articles. Errors: {serializer.errors}")

if __name__ == "__main__":
    test_manual_article_creation()
