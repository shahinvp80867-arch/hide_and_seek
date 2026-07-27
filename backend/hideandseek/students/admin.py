from django.contrib import admin
from .models import StaffUser, Student, StudentClassLog, BasicStudent, StudentPayment, PaymentHistory

admin.site.register(StaffUser)
admin.site.register(Student)
admin.site.register(StudentClassLog)
admin.site.register(BasicStudent)
admin.site.register(StudentPayment)
admin.site.register(PaymentHistory)
