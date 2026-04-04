from django.urls import path
from .views import (
    register_clinic,
    login_clinic,
    forgot_password,
    reset_password,
    clinic_status,
    toggle_clinic_status,
    create_doctor,
    delete_doctor,
    get_doctors_by_clinic,
    clinic_dashboard,
)

urlpatterns = [
    path('register/', register_clinic),
    path('login/', login_clinic),
    path('forgot-password/', forgot_password),
    path('reset-password/', reset_password),

    path('<int:clinic_id>/status/', clinic_status),
    path('<int:clinic_id>/toggle-status/', toggle_clinic_status),
    path('<int:clinic_id>/dashboard/', clinic_dashboard),
    path('<int:clinic_id>/doctors/', get_doctors_by_clinic),

    path('create-doctor/', create_doctor),
    path('delete-doctor/<int:doctor_id>/', delete_doctor),
]