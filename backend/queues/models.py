from django.db import models
from clinics.models import Clinic, Doctor

class Patient(models.Model):
    name = models.CharField(max_length=150)
    mobile_number = models.CharField(max_length=15)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.mobile_number}"


class QueueEntry(models.Model):
    STATUS_CHOICES = [
        ('waiting', 'Waiting'),
        ('completed', 'Completed'),
        ('left', 'Left'),
    ]

    clinic = models.ForeignKey(Clinic, on_delete=models.CASCADE, related_name='queue_entries')
    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='queue_entries')
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='queue_entries')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='waiting')
    joined_at = models.DateTimeField(auto_now_add=True)
    served_at = models.DateTimeField(null=True, blank=True)
    left_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.patient.name} - {self.doctor.doctor_name} - {self.status}"