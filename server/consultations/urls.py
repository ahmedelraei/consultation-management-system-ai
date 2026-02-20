from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ConsultationViewSet, PatientViewSet

router = DefaultRouter()
router.register(r"patients", PatientViewSet)
router.register(r"consultations", ConsultationViewSet)

urlpatterns = [
    path("", include(router.urls)),
]
