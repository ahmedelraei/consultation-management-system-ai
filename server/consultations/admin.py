from django.contrib import admin

from .models import Consultation, Patient


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ("id", "full_name", "email", "date_of_birth")
    search_fields = ("full_name", "email")


@admin.register(Consultation)
class ConsultationAdmin(admin.ModelAdmin):
    list_display = ("id", "patient", "created_at", "has_summary")
    list_filter = ("created_at", "patient")
    search_fields = ("symptoms", "diagnosis")

    @admin.display(boolean=True, description="AI Summary")
    def has_summary(self, obj):
        return bool(obj.ai_summary)
