import os
import django
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'truth_backend.settings')
django.setup()

from django.test import Client
from django.contrib.auth.models import User

admin_user, _ = User.objects.get_or_create(username='admin', is_staff=True, is_superuser=True)
client = Client(HTTP_HOST='127.0.0.1')
client.force_login(admin_user)

response = client.get('/api/admin/plans/')
print(response.content.decode('utf-8')[:100])
