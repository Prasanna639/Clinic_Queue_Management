from django.urls import path
from .views import (
    join_queue,
    doctor_queue,
    next_patient,
    leave_queue,
    queue_status,
)

urlpatterns = [
    path('join/', join_queue),
    path('doctor/<int:doctor_id>/', doctor_queue),
    path('next/', next_patient),
    path('leave/', leave_queue),
    path('status/<int:queue_entry_id>/', queue_status),
]