from rest_framework import serializers

from .models import Consultation, Patient


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = ["id", "full_name", "date_of_birth", "email"]


class ConsultationSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(
        source="patient.full_name", read_only=True
    )

    class Meta:
        model = Consultation
        fields = [
            "id",
            "patient",
            "patient_name",
            "symptoms",
            "diagnosis",
            "created_at",
            "ai_summary",
        ]
        read_only_fields = ["id", "created_at", "ai_summary"]
