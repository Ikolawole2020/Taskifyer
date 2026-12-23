from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from django.db.models import F

from bookings.models import Booking
from payments.models import Payout


class Command(BaseCommand):
    help = (
        'Auto-confirms AWAITING_CONFIRMATION bookings older than 48 hours and '
        'creates payout records for manual processing by admin. '
        'Run hourly via a PythonAnywhere scheduled task.'
    )

    def add_arguments(self, parser):
        parser.add_argument('--hours', type=int, default=48)

    def handle(self, *args, **options):
        from payments.services import release_for_booking
        from users.models import Notification

        cutoff = timezone.now() - timedelta(hours=options['hours'])

        stale_bookings = Booking.objects.filter(
            status=Booking.Status.AWAITING_CONFIRMATION,
            updated_at__lte=cutoff,
        ).select_related('provider', 'provider__user', 'customer')

        confirmed = 0
        for booking in stale_bookings:
            booking.status = Booking.Status.COMPLETED
            booking.completed_at = timezone.now()
            booking.customer_confirmed_at = timezone.now()  # Auto-confirmed by system
            booking.save(update_fields=['status', 'completed_at', 'customer_confirmed_at'])
            
            # Stop location sharing
            from bookings.models import ProviderLocation
            ProviderLocation.objects.filter(booking=booking).update(is_sharing=False)
            
            release_for_booking(booking)
            confirmed += 1
            self.stdout.write(f'Auto-confirmed booking #{booking.id}')
            
            # Notify provider
            Notification.objects.create(
                user=booking.provider.user,
                title='Job Auto-Completed',
                message=f'Booking #{booking.id} was auto-completed after 48 hours. Your payout is being processed.'
            )
            
            # Notify customer
            Notification.objects.create(
                user=booking.customer,
                title='Job Auto-Completed',
                message=f'Booking #{booking.id} was auto-completed. Provider payout is being processed.'
            )
            
            # Notify admin
            from users.models import User
            admins = User.objects.filter(role='ADMIN')
            for admin in admins:
                Notification.objects.create(
                    user=admin,
                    title='Job Auto-Completed - Manual Payout Required',
                    message=f'Booking #{booking.id} auto-completed. Please manually transfer earnings to provider {booking.provider.user.username}.'
                )

        # Note: For manual escrow, payouts stay as PENDING_RELEASE until admin marks as PAID
        # This command just ensures payout records exist
        payout_count = Payout.objects.filter(
            booking__status=Booking.Status.COMPLETED,
            status=Payout.Status.PENDING_RELEASE
        ).count()
        
        self.stdout.write(self.style.SUCCESS(
            f'Done: {confirmed} booking(s) auto-confirmed. {payout_count} payout(s) pending admin manual transfer.'
        ))
