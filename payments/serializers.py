"""Serializers for the manual-escrow payments flow."""

from rest_framework import serializers

from .models import Payment, PlatformPaymentDetails


class PaymentSerializer(serializers.ModelSerializer):
    """Output shape for a booking's payment (customer + admin view)."""

    sender = serializers.SerializerMethodField(read_only=True)
    booking = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'booking', 'reference', 'amount', 'status', 'is_confirmed',
            'confirmed_by', 'confirmed_at', 'created_at',
        ]

    def get_booking(self, obj):
        return {
            'id': obj.booking.id,
            'title': obj.booking.title,
            'service': obj.booking.service.title if obj.booking.service else None,
            'customer_name': obj.booking.customer.username,
            'provider_name': obj.booking.provider.user.username,
            'scheduled_time': obj.booking.scheduled_time,
            'created_at': obj.booking.created_at,
        }

    def get_sender(self, obj):
        return obj.booking.customer.username


class PaymentDetailSerializer(serializers.ModelSerializer):
    """Platform bank account details exposed to customers."""

    class Meta:
        model = PlatformPaymentDetails
        fields = [
            'id', 'bank_name', 'account_name', 'account_number',
            'reference_prefix', 'is_active', 'created_at', 'updated_at',
        ]
