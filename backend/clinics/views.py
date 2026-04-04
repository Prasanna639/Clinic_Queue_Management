from django.contrib.auth.hashers import check_password, make_password
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .models import Clinic, Doctor
from .serializers import ClinicRegisterSerializer, ClinicSerializer, DoctorSerializer
from queues.models import QueueEntry


@api_view(['POST'])
def register_clinic(request):
    serializer = ClinicRegisterSerializer(data=request.data)
    if serializer.is_valid():
        clinic = serializer.save()
        return Response({
            "message": "Clinic registered successfully.",
            "clinic": ClinicSerializer(clinic).data
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def login_clinic(request):
    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response({"error": "Email and password are required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        clinic = Clinic.objects.get(email=email)
    except Clinic.DoesNotExist:
        return Response({"error": "Clinic with this email does not exist."}, status=status.HTTP_404_NOT_FOUND)

    if not check_password(password, clinic.password):
        return Response({"error": "Invalid password."}, status=status.HTTP_400_BAD_REQUEST)

    return Response({
        "message": "Login successful.",
        "clinic": ClinicSerializer(clinic).data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
def forgot_password(request):
    email = request.data.get("email")

    if not email:
        return Response({"error": "Email is required."}, status=status.HTTP_400_BAD_REQUEST)

    exists = Clinic.objects.filter(email=email).exists()

    if not exists:
        return Response({"error": "Clinic email not found."}, status=status.HTTP_404_NOT_FOUND)

    return Response({
        "message": "Email found. Proceed to reset password."
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
def reset_password(request):
    email = request.data.get("email")
    new_password = request.data.get("new_password")
    confirm_password = request.data.get("confirm_password")

    if not email or not new_password or not confirm_password:
        return Response({"error": "Email, new_password and confirm_password are required."},
                        status=status.HTTP_400_BAD_REQUEST)

    if new_password != confirm_password:
        return Response({"error": "Passwords do not match."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        clinic = Clinic.objects.get(email=email)
    except Clinic.DoesNotExist:
        return Response({"error": "Clinic email not found."}, status=status.HTTP_404_NOT_FOUND)

    clinic.password = make_password(new_password)
    clinic.save()

    return Response({"message": "Password reset successful."}, status=status.HTTP_200_OK)


@api_view(['GET'])
def clinic_status(request, clinic_id):
    try:
        clinic = Clinic.objects.get(id=clinic_id)
    except Clinic.DoesNotExist:
        return Response({"error": "Clinic not found."}, status=status.HTTP_404_NOT_FOUND)

    doctors = Doctor.objects.filter(clinic=clinic, is_available=True).order_by('id')
    doctor_data = DoctorSerializer(doctors, many=True).data

    return Response({
        "clinic_id": clinic.id,
        "clinic_name": clinic.clinic_name,
        "is_open": clinic.is_open,
        "message": "Clinic is open." if clinic.is_open else "Clinic is closed. Please wait until the clinic opens.",
        "doctors": doctor_data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
def toggle_clinic_status(request, clinic_id):
    try:
        clinic = Clinic.objects.get(id=clinic_id)
    except Clinic.DoesNotExist:
        return Response({"error": "Clinic not found."}, status=status.HTTP_404_NOT_FOUND)

    is_open = request.data.get("is_open")

    if is_open is None:
        clinic.is_open = not clinic.is_open
    else:
        clinic.is_open = bool(is_open)

    clinic.save()

    return Response({
        "message": "Clinic status updated successfully.",
        "clinic_id": clinic.id,
        "is_open": clinic.is_open
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
def create_doctor(request):
    clinic_id = request.data.get("clinic_id")
    doctor_name = request.data.get("doctor_name")

    if not clinic_id or not doctor_name:
        return Response({"error": "clinic_id and doctor_name are required."}, status=status.HTTP_400_BAD_REQUEST)

    doctor_name = doctor_name.strip()
    if not doctor_name:
        return Response({"error": "Doctor name cannot be empty."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        clinic = Clinic.objects.get(id=clinic_id)
    except Clinic.DoesNotExist:
        return Response({"error": "Clinic not found."}, status=status.HTTP_404_NOT_FOUND)

    existing = Doctor.objects.filter(clinic=clinic, doctor_name__iexact=doctor_name).first()
    if existing:
        return Response({"error": "Doctor with this name already exists in this clinic."},
                        status=status.HTTP_400_BAD_REQUEST)

    doctor = Doctor.objects.create(
        clinic=clinic,
        doctor_name=doctor_name
    )

    return Response({
        "message": "Doctor created successfully.",
        "doctor": DoctorSerializer(doctor).data
    }, status=status.HTTP_201_CREATED)


@api_view(['DELETE'])
def delete_doctor(request, doctor_id):
    try:
        doctor = Doctor.objects.select_related('clinic').get(id=doctor_id)
    except Doctor.DoesNotExist:
        return Response({"error": "Doctor not found."}, status=status.HTTP_404_NOT_FOUND)

    waiting_exists = QueueEntry.objects.filter(doctor=doctor, status='waiting').exists()
    if waiting_exists:
        return Response({
            "error": "Cannot delete this doctor because there are patients currently waiting in this doctor's queue."
        }, status=status.HTTP_400_BAD_REQUEST)

    doctor_name = doctor.doctor_name
    doctor.delete()

    return Response({
        "message": f"Doctor '{doctor_name}' deleted successfully."
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
def get_doctors_by_clinic(request, clinic_id):
    try:
        clinic = Clinic.objects.get(id=clinic_id)
    except Clinic.DoesNotExist:
        return Response({"error": "Clinic not found."}, status=status.HTTP_404_NOT_FOUND)

    doctors = Doctor.objects.filter(clinic=clinic, is_available=True).order_by('id')
    serializer = DoctorSerializer(doctors, many=True)

    return Response({
        "clinic_id": clinic.id,
        "clinic_name": clinic.clinic_name,
        "doctors": serializer.data
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
def clinic_dashboard(request, clinic_id):
    try:
        clinic = Clinic.objects.get(id=clinic_id)
    except Clinic.DoesNotExist:
        return Response({"error": "Clinic not found."}, status=status.HTTP_404_NOT_FOUND)

    doctors = Doctor.objects.filter(clinic=clinic, is_available=True).order_by('id')
    doctor_serializer = DoctorSerializer(doctors, many=True)

    return Response({
        "clinic": ClinicSerializer(clinic).data,
        "doctors": doctor_serializer.data
    }, status=status.HTTP_200_OK)