from django.db import models
from bookings.models import Booking
from users.models import ProviderProfile, User


class Payment(models.Model):
    """A customer's payment for a booking (held by the platform until release)."""

    class Status(models.TextChoices):
        PENDING = "PENDING", "Payment Pending"
        PENDING_ADMIN = "PENDING_ADMIN", "Payment Pending - Admin Confirmation"
        CONFIRMED = "CONFIRMED", "Payment Confirmed"
        FAILED = "FAILED", "Payment Failed"

    booking = models.OneToOneField(
        Booking, on_delete=models.CASCADE, related_name='payment'
    )
    reference = models.CharField(max_length=100, unique=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    # Manual escrow fields
    is_confirmed = models.BooleanField(default=False)
    confirmed_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name='confirmed_payments'
    )
    confirmed_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Payment #{self.id} for booking {self.booking_id} ({self.status})"


class Payout(models.Model):
    """The 90% provider share released after job confirmation."""

    class Status(models.TextChoices):
        PENDING_RELEASE = "PENDING_RELEASE", "Awaiting Release"
        TRANSFER_INITIATED = "TRANSFER_INITIATED", "Transfer Initiated"
        PAID = "PAID", "Paid"
        FAILED = "FAILED", "Failed"

    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name='payout')
    provider = models.ForeignKey(ProviderProfile, on_delete=models.CASCADE, related_name='payouts')
    amount = models.DecimalField(max_digits=10, decimal_places=2)  # 90% of payment
    platform_fee = models.DecimalField(max_digits=10, decimal_places=2)  # 10%
    status = models.CharField(
        max_length=25, choices=Status.choices, default=Status.PENDING_RELEASE
    )
    transfer_code = models.CharField(max_length=50, blank=True, null=True)
    transfer_reference = models.CharField(max_length=100, blank=True, null=True)
    failure_reason = models.TextField(blank=True, null=True)
    released_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Payout #{self.id} booking {self.booking_id} -> {self.provider} ({self.status})"


class PlatformPaymentDetails(models.Model):
    """Platform bank account that customers pay into for manual escrow."""

    bank_name = models.CharField(max_length=100)
    account_name = models.CharField(max_length=150)
    account_number = models.CharField(max_length=20)
    reference_prefix = models.CharField(
        max_length=20,
        default='BK',
        help_text="Prefix used in the payment reference given to customers."
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_active', '-created_at']

    def __str__(self):
        return f"{self.bank_name} — {self.account_number} ({'active' if self.is_active else 'inactive'})"

    def save(self, *args, **kwargs):
        # Only one active set of details at a time
        if self.is_active:
            PlatformPaymentDetails.objects.filter(is_active=True).exclude(pk=self.pk).update(is_active=False)
        super().save(*args, **kwargs)
