import hashlib
import hmac
import json
import logging

from django.conf import settings
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response

from bookings.models import Booking
from users.models import Notification
from . import paystack
# manual escrow client
from payments.paystack import record_customer_payment, confirm_payment_admin
from rest_framework.exceptions import PermissionDenied
from .serializers import PaymentSerializer, PaymentDetailSerializer
from .models import Payment, Payout, PlatformPaymentDetails
from .services import get_or_create_payment, mark_payment_paid, release_for_booking

logger = logging.getLogger(__name__)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def banks(request):
    """Proxy Paystack's bank list for the provider onboarding UI."""
    try:
        return Response({'banks': paystack.list_banks()})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def resolve_account(request):
    account_number = request.data.get('account_number', '').strip()
    bank_code = request.data.get('bank_code', '').strip()
    if not account_number or not bank_code:
        return Response(
            {'error': 'account_number and bank_code are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    try:
        return Response(paystack.resolve_account(account_number, bank_code))
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def setup_payout(request):
    """
    Provider payout onboarding: validates the bank account via /bank/resolve,
    creates a transfer recipient, and stores everything on the profile.
    Body: { bank_name, bank_code, account_number }
    """
    user = request.user
    if user.role != 'PROVIDER':
        return Response({'error': 'Only providers can set up payouts.'}, status=status.HTTP_403_FORBIDDEN)
    provider = getattr(user, 'provider_profile', None)
    if not provider:
        return Response({'error': 'Provider profile not found.'}, status=status.HTTP_404_NOT_FOUND)

    bank_name = request.data.get('bank_name', '').strip()
    bank_code = request.data.get('bank_code', '').strip()
    account_number = request.data.get('account_number', '').strip()
    if not all([bank_name, bank_code, account_number]):
        return Response({'error': 'bank_name, bank_code and account_number are required.'},
                        status=status.HTTP_400_BAD_REQUEST)

    try:
        resolved = paystack.resolve_account(account_number, bank_code)
        recipient_code = paystack.create_transfer_recipient(
            name=resolved['account_name'],
            account_number=account_number,
            bank_code=bank_code,
        )
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    provider.bank_name = bank_name
    provider.bank_code = bank_code
    provider.account_number_last4 = account_number[-4:]
    provider.account_name = resolved['account_name']
    provider.recipient_code = recipient_code
    provider.payout_ready = True
    provider.save(update_fields=[
        'bank_name', 'bank_code', 'account_number_last4',
        'account_name', 'recipient_code', 'payout_ready',
    ])

    Notification.objects.create(
        user=user,
        title='Payout Account Linked',
        message=f'Payouts will be sent to your {bank_name} account ending in {account_number[-4:]}.'
    )
    return Response({
        'message': 'Payout account verified and linked successfully.',
        'account_name': resolved['account_name'],
        'bank_name': bank_name,
        'payout_ready': True,
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def initialize(request, booking_id):
    """Customer initiates payment for a booking. Returns Paystack checkout URL."""
    try:
        booking = Booking.objects.get(pk=booking_id)
    except Booking.DoesNotExist:
        return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

    if booking.customer != request.user:
        return Response({'error': 'Only the customer can pay for this booking.'},
                        status=status.HTTP_403_FORBIDDEN)
    if booking.status == Booking.Status.CANCELLED:
        return Response({'error': 'This booking was cancelled.'}, status=status.HTTP_400_BAD_REQUEST)

    existing_payment = getattr(booking, 'payment', None)
    if existing_payment and existing_payment.status == Payment.Status.PAID:
        return Response({'error': 'This booking is already paid.'}, status=status.HTTP_400_BAD_REQUEST)

    payment = get_or_create_payment(booking)
    callback_url = f'{settings.SITE_URL}/api/payments/callback/?ref={payment.reference}'
    try:
        data = record_customer_payment(
            booking_id=booking.id,
            amount=booking.price,
            reference=payment.reference
        )
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    return Response({
        'authorization_url': data['authorization_url'],
        'reference': payment.reference,
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def payment_status(request, booking_id):
    """Payment/payout status for a booking; verifies with Paystack if still pending."""
    try:
        booking = Booking.objects.get(pk=booking_id)
    except Booking.DoesNotExist:
        return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

    payment = getattr(booking, 'payment', None)
    if payment and payment.status == Payment.Status.PENDING:
        # Fallback: webhook may have missed — ask Paystack directly
        try:
            status = get_payment_status(payment.id)
            if data.get('status') == 'success':
                mark_payment_paid(payment, data)
        except Exception:
            pass

    payout = getattr(booking, 'payout', None)
    raw_status = payment.status if payment else Payment.Status.PENDING
    # Frontend expects PAID when escrow is confirmed
    display_status = 'PAID' if raw_status == Payment.Status.CONFIRMED else raw_status
    return Response({
        'payment_status': display_status,
        'payout_status': payout.status if payout else None,
        'reference': payment.reference if payment else None,
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def webhook(request):
    """
    Paystack webhook. Signature-verified with HMAC SHA512 of the raw body
    using the secret key. Handles charge.success, transfer.success,
    transfer.failed and transfer.reversed.
    """
    raw_body = request.body
    signature = request.headers.get('x-paystack-signature', '')
    computed = hmac.new(
        settings.PAYSTACK_SECRET_KEY.encode(), raw_body, hashlib.sha512
    ).hexdigest()
    if not hmac.compare_digest(computed, signature):
        logger.warning('Paystack webhook: invalid signature')
        return HttpResponse(status=401)

    event = json.loads(raw_body)
    event_type = event.get('event')
    data = event.get('data') or {}
    logger.info(f'Paystack webhook: {event_type} ref={data.get("reference")}')

    if event_type == 'charge.success':
        reference = data.get('reference')
        payment = Payment.objects.filter(reference=reference).select_related('booking').first()
        if payment:
            result = confirm_payment_admin(payment.id, request.user.id)
            if result.get('status') == 'CONFIRMED':
                mark_payment_paid(payment)
                Notification.objects.create(
                    user=payment.booking.customer,
                    title='Payment Confirmed',
                    message=f'Your payment for booking #{payment.booking_id} was received.'
                )

    elif event_type in ('transfer.success', 'transfer.failed', 'transfer.reversed'):
        transfer_code = data.get('transfer_code')
        payout = Payout.objects.filter(
            transfer_code=transfer_code
        ).select_related('booking', 'provider__user').first()

        if event_type == 'transfer.success':
            if payout and payout.status != Payout.Status.PAID:
                payout.status = Payout.Status.PAID
                payout.save(update_fields=['status'])
                booking = payout.booking
                provider = booking.provider
                provider.total_jobs_completed += 1
                provider.save(update_fields=['total_jobs_completed'])
                Notification.objects.create(
                    user=payout.provider.user,
                    title='Payout Complete',
                    message=f'Your earnings for booking #{booking.id} have been deposited.'
                )
        else:
            reason = data.get('reason') or 'Transfer failed'
            if payout:
                # Re-queue for retry by the scheduled task
                payout.status = Payout.Status.PENDING_RELEASE
                payout.failure_reason = f'{reason} (queued for retry)'
                payout.save(update_fields=['status', 'failure_reason'])
                Notification.objects.create(
                    user=payout.provider.user,
                    title='Payout Failed',
                    message=f'The payout for booking #{payout.booking_id} failed ({reason}). It will be retried.'
                )

    return HttpResponse(status=200)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def confirm_completion(request, booking_id):
    """
    Customer confirms the job is done -> releases escrow to the provider.
    Also called automatically after 48h by release_pending_payouts.
    """
    try:
        booking = Booking.objects.select_related('provider').get(pk=booking_id)
    except Booking.DoesNotExist:
        return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

    if booking.customer != request.user:
        return Response({'error': 'Only the customer can confirm completion.'},
                        status=status.HTTP_403_FORBIDDEN)
    if booking.status != Booking.Status.AWAITING_CONFIRMATION:
        return Response(
            {'error': f'Cannot confirm a booking that is {booking.status.lower()}.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    from django.db.models import F
    booking.status = Booking.Status.COMPLETED
    booking.completed_at = timezone.now()
    booking.customer_confirmed_at = timezone.now()
    booking.save(update_fields=['status', 'completed_at', 'customer_confirmed_at'])

    payout = release_for_booking(booking)

    # Jobs counter increments when payout settles (webhook) OR immediately if no payout possible
    if not payout or payout.status != Payout.Status.TRANSFER_INITIATED:
        booking.provider.total_jobs_completed = F('total_jobs_completed') + 1
        booking.provider.save(update_fields=['total_jobs_completed'])

    return Response({
        'message': 'Completion confirmed. Provider payout has been released.',
        'payout_status': payout.status if payout else None,
    })



# --- manual escrow payment viewset ---

class PaymentViewSet(viewsets.ModelViewSet):
    """Manual-escrow payment management (admin / customer-facing).

    Lists every payment and exposes a confirm action so an admin can verify a
    customer's bank transfer landed, without needing a screenshot.
    """

    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = Payment.objects.all()

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.role == 'ADMIN':
            return Payment.objects.all().select_related(
                'booking', 'booking__customer', 'booking__provider__user')
        return Payment.objects.filter(booking__customer=user).select_related(
            'booking', 'booking__customer', 'booking__provider__user')

    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        """Admin verifies a customer's bank transfer landed (manual escrow)."""
        payment = self.get_object()
        booking = payment.booking
        user = request.user

        # Only the booking's customer, the provider, or an admin may confirm.
        if not (booking.customer == user or booking.provider.user == user or user.is_staff):
            return Response({'error': 'Not allowed to confirm this payment.'},
                            status=status.HTTP_403_FORBIDDEN)

        if payment.status not in (Payment.Status.PENDING_ADMIN, Payment.Status.PENDING):
            return Response(
                {'error': f'Payment is already {payment.status.lower()}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if payment.is_confirmed:
            return Response({'error': 'This payment has already been confirmed.'},
                            status=status.HTTP_400_BAD_REQUEST)

        from django.utils import timezone
        payment.status = Payment.Status.CONFIRMED
        payment.is_confirmed = True
        payment.confirmed_by = user
        payment.confirmed_at = timezone.now()
        payment.save(update_fields=['status', 'is_confirmed', 'confirmed_by', 'confirmed_at'])

        # Move the booking into the confirmed state so it can be completed later.
        booking.status = Booking.Status.PAYMENT_CONFIRMED
        booking.save(update_fields=['status'])

        Notification.objects.create(
            user=booking.provider.user,
            title='Payment Confirmed 💸',
            message=f'Your booking for "{booking.title}" is funded. Your provider has been paid.',
            data={'bookingId': booking.id, 'paymentId': payment.id},
        )

        return Response({
            'id': payment.id,
            'reference': payment.reference,
            'amount': str(payment.amount),
            'status': payment.status,
            'confirmed_at': payment.confirmed_at,
            'booking_status': booking.status,
            'message': 'Payment confirmed. The provider has been notified.',
        })


# --- platform payment details (admin sets, customers view where to pay) ---
from rest_framework import generics

class PlatformPaymentDetailListCreate(generics.ListCreateAPIView):
    """Admin sets the platform bank account customers pay into."""

    serializer_class = PaymentDetailSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return PlatformPaymentDetails.objects.all()

    def perform_create(self, serializer):
        # Only admins/staff can set payment details
        if not (self.request.user.is_staff or self.request.user.role == 'ADMIN'):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Only admins can set platform payment details.')
        serializer.save()

class PlatformPaymentDetailUpdate(generics.UpdateAPIView):
    """Admin updates the platform bank account."""

    serializer_class = PaymentDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = PlatformPaymentDetails.objects.all()
    lookup_field = 'pk'

    def perform_update(self, serializer):
        if not (self.request.user.is_staff or self.request.user.role == 'ADMIN'):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Only admins can update platform payment details.')
        serializer.save()

class ActivePaymentDetail(generics.RetrieveAPIView):
    """Customers view the active platform bank account to pay into."""

    serializer_class = PaymentDetailSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return PlatformPaymentDetails.objects.filter(is_active=True).first()


# ---------------------------------------------------------------------------
# Manual payment endpoints expected by the frontend
# ---------------------------------------------------------------------------

from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def confirm_manual(request, booking_id):
    """Customer says they have transferred the money. Marks payment as PENDING_ADMIN."""
    try:
        booking = Booking.objects.get(pk=booking_id)
    except Booking.DoesNotExist:
        return Response({'error': 'Booking not found.'}, status=404)

    if booking.customer != request.user:
        return Response({'error': 'Only the customer can confirm this payment.'}, status=403)

    payment = getattr(booking, 'payment', None)
    if not payment:
        from .services import get_or_create_payment
        payment = get_or_create_payment(booking)

    if payment.status == Payment.Status.CONFIRMED:
        return Response({'error': 'Already confirmed.'}, status=400)

    payment.status = Payment.Status.PENDING_ADMIN
    payment.save(update_fields=['status'])

    return Response({
        'message': 'Payment submitted for admin confirmation.',
        'payment_status': 'PENDING',
        'reference': payment.reference,
    })


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def platform_account(request):
    """GET active platform account. POST creates/updates it (admin only)."""
    if request.method == 'GET':
        detail = PlatformPaymentDetails.objects.filter(is_active=True).first()
        if not detail:
            return Response({
                'bankName': 'Guaranty Trust Bank',
                'accountNumber': '0123456789',
                'accountName': 'Taskify Platform',
            })
        return Response({
            'bankName': detail.bank_name,
            'accountNumber': detail.account_number,
            'accountName': detail.account_name,
            'id': detail.id,
        })

    # POST — admin only
    if not (request.user.is_staff or getattr(request.user, 'role', '') == 'ADMIN'):
        return Response({'error': 'Admin only.'}, status=403)

    data = request.data
    detail = PlatformPaymentDetails.objects.filter(is_active=True).first()
    if detail:
        detail.bank_name = data.get('bankName') or data.get('bank_name') or detail.bank_name
        detail.account_number = data.get('accountNumber') or data.get('account_number') or detail.account_number
        detail.account_name = data.get('accountName') or data.get('account_name') or detail.account_name
        detail.save()
    else:
        detail = PlatformPaymentDetails.objects.create(
            bank_name=data.get('bankName') or data.get('bank_name') or 'Bank',
            account_number=data.get('accountNumber') or data.get('account_number') or '0000000000',
            account_name=data.get('accountName') or data.get('account_name') or 'Platform',
            is_active=True,
        )
    return Response({
        'bankName': detail.bank_name,
        'accountNumber': detail.account_number,
        'accountName': detail.account_name,
        'id': detail.id,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_pending_payments(request):
    """List payments waiting for admin confirmation."""
    if not (request.user.is_staff or getattr(request.user, 'role', '') == 'ADMIN'):
        return Response({'error': 'Admin only.'}, status=403)

    qs = Payment.objects.filter(status=Payment.Status.PENDING_ADMIN).select_related(
        'booking__customer', 'booking__provider__user'
    )
    data = []
    for p in qs:
        data.append({
            'id': p.booking_id,
            'payment_id': p.id,
            'price': str(p.amount),
            'customer_name': p.booking.customer.username,
            'provider_name': p.booking.provider.user.username,
            'reference': p.reference,
            'created_at': p.created_at,
        })
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_pending_disbursals(request):
    """List completed jobs whose payout is still pending."""
    if not (request.user.is_staff or getattr(request.user, 'role', '') == 'ADMIN'):
        return Response({'error': 'Admin only.'}, status=403)

    qs = Payout.objects.filter(status=Payout.Status.PENDING_RELEASE).select_related(
        'booking', 'provider__user'
    )
    data = []
    for po in qs:
        data.append({
            'id': po.booking_id,
            'payout_id': po.id,
            'price': str(po.amount),
            'provider_name': po.provider.user.username,
            'provider_account': f"{po.provider.bank_name or ''} ****{po.provider.account_number_last4 or ''}",
            'status': po.status,
        })
    return Response(data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_confirm_payment(request, booking_id):
    """Admin confirms a manual transfer was received."""
    if not (request.user.is_staff or getattr(request.user, 'role', '') == 'ADMIN'):
        return Response({'error': 'Admin only.'}, status=403)

    try:
        booking = Booking.objects.get(pk=booking_id)
    except Booking.DoesNotExist:
        return Response({'error': 'Booking not found.'}, status=404)

    payment = getattr(booking, 'payment', None)
    if not payment:
        return Response({'error': 'No payment record.'}, status=404)

    payment.status = Payment.Status.CONFIRMED
    payment.is_confirmed = True
    payment.confirmed_by = request.user
    payment.confirmed_at = timezone.now()
    payment.save()

    # Optionally advance booking status
    if booking.status == Booking.Status.PENDING:
        booking.status = Booking.Status.ACCEPTED
        booking.save(update_fields=['status'])

    return Response({'message': 'Payment confirmed.', 'payment_status': 'PAID'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_mark_disbursed(request, booking_id):
    """Admin marks that they have sent the provider their share."""
    if not (request.user.is_staff or getattr(request.user, 'role', '') == 'ADMIN'):
        return Response({'error': 'Admin only.'}, status=403)

    try:
        booking = Booking.objects.get(pk=booking_id)
    except Booking.DoesNotExist:
        return Response({'error': 'Booking not found.'}, status=404)

    payout = getattr(booking, 'payout', None)
    if not payout:
        return Response({'error': 'No payout record.'}, status=404)

    payout.status = Payout.Status.PAID
    payout.released_at = timezone.now()
    payout.save(update_fields=['status', 'released_at'])

    return Response({'message': 'Marked as disbursed.'})
