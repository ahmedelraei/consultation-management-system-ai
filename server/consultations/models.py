from django.db import models


class Patient(models.Model):
    """Represents a patient in the system."""

    full_name = models.CharField(max_length=255)
    date_of_birth = models.DateField()
    email = models.EmailField(unique=True)

    class Meta:
        ordering = ["-id"]

    def __str__(self):
        return self.full_name


class Consultation(models.Model):
    """Represents a consultation linked to a patient."""

    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="consultations",
    )
    symptoms = models.TextField()
    diagnosis = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    ai_summary = models.TextField(blank=True, null=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Consultation #{self.pk} – {self.patient.full_name}"
