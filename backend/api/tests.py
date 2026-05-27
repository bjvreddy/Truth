import pytest
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from magazines.models import Magazine, MagazineArticle, Category
from subscriptions.models import SubscriptionPlan, UserSubscription


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def user(db):
    return User.objects.create_user(username='testuser', password='testpass123')


@pytest.fixture
def admin_user(db):
    return User.objects.create_superuser(username='admin', password='adminpass123', email='admin@test.com')


@pytest.fixture
def category(db):
    return Category.objects.create(
        name={'en': 'News', 'te': 'వార్తలు', 'hi': 'समाचार'},
        slug='news'
    )


@pytest.fixture
def magazine(db, category):
    return Magazine.objects.create(
        title={'en': 'Test Magazine', 'te': 'టెస్ట్ మ్యాగజైన్', 'hi': 'टेस्ट पत्रिका'},
        slug='test-magazine',
        edition_number=1,
        edition_date='2026-01-01',
        category=category,
        status='published'
    )


@pytest.fixture
def article(db, magazine):
    return MagazineArticle.objects.create(
        magazine=magazine,
        title={'en': 'Test Article', 'te': 'టెస్ట్ వ్యాసం', 'hi': 'टेस्ट लेख'},
        page_start=1,
        page_end=5,
        sort_order=1
    )


@pytest.fixture
def free_plan(db):
    return SubscriptionPlan.objects.create(
        slug='free',
        name={'en': 'Free', 'te': 'ఫ్రీ', 'hi': 'फ्री'},
        tier_level=0,
        is_active=True,
        is_default=True
    )


@pytest.fixture
def basic_plan(db):
    return SubscriptionPlan.objects.create(
        slug='basic',
        name={'en': 'Basic', 'te': 'బేసిక్', 'hi': 'बेसिक'},
        tier_level=1,
        max_articles_per_month=10,
        is_active=True
    )


@pytest.fixture
def premium_plan(db):
    return SubscriptionPlan.objects.create(
        slug='premium',
        name={'en': 'Premium', 'te': 'ప్రీమియమ్', 'hi': 'प्रीमियम'},
        tier_level=2,
        max_articles_per_month=None,  # Unlimited
        is_active=True
    )


@pytest.mark.django_db
class TestHealthCheck:
    def test_health_endpoint(self, api_client):
        response = api_client.get('/api/health/')
        assert response.status_code == 200
        assert response.data['status'] == 'healthy'

    def test_health_has_timestamp(self, api_client):
        response = api_client.get('/api/health/')
        assert response.status_code == 200
        assert 'timestamp' in response.data


@pytest.mark.django_db
class TestMagazineAPI:
    def test_list_magazines(self, api_client, magazine):
        response = api_client.get('/api/magazines/')
        assert response.status_code == 200
        assert 'results' in response.data

    def test_get_magazine_detail(self, api_client, magazine):
        response = api_client.get(f'/api/magazine/{magazine.slug}/')
        assert response.status_code == 200
        assert response.data['slug'] == 'test-magazine'

    def test_get_magazine_not_found(self, api_client):
        response = api_client.get('/api/magazine/nonexistent/')
        assert response.status_code == 404

    def test_filter_magazines_by_category(self, api_client, magazine, category):
        response = api_client.get(f'/api/magazines/?category={category.slug}')
        assert response.status_code == 200
        assert len(response.data['results']) >= 1


@pytest.mark.django_db
class TestArticleAPI:
    def test_list_articles(self, api_client, article):
        response = api_client.get('/api/articles/')
        assert response.status_code == 200

    def test_get_article(self, api_client, article):
        response = api_client.get(f'/api/article/{article.id}/')
        assert response.status_code == 200

    def test_article_has_access_field(self, api_client, article):
        response = api_client.get(f'/api/article/{article.id}/')
        assert response.status_code == 200
        assert 'has_access' in response.data


@pytest.mark.django_db
class TestCategoryAPI:
    def test_list_categories(self, api_client, category):
        response = api_client.get('/api/categories/')
        assert response.status_code == 200
        assert len(response.data) >= 1

    def test_get_category(self, api_client, category):
        response = api_client.get(f'/api/categories/{category.id}/')
        assert response.status_code == 200


@pytest.mark.django_db
class TestSubscriptionPlanAPI:
    def test_list_plans(self, api_client, basic_plan, premium_plan):
        response = api_client.get('/api/plans/')
        assert response.status_code == 200
        assert len(response.data) >= 1

    def test_plan_details(self, api_client, basic_plan):
        response = api_client.get(f'/api/plans/{basic_plan.id}/')
        assert response.status_code == 200
        assert response.data['tier_level'] == 1


