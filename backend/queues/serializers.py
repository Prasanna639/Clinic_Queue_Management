from rest_framework import serializers
from .models import Patient, QueueEntry

class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = ['id', 'name', 'mobile_number', 'created_at']


class QueueEntrySerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    mobile_number = serializers.CharField(source='patient.mobile_number', read_only=True)
    doctor_name = serializers.CharField(source='doctor.doctor_name', read_only=True)
    clinic_name = serializers.CharField(source='clinic.clinic_name', read_only=True)

    class Meta:
        model = QueueEntry
        fields = [
            'id',
            'clinic',
            'doctor',
            'patient',
            'patient_name',
            'mobile_number',
            'doctor_name',
            'clinic_name',
            'status',
            'joined_at',
            'served_at',
            'left_at',
        ]