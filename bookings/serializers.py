from rest_framework import serializers
from .models import Booking, ChatRoom, Message, booking_is_paid
from users.models import ProviderProfile
from users.serializers import UserSerializer, ProviderProfileSerializer
from services.serializers import ServiceSerializer
from services.models import Service


class BookingSerializer(serializers.ModelSerializer):
    customer = UserSerializer(read_only=True)
    provider = ProviderProfileSerializer(read_only=True)
    service = ServiceSerializer(read_only=True)

    # Write-only fields for creating a booking
    # NOTE: query full set here and validate verification/availability manually below,
    # so unverified/offline providers get a clear, friendly error instead of a raw
    # "Invalid pk" DRF message.

    provider_id = serializers.PrimaryKeyRelatedField(
        queryset=ProviderProfile.objects.all(),
        source='provider',
        write_only=True
    )
    service_id = serializers.PrimaryKeyRelatedField(
        queryset=Service.objects.filter(is_active=True),
        source='service',
        write_only=True,
        required=False,
        allow_null=True
    )

    payment_status = serializers.SerializerMethodField()
    booking_chat_allowed = serializers.SerializerMethodField()
    can_chat = serializers.SerializerMethodField()
    chat_room_id = serializers.SerializerMethodField()

    def get_chat_room_id(self, obj):
        chat_room = getattr(obj, 'chat_room', None)
        return chat_room.id if chat_room else None

    def get_payment_status(self, obj):
        payment = getattr(obj, 'payment', None)
        return payment.status if payment else 'UNPAID'

    def get_booking_chat_allowed(self, obj):
        from bookings.models import booking_chat_allowed
        return booking_chat_allowed(obj.id)

    def get_can_chat(self, obj):
        return self.get_booking_chat_allowed(obj)

    def validate(self, attrs):
        provider = attrs.get('provider')
        if provider and not provider.is_verified:
            raise serializers.ValidationError(
                {'provider_id': 'This provider is not verified yet. Please try another provider.'}
            )
        if provider and not provider.is_available:
            raise serializers.ValidationError(
                {'provider_id': 'This provider is currently unavailable. Please try another provider.'}
            )
        return attrs

    class Meta:
        model = Booking
        fields = [
            'id',
            'customer',
            'provider',
            'provider_id',
            'service',
            'service_id',
            'title',
            'description',
            'status',
            'scheduled_date',
            'scheduled_time',
            'address',
            'city',
            'price',
            'customer_note',
            'provider_note',
            'chat_room',
            'chat_room_id',
            'payment_status',
            'booking_chat_allowed',
            'can_chat',
            'created_at',
            'updated_at',
            'completed_at'
        ]
        read_only_fields = ['customer', 'status', 'completed_at', 'chat_room', 'chat_room_id', 'payment_status', 'booking_chat_allowed']


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.ReadOnlyField(source='sender.email')

    class Meta:
        model = Message
        fields = ['id', 'room', 'sender', 'sender_name', 'content', 'timestamp', 'is_read']
        read_only_fields = ['sender', 'timestamp']


class ChatRoomSerializer(serializers.ModelSerializer):
    messages = serializers.SerializerMethodField()
    booking_title = serializers.ReadOnlyField(source='booking.title')
    payment_status = serializers.SerializerMethodField()
    booking_chat_allowed = serializers.SerializerMethodField()
    can_chat = serializers.SerializerMethodField()

    class Meta:
        model = ChatRoom
        fields = [
            'id',
            'booking',
            'booking_title',
            'payment_status',
            'booking_chat_allowed',
            'can_chat',
            'created_at',
            'messages',
        ]

    def get_messages(self, obj):
        # Messages are never leaked before the customer's payment is confirmed.
        if not booking_is_paid(obj.booking_id):
            return []
        return MessageSerializer(
            obj.messages.select_related('sender').all(), many=True
        ).data

    def get_payment_status(self, obj):
        payment = getattr(obj.booking, 'payment', None)
        return payment.status if payment else 'UNPAID'

    def get_booking_chat_allowed(self, obj):
        from bookings.models import booking_chat_allowed
        return booking_chat_allowed(obj.booking_id)

    def get_can_chat(self, obj):
        return self.get_booking_chat_allowed(obj)