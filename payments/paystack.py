"""Manual escrow payment client — no external payment gateway needed.

Customers pay directly into the platform's bank account.
The admin verifies receipt and confirms the payment in the admin dashboard.
"""


PAYMENT_PENDING = 'PENDING'
PAYMENT_PENDING_ADMIN = 'PENDING_ADMIN'
PAYMENT_CONFIRMED = 'CONFIRMED'
PAYMENT_FAILED = 'FAILED'


def get_payment_status(payment_id):
    """Return the status of a payment by ID."""
    from payments.models import Payment
    try:
        payment = Payment.objects.get(pk=payment_id)
        return payment.status
    except Payment.DoesNotExist:
        return 'INVALID'


def record_customer_payment(booking_id, amount, reference):
    """Customer records that they've paid into the platform account."""
    from payments.models import Payment
    from bookings.models import Booking
    from django.utils import timezone
    
    booking = Booking.objects.get(pk=booking_id)
    payment, created = Payment.objects.get_or_create(
        booking=booking,
        defaults={
            'reference': reference,
            'amount': amount,
            'status': PAYMENT_PENDING,
        }
    )
    
    if not created:
        payment.status = PAYMENT_PENDING
        payment.reference = reference
        payment.save(update_fields=['status', 'reference'])
    
    booking.status = 'PAYMENT_PENDING'
    booking.save(update_fields=['status'])
    
    return {
        'payment_id': payment.id,
        'status': payment.status,
        'reference': payment.reference,
        'amount': str(payment.amount),
    }


def confirm_payment_admin(payment_id, admin_user_id):
    """Admin confirms that the payment has been received in the platform account."""
    from payments.models import Payment
    from django.utils import timezone
    
    try:
        payment = Payment.objects.get(pk=payment_id)
    except Payment.DoesNotExist:
        return {'status': 'INVALID', 'error': 'Payment not found'}
    
    if payment.status not in (PAYMENT_PENDING, PAYMENT_PENDING_ADMIN):
        return {'status': payment.status, 'error': 'Payment not in pending state'}
    
    payment.status = PAYMENT_CONFIRMED
    payment.is_confirmed = True
    payment.confirmed_by_id = admin_user_id
    payment.confirmed_at = timezone.now()
    payment.save(update_fields=['status', 'is_confirmed', 'confirmed_by', 'confirmed_at'])
    
    # Update booking status
    from bookings.models import Booking
    booking = booking_set=Payment.objects.filter(pk=payment_id).first().booking
    booking.status = 'PAYMENT_CONFIRMED'
    booking.save(update_fields=['status'])
    
    return {
        'status': payment.status,
        'reference': payment.reference,
        'confirmed_at': payment.confirmed_at,
        'booking_status': booking.status,
    }
