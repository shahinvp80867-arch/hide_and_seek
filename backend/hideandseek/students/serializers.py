from rest_framework import serializers
from .models import Student, StudentClassLog, BasicStudent, StaffUser

class StaffUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = StaffUser
        fields = '__all__'

    def validate_username(self, value):
        user_id = self.instance.id if self.instance else None
        if StaffUser.objects.filter(username__iexact=value).exclude(id=user_id).exists():
            raise serializers.ValidationError(f"Username '{value}' is already taken.")
        return value

    def validate_email(self, value):
        user_id = self.instance.id if self.instance else None
        if StaffUser.objects.filter(email__iexact=value).exclude(id=user_id).exists():
            raise serializers.ValidationError(f"Email '{value}' is already registered.")
        return value

class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = '__all__'

class StudentClassLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentClassLog
        fields = '__all__'

class BasicStudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = BasicStudent
        fields = '__all__'

from .models import StudentPayment, PaymentHistory

class PaymentHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentHistory
        fields = '__all__'

    def create(self, validated_data):
        history = super().create(validated_data)
        payment = history.payment
        payment.auto_update_status()
        payment.save()
        return history

class StudentPaymentSerializer(serializers.ModelSerializer):
    history = PaymentHistorySerializer(many=True, read_only=True)
    total_fee = serializers.ReadOnlyField()
    total_paid = serializers.ReadOnlyField()
    outstanding_balance = serializers.ReadOnlyField()
    
    amount_paid = serializers.DecimalField(max_digits=10, decimal_places=2, write_only=True, required=False)
    payment_date = serializers.DateField(write_only=True, required=False)
    payment_method = serializers.CharField(max_length=50, write_only=True, required=False)
    receipt_number = serializers.CharField(max_length=100, write_only=True, required=False, allow_blank=True)
    staff_name = serializers.CharField(max_length=100, write_only=True, required=False)

    class Meta:
        model = StudentPayment
        fields = '__all__'

    def create(self, validated_data):
        amount_paid = validated_data.pop('amount_paid', None)
        payment_date = validated_data.pop('payment_date', None)
        payment_method = validated_data.pop('payment_method', None)
        receipt_number = validated_data.pop('receipt_number', '')
        staff_name = validated_data.pop('staff_name', '')
        
        payment = super().create(validated_data)
        
        if amount_paid and float(amount_paid) > 0 and payment_date and payment_method and staff_name:
            PaymentHistory.objects.create(
                payment=payment,
                date=payment_date,
                amount=amount_paid,
                payment_method=payment_method,
                receipt_number=receipt_number,
                staff_name=staff_name
            )
        payment.auto_update_status()
        payment.save()
        return payment

    def update(self, instance, validated_data):
        amount_paid = validated_data.pop('amount_paid', None)
        payment_date = validated_data.pop('payment_date', None)
        payment_method = validated_data.pop('payment_method', None)
        receipt_number = validated_data.pop('receipt_number', '')
        staff_name = validated_data.pop('staff_name', '')

        payment = super().update(instance, validated_data)

        if amount_paid and float(amount_paid) > 0 and payment_date and payment_method and staff_name:
            PaymentHistory.objects.create(
                payment=payment,
                date=payment_date,
                amount=amount_paid,
                payment_method=payment_method,
                receipt_number=receipt_number,
                staff_name=staff_name
            )
        payment.auto_update_status()
        payment.save()
        return payment
