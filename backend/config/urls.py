from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/clinics/', include('clinics.urls')),
    path('api/queues/', include('queues.urls')),
]