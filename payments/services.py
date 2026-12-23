"""
Escrow release logic for manual escrow system.
Creates a payout record (90% to provider, 10% platform fee) that admin
will manually process by transferring to provider's bank account.
"""
import uuid
from decimal import Decimal
from django.utils import timezone

from .models import Payment, Payout
from users.models import Notification

PROVIDER_SHARE = Decimal('0.90')
PLATFORM_SHARE = Decimal('0.10')


def get_or_create_payment(booking) -> Payment:
    payment, created = Payment.objects.get_or_create(
        booking=booking,
        defaults={
            'reference': f'BKF-{booking.id}-{uuid.uuid4().hex[:10].upper()}',
            'amount': booking.price,
        },
    )
    return payment


def mark_payment_paid(payment: Payment, raw: dict | None = None):
    """Called when admin confirms manual payment received."""
    if payment.status == Payment.Status.CONFIRMED:
        return payment
    payment.status = Payment.Status.CONFIRMED
    payment.is_confirmed = True
    payment.confirmed_at = timezone.now()
    payment.save(update_fields=['status', 'is_confirmed', 'confirmed_at'])
    return payment


def release_for_booking(booking) -> Payout:
    """
    Creates the 90% payout record for a completed booking.
    Admin will manually transfer to provider's bank account and mark as PAID.
    Idempotent: safe to call multiple times.
    """
    payout, created = Payout.objects.get_or_create(
        booking=booking,
        defaults={
            'provider': booking.provider,
            'amount': (booking.price * PROVIDER_SHARE).quantize(Decimal('0.01')),
            'platform_fee': (booking.price * PLATFORM_SHARE).quantize(Decimal('0.01')),
            'status': Payout.Status.PENDING_RELEASE,
        },
    )
    if not created and payout.status in [Payout.Status.TRANSFER_INITIATED, Payout.Status.PAID]:
        return payout  # already processed or in-flight

    # For manual escrow, payout stays as PENDING_RELEASE until admin marks as PAID
    payout.status = Payout.Status.PENDING_RELEASE
    payout.released_at = timezone.now()
    payout.save()
    
    Notification.objects.create(
        user=booking.provider.user,
        title='Payout Ready for Processing',
        message=f'Your earnings for booking #{booking.id} (₦{payout.amount}) are ready. Admin will transfer to your bank account.'
    )
    
    return payout
