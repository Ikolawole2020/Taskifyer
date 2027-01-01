import hashlib
import hmac
import json
import logging

from django.conf import settings
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import permissions, status, viewsets, generics
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response

from bookings.models import Booking
from users.models import Notification
from rest_framework.exceptions import PermissionDenied
from .serializers import PaymentSerializer, PaymentDetailSerializer
from .models import Payment, Payout, PlatformPaymentDetails
from .services import get_or_create_payment, mark_payment_paid, release_for_booking
from core.emails import (
    notify_admin_payment_confirmed,
    notify_admin_payout_requested,
    notify_admin_dispute_opened,
    notify_customer_payment_confirmed,
    notify_provider_payout_sent,
)

logger = logging.getLogger(__name__)


# --- Bank list for provider payout onboarding (static Nigerian banks) ---
NIGERIAN_BANKS = [
    {"name": "Access Bank", "code": "044"},
    {"name": "Ecobank Nigeria", "code": "050"},
    {"name": "Fidelity Bank", "code": "070"},
    {"name": "First Bank of Nigeria", "code": "011"},
    {"name": "First City Monument Bank (FCMB)", "code": "214"},
    {"name": "Guaranty Trust Bank (GTBank)", "code": "058"},
    {"name": "Heritage Bank", "code": "030"},
    {"name": "Jaiz Bank", "code": "301"},
    {"name": "Keystone Bank", "code": "082"},
    {"name": "Polaris Bank", "code": "076"},
    {"name": "Providus Bank", "code": "101"},
    {"name": "Stanbic IBTC Bank", "code": "221"},
    {"name": "Standard Chartered Bank", "code": "068"},
    {"name": "Sterling Bank", "code": "232"},
    {"name": "SunTrust Bank", "code": "100"},
    {"name": "Titan Trust Bank", "code": "102"},
    {"name": "Union Bank of Nigeria", "code": "032"},
    {"name": "United Bank for Africa (UBA)", "code": "033"},
    {"name": "Unity Bank", "code": "215"},
    {"name": "Wema Bank", "code": "035"},
    {"name": "Zenith Bank", "code": "057"},
    {"name": "Kuda Bank", "code": "090"},
    {"name": "OPay", "code": "999"},
    {"name": "PalmPay", "code": "998"},
    {"name": "Moniepoint (TeamApt)", "code": "090405"},
]


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def banks(request):
    """Return list of Nigerian banks for provider onboarding UI."""
    return Response({'banks': NIGERIAN_BANKS})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def resolve_account(request):
    """Resolve account name from account number and bank code (manual verification)."""
    account_number = request.data.get('account_number', '').strip()
    bank_code = request.data.get('bank_code', '').strip()
    if not account_number or not bank_code:
        return Response(
            {'error': 'account_number and bank_code are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    # For manual escrow, we just verify the format - actual verification done by admin
    bank = next((b for b in NIGERIAN_BANKS if b['code'] == bank_code), None)
    if not bank:
        return Response({'error': 'Invalid bank code.'}, status=status.HTTP_400_BAD_REQUEST)
    if len(account_number) != 10 or not account_number.isdigit():
        return Response({'error': 'Account number must be 10 digits.'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Return a placeholder - real verification happens when admin processes payout
    return Response({
        'account_name': 'Account Holder',  # Will be verified manually by admin
        'account_number': account_number,
        'bank_code': bank_code,
        'bank_name': bank['name'],
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def setup_payout(request):
    """
    Provider payout onboarding: stores bank details for manual payout.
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

    # Validate bank code exists in our list
    bank = next((b for b in NIGERIAN_BANKS if b['code'] == bank_code), None)
    if not bank:
        return Response({'error': 'Invalid bank code.'}, status=status.HTTP_400_BAD_REQUEST)
    if len(account_number) != 10 or not account_number.isdigit():
        return Response({'error': 'Account number must be 10 digits.'}, status=status.HTTP_400_BAD_REQUEST)

    # Resolve account name (in production, you might use a real API here)
    # For now, we'll store the details and admin verifies during payout
    provider.bank_name = bank_name
    provider.bank_code = bank_code
    provider.account_number_last4 = account_number[-4:]
    provider.account_name = 'Account Holder'  # Placeholder
    provider.recipient_code = None  # Not used for manual escrow
    provider.payout_ready = True
    provider.save(update_fields=[
        'bank_name', 'bank_code', 'account_number_last4',
        'account_name', 'recipient_code', 'payout_ready',
    ])

    Notification.objects.create(
        user=user,
        title='Payout Account Saved',
        message=f'Your {bank_name} account ending in {account_number[-4:]} has been saved for manual payouts.'
    )
    return Response({
        'message': 'Payout account saved successfully. Admin will verify during payout.',
        'account_name': provider.account_name,
        'bank_name': bank_name,
        'payout_ready': True,
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def initialize(request, booking_id):
    """
    Customer initiates payment for a booking.
    Returns platform bank account details for manual transfer.
    """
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
    if existing_payment and existing_payment.status == Payment.Status.CONFIRMED:
        return Response({'error': 'This booking is already paid.'}, status=status.HTTP_400_BAD_REQUEST)

    payment = get_or_create_payment(booking)
    
    # Get active platform payment details
    platform_details = PlatformPaymentDetails.objects.filter(is_active=True).first()
    if not platform_details:
        return Response({'error': 'Platform payment details not configured. Contact admin.'}, 
                        status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    return Response({
        'payment_reference': payment.reference,
        'amount': str(payment.amount),
        'platform_account': {
            'bank_name': platform_details.bank_name,
            'account_name': platform_details.account_name,
            'account_number': platform_details.account_number,
            'reference_prefix': platform_details.reference_prefix,
        },
        'instructions': f'Transfer ₦{payment.amount} to the account above using reference: {payment.reference}. Then click "I have paid" in the app.',
        'message': 'Please make a bank transfer to the platform account. After payment, confirm in the app.',
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def payment_status(request, booking_id):
    """Payment/payout status for a booking."""
    try:
        booking = Booking.objects.get(pk=booking_id)
    except Booking.DoesNotExist:
        return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

    payment = getattr(booking, 'payment', None)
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
    Legacy webhook endpoint - kept for compatibility but not used.
    Manual escrow doesn't use webhooks.
    """
    return HttpResponse(status=200)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def confirm_completion(request, booking_id):
    """
    Customer confirms the job is done -> releases escrow to the provider.
    Also called automatically after 48h by release_pending_payouts.
    Notifies admin when both parties have confirmed for manual payout.
    """
    try:
        booking = Booking.objects.select_related('provider', 'provider__user', 'customer').get(pk=booking_id)
    except Booking.DoesNotExist:
        return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

    if booking.customer != request.user:
        return Response({'error': 'Only the customer can confirm completion.'},
                        status=status.HTTP_403_FORBIDDEN)
    if booking.status not in [Booking.Status.AWAITING_CONFIRMATION, Booking.Status.COMPLETED]:
        return Response(
            {'error': f'Cannot confirm a booking that is {booking.status.lower()}.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    from django.db.models import F
    booking.status = Booking.Status.COMPLETED
    booking.completed_at = timezone.now()
    booking.customer_confirmed_at = timezone.now()
    booking.save(update_fields=['status', 'completed_at', 'customer_confirmed_at'])

    # Stop provider location sharing
    from bookings.models import ProviderLocation
    ProviderLocation.objects.filter(booking=booking).update(is_sharing=False)

    payout = release_for_booking(booking)

    # Jobs counter increments when payout settles (webhook) OR immediately if no payout possible
    if not payout or payout.status != Payout.Status.TRANSFER_INITIATED:
        booking.provider.total_jobs_completed = F('total_jobs_completed') + 1
        booking.provider.save(update_fields=['total_jobs_completed'])

    # Notify admin that both parties have confirmed - admin can now manually transfer to provider
    from users.models import User
    admins = User.objects.filter(role='ADMIN')
    for admin in admins:
        Notification.objects.create(
            user=admin,
            title='Job Completed - Manual Payout Required',
            message=f'Booking #{booking.id} completed by both parties. Please manually transfer ₦{payout.amount if payout else "N/A"} to provider {booking.provider.user.username}.'
        )

    # Notify provider that job is fully completed
    Notification.objects.create(
        user=booking.provider.user,
        title='Job Fully Completed',
        message=f'Customer confirmed completion for booking #{booking.id}. Admin will process your payment shortly.'
    )

    # Notify customer
    Notification.objects.create(
        user=booking.customer,
        title='Job Completed',
        message=f'You confirmed completion for booking #{booking.id}. The provider will receive payment from admin.'
    )

    return Response({
        'message': 'Completion confirmed. Admin has been notified to process provider payment.',
        'payout_status': payout.status if payout else None,
        'requires_manual_payout': True,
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
            message=f'Your booking for "{booking.title}" is funded. You can now start the job.',
            data={'bookingId': booking.id, 'paymentId': payment.id},
        )
        
        Notification.objects.create(
            user=booking.customer,
            title='Payment Confirmed',
            message=f'Your payment for booking #{booking.id} was confirmed. The provider has been notified.',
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

    # Notify admin
    from users.models import User
    admins = User.objects.filter(role='ADMIN')
    for admin in admins:
        Notification.objects.create(
            user=admin,
            title='Payment Submitted for Verification',
            message=f'Customer {request.user.username} claims to have paid for booking #{booking.id}. Reference: {payment.reference}'
        )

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

    # Send push + email notifications (fire-and-forget)
    try:
        from core.push import send_push_to_user
        send_push_to_user(booking.customer, "Payment Confirmed", f"Your payment for booking #{booking.id} was confirmed. You can now chat with the provider.", {"type": "booking", "bookingId": booking.id})
        send_push_to_user(booking.provider.user, "Payment Received", f"Customer payment confirmed for booking #{booking.id}. You can now start the job.", {"type": "booking", "bookingId": booking.id})
        notify_admin_payment_confirmed(booking.id, booking.customer.get_full_name() or booking.customer.username, booking.provider.user.get_full_name() or booking.provider.user.username, str(payment.amount))
        notify_customer_payment_confirmed(booking.id, booking.customer.email, booking.customer.get_full_name() or booking.customer.username, booking.provider.user.get_full_name() or booking.provider.user.username)
    except Exception:
        pass  # Never break the request over notifications

    return Response({'message': 'Payment confirmed.', 'payment_status': 'PAID'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_mark_disbursed(request, booking_id):
    """Admin marks that they have sent the provider their share (manual transfer)."""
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

    # Notify provider (in-app + push + email)
    Notification.objects.create(
        user=payout.provider.user,
        title='Payout Sent',
        message=f'Admin has transferred your earnings for booking #{booking.id} to your bank account.'
    )
    try:
        from core.push import send_push_to_user
        send_push_to_user(payout.provider.user, "Payout Sent", f"Your earnings for booking #{booking.id} ({payout.amount}) have been transferred to your bank account.", {"type": "booking", "bookingId": booking.id})
        notify_provider_payout_sent(booking.id, payout.provider.user.email, payout.provider.user.get_full_name() or payout.provider.user.username, str(payout.amount))
        notify_admin_payout_requested(booking.id, payout.provider.user.get_full_name() or payout.provider.user.username, payout.provider.user.email, str(payout.amount))
    except Exception:
        pass  # Never break the request over notifications

    return Response({'message': 'Marked as disbursed.'})