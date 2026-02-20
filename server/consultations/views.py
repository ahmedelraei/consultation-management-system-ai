from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from .ai_service import generate_summary
from .models import Consultation, Patient
from .serializers import ConsultationSerializer, PatientSerializer


class PatientViewSet(viewsets.ModelViewSet):
    """
    API endpoint for managing patients.

    list:   GET  /api/patients/
    create: POST /api/patients/
    """

    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    search_fields = ["full_name", "email"]
    ordering_fields = ["id", "full_name"]


class ConsultationViewSet(viewsets.ModelViewSet):
    """
    API endpoint for managing consultations.

    list:   GET  /api/consultations/
    create: POST /api/consultations/

    Custom actions:
        POST /api/consultations/{id}/generate-summary/
    """

    queryset = Consultation.objects.select_related("patient").all()
    serializer_class = ConsultationSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["patient"]
    ordering_fields = ["created_at"]

    @action(detail=True, methods=["post"], url_path="generate-summary")
    def generate_summary(self, request, pk=None):
        """Generate an AI-powered summary for a consultation."""
        consultation = self.get_object()

        summary = generate_summary(
            symptoms=consultation.symptoms,
            diagnosis=consultation.diagnosis,
        )

        consultation.ai_summary = summary
        consultation.save(update_fields=["ai_summary"])

        serializer = self.get_serializer(consultation)
        return Response(serializer.data, status=status.HTTP_200_OK)