@pytest.mark.django_db
class TestAccessControl:
    def test_public_magazine_accessible(self, api_client, magazine):
        magazine.is_premium = False
        magazine.save()
        response = api_client.get(f'/api/magazine/{magazine.slug}/')
        assert response.status_code == 200
        assert response.data['has_access'] is True

    def test_premium_magazine_requires_subscription(self, api_client, magazine, basic_plan):
        magazine.is_premium = True
        magazine.save()
        response = api_client.get(f'/api/magazine/{magazine.slug}/')
        assert response.status_code == 200
        assert response.data['has_access'] is False

    def test_authenticated_user_with_subscription(self, api_client, user, magazine, basic_plan):
        magazine.is_premium = True
        magazine.save()

        UserSubscription.objects.create(
            user=user,
            plan=basic_plan,
            status='active'
        )

        api_client.force_authenticate(user=user)
        response = api_client.get(f'/api/magazine/{magazine.slug}/')
        assert response.status_code == 200


@pytest.mark.django_db
class TestUserSubscriptionAPI:
    def test_list_subscriptions_requires_auth(self, api_client):
        response = api_client.get('/api/my-subscriptions/')
        assert response.status_code in (401, 403)

    def test_list_subscriptions_for_authenticated_user(self, api_client, user, free_plan):
        UserSubscription.objects.create(
            user=user,
            plan=free_plan,
            status='active'
        )

        api_client.force_authenticate(user=user)
        response = api_client.get('/api/my-subscriptions/')
        assert response.status_code == 200


@pytest.mark.django_db
class TestYouTubeValidation:
    def test_validate_youtube_requires_url(self, api_client):
        response = api_client.post('/api/validate-youtube/', {})
        assert response.status_code == 400

    def test_validate_youtube_invalid_url(self, api_client):
        response = api_client.post('/api/validate-youtube/', {'url': 'invalid'})
        assert response.status_code == 200
        assert response.data['is_valid'] is False

@pytest.mark.django_db
class TestVideoAPI:
    @pytest.fixture
    def video(self):
        from magazines.models import YouTubeVideo
        return YouTubeVideo.objects.create(
            title="Test Video",
            youtube_id="dQw4w9WgXcQ",
            description="Rickroll",
            is_active=True
        )

    def test_list_videos(self, api_client, video):
        response = api_client.get('/api/videos/')
        assert response.status_code == 200
        assert len(response.data) >= 1

    def test_create_video(self, api_client):
        response = api_client.post('/api/videos/', {
            'title': 'New Video',
            'youtube_id': 'xyz123',
            'description': 'Description'
        })
        assert response.status_code == 201


@pytest.mark.django_db
class TestCheckoutSession:
    def test_checkout_requires_authentication(self, api_client, basic_plan):
        response = api_client.post('/api/payments/create-checkout-session/', {
            'plan_id': str(basic_plan.id),
            'billing_cycle': 'monthly'
        })
        assert response.status_code == 403

    def test_checkout_creates_subscription(self, api_client, user, basic_plan):
        api_client.force_authenticate(user=user)
        response = api_client.post('/api/payments/create-checkout-session/', {
            'plan_id': str(basic_plan.id),
            'billing_cycle': 'monthly'
        })
        assert response.status_code == 200
        assert 'url' in response.data
        assert 'id' in response.data
        
        # Verify subscription was created in DB
        sub = UserSubscription.objects.filter(user=user, plan=basic_plan, status='active').first()
        assert sub is not None
        assert sub.plan.tier_level == 1


