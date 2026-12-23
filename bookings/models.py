from django.db import models
from users.models import User, ProviderProfile, CustomerProfile
from services.models import Service


class ProviderLocation(models.Model):
    """Tracks provider's live location during a booking (when IN_PROGRESS)."""
    
    booking = models.ForeignKey(
        'Booking',
        on_delete=models.CASCADE,
        related_name='provider_locations'
    )
    provider = models.ForeignKey(
        ProviderProfile,
        on_delete=models.CASCADE,
        related_name='location_updates'
    )
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)
    accuracy = models.FloatField(null=True, blank=True, help_text="GPS accuracy in meters")
    is_sharing = models.BooleanField(default=True, help_text="Whether provider is actively sharing location")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['booking', 'provider', 'is_sharing']),
        ]

    def __str__(self):
        return f"Location for booking #{self.booking_id} by {self.provider.user.username}"


class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        PAYMENT_PENDING = "PAYMENT_PENDING", "Payment Pending - Awaiting Payment"
        PAYMENT_CONFIRMED = "PAYMENT_CONFIRMED", "Payment Confirmed"
        ACCEPTED = "ACCEPTED", "Accepted"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        AWAITING_CONFIRMATION = "AWAITING_CONFIRMATION", "Awaiting Confirmation"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"
        DISPUTED = "DISPUTED", "Disputed"

    customer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='customer_bookings',
        limit_choices_to={'role': 'CUSTOMER'}
    )
    provider = models.ForeignKey(
        ProviderProfile,
        on_delete=models.CASCADE,
        related_name='provider_bookings'
    )
    service = models.ForeignKey(
        Service,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='bookings'
    )

    # If the customer makes a custom request (not from a listed service)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)

    status = models.CharField(
        max_length=25,
        choices=Status.choices,
        default=Status.PENDING
    )

    # Scheduling
    scheduled_date = models.DateField()
    scheduled_time = models.TimeField()

    # Location of the job
    address = models.TextField()
    city = models.CharField(max_length=100, default='Lagos')

    # Pricing
    price = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Extra
    customer_note = models.TextField(blank=True, null=True)
    provider_note = models.TextField(blank=True, null=True)
    customer_confirmed_at = models.DateTimeField(blank=True, null=True)
    provider_confirmed_at = models.DateTimeField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Booking #{self.id} - {self.title} ({self.status})"


class ChatRoom(models.Model):
    booking = models.OneToOneField(
        Booking, 
        on_delete=models.CASCADE, 
        related_name='chat_room'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Chat for Booking #{self.booking.id}"


class Message(models.Model):
    room = models.ForeignKey(
        ChatRoom, 
        on_delete=models.CASCADE, 
        related_name='messages'
    )
    sender = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name='sent_messages'
    )
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"Message from {self.sender.email} at {self.timestamp}"
    

from django.db.models.signals import post_save
from django.dispatch import receiver

@receiver(post_save, sender=Booking)
def create_chat_room_for_booking(sender, instance, created, **kwargs):
    if created:
        ChatRoom.objects.create(booking=instance)


def booking_is_paid(booking_id) -> bool:
    """True once the customer's payment for a booking has been confirmed.

    This gates chatting: a customer and provider can only message each other
    after the customer has paid through the app. Without this, someone could
    book a provider, grab their contact details in chat, and pay them off
    platform — which the business wants to prevent.
    """
    from payments.models import Payment
    return Payment.objects.filter(
        booking_id=booking_id, status=Payment.Status.CONFIRMED
    ).exists()


def booking_chat_allowed(booking_id) -> bool:
    """
    Check if chat is allowed for a booking.
    Chat is allowed when:
    1. Payment is confirmed (booking_is_paid)
    2. Booking is NOT completed (both customer and provider haven't confirmed completion)
    """
    from payments.models import Payment
    from bookings.models import Booking
    
    # Check payment confirmed
    payment_confirmed = Payment.objects.filter(
        booking_id=booking_id, status=Payment.Status.CONFIRMED
    ).exists()
    
    if not payment_confirmed:
        return False
    
    # Check if job is completed (both parties confirmed)
    try:
        booking = Booking.objects.get(id=booking_id)
        if booking.status == Booking.Status.COMPLETED:
            return False
    except Booking.DoesNotExist:
        return False
    
    return True

    
