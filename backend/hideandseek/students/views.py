from rest_framework import viewsets, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Q
from .models import Student, StudentClassLog, BasicStudent, StaffUser, StudentPayment, PaymentHistory
from .serializers import StudentSerializer, StudentClassLogSerializer, BasicStudentSerializer, StaffUserSerializer, StudentPaymentSerializer, PaymentHistorySerializer

from rest_framework_simplejwt.tokens import RefreshToken

class StaffUserViewSet(viewsets.ModelViewSet):
    queryset = StaffUser.objects.all().order_by('-id')
    serializer_class = StaffUserSerializer

@api_view(['POST'])
def staff_login(request):
    username_email = request.data.get('username') or request.data.get('email')
    password = request.data.get('password')
    
    if not username_email or not password:
        return Response({'error': 'Username/Email and Password are required.'}, status=status.HTTP_400_BAD_REQUEST)
    
    user = StaffUser.objects.filter(
        Q(username=username_email) | Q(email=username_email)
    ).first()
    
    if not user or user.password != password:
        return Response({'error': 'Invalid credentials.'}, status=status.HTTP_401_UNAUTHORIZED)
        
    if user.status != 'Approved':
        return Response({'error': f'Your account status is currently "{user.status}". Please contact the Manager for approval.'}, status=status.HTTP_403_FORBIDDEN)
        
    # Generate JWT Access & Refresh Tokens
    refresh = RefreshToken.for_user(user)
    refresh['username'] = user.username
    refresh['role'] = user.role

    serializer = StaffUserSerializer(user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': serializer.data
    }, status=status.HTTP_200_OK)

class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all().order_by('-id')
    serializer_class = StudentSerializer

class StudentClassLogViewSet(viewsets.ModelViewSet):
    queryset = StudentClassLog.objects.all().order_by('-date', '-id')
    serializer_class = StudentClassLogSerializer

class BasicStudentViewSet(viewsets.ModelViewSet):
    queryset = BasicStudent.objects.all().order_by('-id')
    serializer_class = BasicStudentSerializer

class StudentPaymentViewSet(viewsets.ModelViewSet):
    queryset = StudentPayment.objects.all().order_by('-id')
    serializer_class = StudentPaymentSerializer

class PaymentHistoryViewSet(viewsets.ModelViewSet):
    queryset = PaymentHistory.objects.all().order_by('-date', '-id')
    serializer_class = PaymentHistorySerializer

@api_view(['GET'])
def create_manager_account(request):
    from datetime import date
    try:
        user, created = StaffUser.objects.get_or_create(
            username='manager',
            defaults={
                'full_name': 'Manager',
                'password': 'managerpassword',
                'role': 'Manager',
                'place': 'All Centers',
                'status': 'Approved',
                'email': 'manager@hideandseek.com',
                'phone_number_1': '0000000000',
                'phone_number_2': '',
                'date_of_birth': date(1990, 1, 1),
                'joining_date': date.today(),
                'address': 'Head Office',
            }
        )
        if not created:
            user.password = 'managerpassword'
            user.role = 'Manager'
            user.status = 'Approved'
            user.place = 'All Centers'
            user.save()
        return Response({
            "message": "Manager account ready!",
            "username": "manager",
            "password": "managerpassword",
            "role": "Manager",
            "status": "Approved"
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