@pytest.mark.django_db
class TestHomepageSectionAPI:
    @pytest.fixture
    def active_section(self):
        from api.models import HomepageSection
        return HomepageSection.objects.create(
            title={'en': 'Hero'},
            section_type="hero",
            sort_order=1,
            is_active=True,
            content={}
        )

    @pytest.fixture
    def inactive_section(self):
        from api.models import HomepageSection
        return HomepageSection.objects.create(
            title={'en': 'FAQs'},
            section_type="faqs",
            sort_order=2,
            is_active=False,
            content={}
        )

    def test_public_lists_only_active_sections(self, api_client, active_section, inactive_section):
        response = api_client.get('/api/homepage-sections/')
        assert response.status_code == 200
        # Public gets only active
        ids = [item['id'] for item in response.data['results']]
        assert str(active_section.id) in ids
        assert str(inactive_section.id) not in ids

    def test_admin_lists_all_sections(self, api_client, admin_user, active_section, inactive_section):
        api_client.force_authenticate(user=admin_user)
        response = api_client.get('/api/homepage-sections/?admin=true')
        assert response.status_code == 200
        # Admin gets all
        ids = [item['id'] for item in response.data['results']]
        assert str(active_section.id) in ids
        assert str(inactive_section.id) in ids

    def test_create_section_requires_admin(self, api_client, user):
        # Anonymous
        response = api_client.post('/api/homepage-sections/', {'title': {'en': 'New'}, 'section_type': 'custom'}, format='json')
        assert response.status_code == 403

        # Standard user
        api_client.force_authenticate(user=user)
        response = api_client.post('/api/homepage-sections/', {'title': {'en': 'New'}, 'section_type': 'custom'}, format='json')
        assert response.status_code == 403

    def test_create_section_allowed_for_admin(self, api_client, admin_user):
        api_client.force_authenticate(user=admin_user)
        response = api_client.post('/api/homepage-sections/', {
            'title': {'en': 'New Custom Section'},
            'section_type': 'custom',
            'sort_order': 5,
            'is_active': True,
            'content': {}
        }, format='json')
        assert response.status_code == 201
        assert response.data['title']['en'] == 'New Custom Section'

    def test_reorder_sections_requires_admin(self, api_client, user, active_section, inactive_section):
        payload = {
            'orders': [
                {'id': str(inactive_section.id), 'sort_order': 0},
                {'id': str(active_section.id), 'sort_order': 1}
            ]
        }
        
        # Public
        response = api_client.post('/api/homepage-sections/reorder/', payload, format='json')
        assert response.status_code == 403

        # Regular user
        api_client.force_authenticate(user=user)
        response = api_client.post('/api/homepage-sections/reorder/', payload, format='json')
        assert response.status_code == 403

    def test_reorder_sections_allowed_for_admin(self, api_client, admin_user, active_section, inactive_section):
        payload = {
            'orders': [
                {'id': str(inactive_section.id), 'sort_order': 0},
                {'id': str(active_section.id), 'sort_order': 1}
            ]
        }
        api_client.force_authenticate(user=admin_user)
        response = api_client.post('/api/homepage-sections/reorder/', payload, format='json')
        assert response.status_code == 200
        
        active_section.refresh_from_db()
        inactive_section.refresh_from_db()
        
        assert inactive_section.sort_order == 0
        assert active_section.sort_order == 1


class TestImageUploadView:
    def test_upload_image_denied_for_anonymous(self, api_client):
        from django.core.files.uploadedfile import SimpleUploadedFile
        small_gif = (
            b'\x47\x49\x46\x38\x39\x61\x01\x00\x01\x00\x80\x00\x00\x05\x04\x04'
            b'\x00\x00\x00\x2c\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02\x44'
            b'\x01\x00\x3b'
        )
        file = SimpleUploadedFile("test.gif", small_gif, content_type="image/gif")
        response = api_client.post('/api/admin/upload-image/', {'image': file}, format='multipart')
        assert response.status_code == 403

    def test_upload_image_denied_for_regular_user(self, api_client, user):
        from django.core.files.uploadedfile import SimpleUploadedFile
        small_gif = (
            b'\x47\x49\x46\x38\x39\x61\x01\x00\x01\x00\x80\x00\x00\x05\x04\x04'
            b'\x00\x00\x00\x2c\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02\x44'
            b'\x01\x00\x3b'
        )
        file = SimpleUploadedFile("test.gif", small_gif, content_type="image/gif")
        api_client.force_authenticate(user=user)
        response = api_client.post('/api/admin/upload-image/', {'image': file}, format='multipart')
        assert response.status_code == 403

    def test_upload_image_allowed_for_admin(self, api_client, admin_user):
        from django.core.files.uploadedfile import SimpleUploadedFile
        small_gif = (
            b'\x47\x49\x46\x38\x39\x61\x01\x00\x01\x00\x80\x00\x00\x05\x04\x04'
            b'\x00\x00\x00\x2c\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02\x44'
            b'\x01\x00\x3b'
        )
        file = SimpleUploadedFile("test.png", small_gif, content_type="image/png")
        api_client.force_authenticate(user=admin_user)
        response = api_client.post('/api/admin/upload-image/', {'image': file}, format='multipart')
        assert response.status_code == 200
        assert 'image_url' in response.data

    def test_upload_non_image_fails_for_admin(self, api_client, admin_user):
        from django.core.files.uploadedfile import SimpleUploadedFile
        file = SimpleUploadedFile("test.txt", b"not an image", content_type="text/plain")
        api_client.force_authenticate(user=admin_user)
        response = api_client.post('/api/admin/upload-image/', {'image': file}, format='multipart')
        assert response.status_code == 400




