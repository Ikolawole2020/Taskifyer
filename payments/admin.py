from django.contrib import admin
from django.utils.html import format_html
from django.db.models import Sum
from django.conf import settings
from django.utils import timezone
from config.admin_site import admin_site
from .models import Payment, Payout, PlatformPaymentDetails
from bookings.models import Booking
from users.models import Notification

PAY_COLORS = {
    "PENDING": "#d97706",
    "PENDING_ADMIN": "#2563eb",
    "CONFIRMED": "#16a34a",
    "FAILED": "#dc2626",
}
PO_COLORS = {"PAID": "#16a34a", "PENDING_RELEASE": "#d97706", "TRANSFER_INITIATED": "#2563eb", "FAILED": "#dc2626"}


@admin.register(Payment, site=admin_site)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("reference", "booking", "amount", "status_badge", "is_confirmed", "confirmed_at", "created_at")
    list_filter = ("status", "confirmed_at", "created_at")
    search_fields = ("reference", "booking__title", "booking__customer__username")
    date_hierarchy = "created_at"
    readonly_fields = ("reference", "created_at")
    actions = ["confirm_payment"]

    @admin.display(description="Status")
    def status_badge(self, obj):
        color = PAY_COLORS.get(obj.status, "#64748b")
        return format_html('<span style="background:{};color:#fff;padding:2px 10px;border-radius:10px;font-size:11px;font-weight:600;">{}</span>', color, obj.status)

    @admin.action(description='Confirm payment for booking')
    def confirm_payment(self, request, queryset):
        """Admin confirms a customer's payment for selected bookings."""
        confirmed_count = 0
        for payment in queryset:
            if payment.status != Payment.Status.PENDING_ADMIN:
                self.message_user(request, f'Payment #{payment.reference} is not pending admin confirmation (status: {payment.status}). Skipped.', level='warning')
                continue
            
            try:
                # Direct logic instead of HTTP call to avoid deadlock
                payment.status = Payment.Status.CONFIRMED
                payment.is_confirmed = True
                payment.confirmed_by = request.user
                payment.confirmed_at = timezone.now()
                payment.save(update_fields=['status', 'is_confirmed', 'confirmed_by', 'confirmed_at'])

                # Advance booking status if needed
                booking = payment.booking
                if booking.status == Booking.Status.PENDING:
                    booking.status = Booking.Status.ACCEPTED
                    booking.save(update_fields=['status'])

                # Notify provider
                Notification.objects.create(
                    user=booking.provider.user,
                    title='Payment Confirmed 💸',
                    message=f'Your booking for "{booking.title}" is funded. You can now start the job.',
                    data={'bookingId': booking.id, 'paymentId': payment.id},
                )

                # Notify customer
                Notification.objects.create(
                    user=booking.customer,
                    title='Payment Confirmed',
                    message=f'Your payment for booking #{booking.id} was confirmed. The provider has been notified.',
                )

                confirmed_count += 1
            except Exception as e:
                self.message_user(request, f'Error confirming payment for booking #{payment.booking_id}: {str(e)}', level='errors')

        if confirmed_count:
            self.message_user(request, f'Successfully confirmed {confirmed_count} payment(s).')


@admin.register(Payout, site=admin_site)
class PayoutAdmin(admin.ModelAdmin):
    list_display = ("booking", "provider", "amount", "platform_fee", "status_badge", "released_at")
    list_filter = ("status", "created_at")
    search_fields = ("provider__user__username", "transfer_reference")
    date_hierarchy = "created_at"
    readonly_fields = ("transfer_code", "transfer_reference", "failure_reason", "released_at", "created_at")

    @admin.display(description="Status")
    def status_badge(self, obj):
        color = PO_COLORS.get(obj.status, "#64748b")
        return format_html('<span style="background:{};color:#fff;padding:2px 10px;border-radius:10px;font-size:11px;font-weight:600;">{}</span>', color, obj.status.replace("_", " ").title())

    def changelist_view(self, request, extra_context=None):
        resp = super().changelist_view(request, extra_context)
        try:
            qs = resp.context_data["cl"].queryset
            resp.context_data["payouts_total"] = qs.aggregate(t=Sum("amount"))["t"] or 0
        except (AttributeError, KeyError):
            pass
        return resp


@admin.register(PlatformPaymentDetails, site=admin_site)
class PlatformPaymentDetailsAdmin(admin.ModelAdmin):
    list_display = ("bank_name", "account_name", "account_number", "reference_prefix", "is_active", "updated_at")
    list_filter = ("is_active",)
    search_fields = ("bank_name", "account_name", "account_number")
    readonly_fields = ("created_at", "updated_at")

    def save_model(self, request, obj, form, change):
        # Only one active set of details at a time (enforced in model too)
        if obj.is_active:
            PlatformPaymentDetails.objects.filter(is_active=True).exclude(pk=obj.pk).update(is_active=False)
        super().save_model(request, obj, form, change)
