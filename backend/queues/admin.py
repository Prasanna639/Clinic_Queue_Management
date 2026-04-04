from django.contrib import admin
from .models import Patient, QueueEntry

admin.site.register(Patient)
admin.site.register(QueueEntry)