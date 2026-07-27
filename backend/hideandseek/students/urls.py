from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    StudentViewSet, StudentClassLogViewSet, BasicStudentViewSet, 
    StudentPaymentViewSet, PaymentHistoryViewSet, StaffUserViewSet, staff_login, create_superuser_endpoint
)

router = DefaultRouter()
router.register(r'students', StudentViewSet)
router.register(r'class-logs', StudentClassLogViewSet)
router.register(r'basic-students', BasicStudentViewSet)
router.register(r'payments', StudentPaymentViewSet)
router.register(r'payment-history', PaymentHistoryViewSet)
router.register(r'staff-users', StaffUserViewSet)

urlpatterns = [
    path('create-superuser/', create_superuser_endpoint, name='create-superuser'),
    path('staff-login/', staff_login, name='staff-login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('', include(router.urls)),
]
