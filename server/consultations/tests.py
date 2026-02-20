from unittest.mock import patch

from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from .models import Consultation, Patient


class PatientAPITestCase(TestCase):
    """Tests for the Patient API endpoints."""

    def setUp(self):
        self.client = APIClient()
        self.patient_data = {
            "full_name": "Ahmed El-Raei",
            "date_of_birth": "1990-05-15",
            "email": "ahmed@example.com",
        }

    def test_create_patient(self):
        response = self.client.post(
            reverse("patient-list"), self.patient_data, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Patient.objects.count(), 1)
        self.assertEqual(Patient.objects.first().full_name, "Ahmed El-Raei")

    def test_create_patient_missing_fields(self):
        response = self.client.post(
            reverse("patient-list"), {"full_name": "Test"}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_patient_duplicate_email(self):
        self.client.post(reverse("patient-list"), self.patient_data, format="json")
        response = self.client.post(
            reverse("patient-list"), self.patient_data, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_list_patients(self):
        Patient.objects.create(**self.patient_data)
        response = self.client.get(reverse("patient-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)

    def test_list_patients_pagination(self):
        for i in range(15):
            Patient.objects.create(
                full_name=f"Patient {i}",
                date_of_birth="1990-01-01",
                email=f"patient{i}@example.com",
            )
        response = self.client.get(reverse("patient-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 10)  # PAGE_SIZE
        self.assertIsNotNone(response.data["next"])


class ConsultationAPITestCase(TestCase):
    """Tests for the Consultation API endpoints."""

    def setUp(self):
        self.client = APIClient()
        self.patient = Patient.objects.create(
            full_name="Jane Doe",
            date_of_birth="1985-03-20",
            email="jane@example.com",
        )
        self.consultation_data_api = {
            "patient": self.patient.pk,
            "symptoms": "Headache, fever, fatigue",
            "diagnosis": "Possible flu",
        }
        self.consultation_data_db = {
            "patient": self.patient,
            "symptoms": "Headache, fever, fatigue",
            "diagnosis": "Possible flu",
        }

    def test_create_consultation(self):
        response = self.client.post(
            reverse("consultation-list"), self.consultation_data_api, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Consultation.objects.count(), 1)

    def test_create_consultation_missing_symptoms(self):
        response = self.client.post(
            reverse("consultation-list"),
            {"patient": self.patient.pk},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_list_consultations(self):
        Consultation.objects.create(**self.consultation_data_db)
        response = self.client.get(reverse("consultation-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)

    def test_filter_consultations_by_patient(self):
        other_patient = Patient.objects.create(
            full_name="John Smith",
            date_of_birth="1980-01-01",
            email="john@example.com",
        )
        Consultation.objects.create(**self.consultation_data_db)
        Consultation.objects.create(
            patient=other_patient,
            symptoms="Cough",
            diagnosis="Cold",
        )
        response = self.client.get(
            reverse("consultation-list"), {"patient": self.patient.pk}
        )
        self.assertEqual(response.data["count"], 1)

    def test_generate_summary_mock(self):
        consultation = Consultation.objects.create(**self.consultation_data_db)
        url = reverse("consultation-generate-summary", args=[consultation.pk])
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("AI-Generated Clinical Summary", response.data["ai_summary"])

    @patch("consultations.views.generate_summary")
    def test_generate_summary_called(self, mock_gen):
        mock_gen.return_value = "Mock AI Summary"
        consultation = Consultation.objects.create(**self.consultation_data_db)
        url = reverse("consultation-generate-summary", args=[consultation.pk])
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["ai_summary"], "Mock AI Summary")
        mock_gen.assert_called_once_with(
            symptoms="Headache, fever, fatigue",
            diagnosis="Possible flu",
        )

    def test_generate_summary_not_found(self):
        url = reverse("consultation-generate-summary", args=[9999])
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


from django.contrib import admin
from django.test import override_settings
from .ai_service import generate_summary

class ModelAndAdminTestCase(TestCase):
    """Tests for model methods and admin registry."""

    def test_patient_str(self):
        patient = Patient.objects.create(full_name="Test Patient", date_of_birth="2000-01-01", email="test@example.com")
        self.assertEqual(str(patient), "Test Patient")
    
    def test_consultation_str(self):
        patient = Patient.objects.create(full_name="Test Patient", date_of_birth="2000-01-01", email="test@example.com")
        consultation = Consultation.objects.create(patient=patient, symptoms="Headache")
        self.assertEqual(str(consultation), f"Consultation #{consultation.pk} – Test Patient")

    def test_admin_registered(self):
        self.assertTrue(admin.site.is_registered(Patient))
        self.assertTrue(admin.site.is_registered(Consultation))


class AIServiceTestCase(TestCase):
    """Tests for the AI Service directly."""

    @override_settings(OPENAI_API_KEY="test_key")
    @patch("openai.OpenAI")
    def test_openai_summary_success(self, MockOpenAI):
        mock_client = MockOpenAI.return_value
        mock_response = mock_client.chat.completions.create.return_value
        # Mock the deep object structure: response.choices[0].message.content
        from unittest.mock import MagicMock
        choice_mock = MagicMock()
        choice_mock.message.content = "Mocked GPT Summary"
        mock_response.choices = [choice_mock]
        
        result = generate_summary("Fever", "Flu")
        self.assertEqual(result, "Mocked GPT Summary")
        mock_client.chat.completions.create.assert_called_once()
        
    @override_settings(OPENAI_API_KEY="test_key")
    @patch("openai.OpenAI")
    def test_openai_summary_exception_fallback(self, MockOpenAI):
        mock_client = MockOpenAI.return_value
        mock_client.chat.completions.create.side_effect = Exception("API Error")
        
        result = generate_summary("Fever", "Flu")
        # Should gracefully fallback to mock summary
        self.assertIn("Fever", result)
        self.assertIn("Flu", result)
        self.assertIn("Mock", result)
