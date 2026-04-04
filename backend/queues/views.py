from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from clinics.models import Clinic, Doctor
from .models import Patient, QueueEntry
from .serializers import QueueEntrySerializer


@api_view(['POST'])
def join_queue(request):
    clinic_id = request.data.get("clinic_id")
    doctor_id = request.data.get("doctor_id")
    patient_name = request.data.get("patient_name")
    mobile_number = request.data.get("mobile_number")

    if not all([clinic_id, doctor_id, patient_name, mobile_number]):
        return Response({
            "error": "clinic_id, doctor_id, patient_name and mobile_number are required."
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        clinic = Clinic.objects.get(id=clinic_id)
    except Clinic.DoesNotExist:
        return Response({"error": "Clinic not found."}, status=status.HTTP_404_NOT_FOUND)

    if not clinic.is_open:
        return Response({
            "error": "Clinic is closed. Please wait until the clinic opens."
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        doctor = Doctor.objects.get(id=doctor_id, clinic=clinic, is_available=True)
    except Doctor.DoesNotExist:
        return Response({"error": "Doctor not found for this clinic."}, status=status.HTTP_404_NOT_FOUND)

    patient, _ = Patient.objects.get_or_create(
        mobile_number=mobile_number,
        defaults={"name": patient_name}
    )

    if patient.name != patient_name:
        patient.name = patient_name
        patient.save()

    already_waiting = QueueEntry.objects.filter(
        clinic=clinic,
        doctor=doctor,
        patient=patient,
        status='waiting'
    ).exists()

    if already_waiting:
        return Response({
            "error": "This patient is already in the waiting queue for this doctor."
        }, status=status.HTTP_400_BAD_REQUEST)

    queue_entry = QueueEntry.objects.create(
        clinic=clinic,
        doctor=doctor,
        patient=patient,
        status='waiting'
    )

    waiting_entries = QueueEntry.objects.filter(
        doctor=doctor,
        status='waiting'
    ).order_by('joined_at', 'id')

    position = list(waiting_entries.values_list('id', flat=True)).index(queue_entry.id) + 1

    return Response({
        "message": "Joined queue successfully.",
        "queue_entry_id": queue_entry.id,
        "patient_name": patient.name,
        "doctor_name": doctor.doctor_name,
        "clinic_name": clinic.clinic_name,
        "position": position
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
def doctor_queue(request, doctor_id):
    try:
        doctor = Doctor.objects.select_related('clinic').get(id=doctor_id)
    except Doctor.DoesNotExist:
        return Response({"error": "Doctor not found."}, status=status.HTTP_404_NOT_FOUND)

    waiting_entries = QueueEntry.objects.filter(
        doctor=doctor,
        status='waiting'
    ).select_related('patient', 'clinic', 'doctor').order_by('joined_at', 'id')

    results = []
    for index, entry in enumerate(waiting_entries, start=1):
        results.append({
            "queue_entry_id": entry.id,
            "position": index,
            "patient_name": entry.patient.name,
            "mobile_number": entry.patient.mobile_number,
            "joined_at": entry.joined_at,
            "doctor_name": doctor.doctor_name,
            "clinic_name": doctor.clinic.clinic_name,
        })

    return Response({
        "doctor_id": doctor.id,
        "doctor_name": doctor.doctor_name,
        "clinic_id": doctor.clinic.id,
        "clinic_name": doctor.clinic.clinic_name,
        "queue": results
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
def next_patient(request):
    doctor_id = request.data.get("doctor_id")

    if not doctor_id:
        return Response({"error": "doctor_id is required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        doctor = Doctor.objects.select_related('clinic').get(id=doctor_id)
    except Doctor.DoesNotExist:
        return Response({"error": "Doctor not found."}, status=status.HTTP_404_NOT_FOUND)

    current_entry = QueueEntry.objects.filter(
        doctor=doctor,
        status='waiting'
    ).select_related('patient').order_by('joined_at', 'id').first()

    if not current_entry:
        return Response({"message": "No waiting patients in queue."}, status=status.HTTP_200_OK)

    current_entry.status = 'completed'
    current_entry.served_at = timezone.now()
    current_entry.save()

    waiting_entries = QueueEntry.objects.filter(
        doctor=doctor,
        status='waiting'
    ).select_related('patient').order_by('joined_at', 'id')

    updated_queue = []
    for index, entry in enumerate(waiting_entries, start=1):
        updated_queue.append({
            "queue_entry_id": entry.id,
            "position": index,
            "patient_name": entry.patient.name,
            "mobile_number": entry.patient.mobile_number,
        })

    return Response({
        "message": "Moved to next patient successfully.",
        "completed_patient": {
            "queue_entry_id": current_entry.id,
            "patient_name": current_entry.patient.name,
            "mobile_number": current_entry.patient.mobile_number,
        },
        "updated_queue": updated_queue
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
def leave_queue(request):
    queue_entry_id = request.data.get("queue_entry_id")

    if not queue_entry_id:
        return Response({"error": "queue_entry_id is required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        entry = QueueEntry.objects.select_related('patient', 'doctor').get(id=queue_entry_id)
    except QueueEntry.DoesNotExist:
        return Response({"error": "Queue entry not found."}, status=status.HTTP_404_NOT_FOUND)

    if entry.status != 'waiting':
        return Response({"error": f"Cannot leave queue because status is '{entry.status}'."},
                        status=status.HTTP_400_BAD_REQUEST)

    entry.status = 'left'
    entry.left_at = timezone.now()
    entry.save()

    return Response({
        "message": "Patient left the queue successfully.",
        "queue_entry_id": entry.id,
        "patient_name": entry.patient.name,
        "doctor_name": entry.doctor.doctor_name,
        "status": entry.status
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
def queue_status(request, queue_entry_id):
    try:
        entry = QueueEntry.objects.select_related('patient', 'doctor', 'clinic').get(id=queue_entry_id)
    except QueueEntry.DoesNotExist:
        return Response({"error": "Queue entry not found."}, status=status.HTTP_404_NOT_FOUND)

    if entry.status == 'waiting':
        waiting_entries = QueueEntry.objects.filter(
            doctor=entry.doctor,
            status='waiting'
        ).order_by('joined_at', 'id')

        waiting_ids = list(waiting_entries.values_list('id', flat=True))
        position = waiting_ids.index(entry.id) + 1 if entry.id in waiting_ids else None

        return Response({
            "queue_entry_id": entry.id,
            "patient_name": entry.patient.name,
            "mobile_number": entry.patient.mobile_number,
            "doctor_name": entry.doctor.doctor_name,
            "clinic_name": entry.clinic.clinic_name,
            "clinic_is_open": entry.clinic.is_open,
            "status": entry.status,
            "position": position,
            "message": "Patient is still in queue."
        }, status=status.HTTP_200_OK)

    if entry.status == 'completed':
        return Response({
            "queue_entry_id": entry.id,
            "patient_name": entry.patient.name,
            "doctor_name": entry.doctor.doctor_name,
            "clinic_name": entry.clinic.clinic_name,
            "clinic_is_open": entry.clinic.is_open,
            "status": entry.status,
            "message": "Consultation completed."
        }, status=status.HTTP_200_OK)

    return Response({
        "queue_entry_id": entry.id,
        "patient_name": entry.patient.name,
        "doctor_name": entry.doctor.doctor_name,
        "clinic_name": entry.clinic.clinic_name,
        "clinic_is_open": entry.clinic.is_open,
        "status": entry.status,
        "message": "Patient left the queue."
    }, status=status.HTTP_200_OK)