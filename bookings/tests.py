from decimal import Decimal
from datetime import date, time

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status as http_status

from .models import Booking, Message
from services.models import Category, Service
from users.models import ProviderProfile
from payments.services import get_or_create_payment, mark_payment_paid


class ChatPaymentGateTests(APITestCase):
    """
    A customer and provider must NOT be able to chat until the customer's
    payment for the booking has been confirmed. This prevents someone from
    booking a provider, grabbing their contact details in chat, and paying
    them off-platform before the platform receives the money.
    """

    def setUp(self):
        User = get_user_model()
        self.customer = User.objects.create_user(
            username='customer', password='pw', role=User.Role.CUSTOMER
        )
        provider_user = User.objects.create_user(
            username='provider', password='pw', role=User.Role.PROVIDER
        )
        self.provider = ProviderProfile.objects.create(
            user=provider_user, is_verified=True, is_available=True
        )
        self.category = Category.objects.create(name='Plumbing', slug='plumbing')
        self.service = Service.objects.create(
            provider=self.provider,
            category=self.category,
            title='Fix pipe',
            description='Fix a burst pipe',
            price=Decimal('5000.00'),
        )
        self.booking = Booking.objects.create(
            customer=self.customer,
            provider=self.provider,
            service=self.service,
            title='Fix pipe',
            scheduled_date=date(2030, 1, 1),
            scheduled_time=time(9, 0),
            address='Lagos',
            price=Decimal('5000.00'),
        )
        self.room = self.booking.chat_room
        self.client.force_authenticate(self.customer)

    def test_message_send_blocked_before_payment(self):
        res = self.client.post(
            '/api/messages/', {'room': self.room.id, 'content': 'hello'},
            format='json',
        )
        self.assertEqual(res.status_code, http_status.HTTP_403_FORBIDDEN)

    def test_message_read_blocked_before_payment(self):
        Message.objects.create(room=self.room, sender=self.customer, content='secret')
        res = self.client.get(f'/api/messages/?room={self.room.id}')
        self.assertEqual(res.data, [])

    def test_chat_room_hides_messages_before_payment(self):
        # Real flow: payment initialized (PENDING) but not yet confirmed.
        get_or_create_payment(self.booking)
        Message.objects.create(room=self.room, sender=self.customer, content='secret')
        res = self.client.get(f'/api/chat-rooms/{self.room.id}/')
        self.assertEqual(res.status_code, http_status.HTTP_200_OK)
        self.assertFalse(res.data['can_chat'])
        self.assertEqual(res.data['payment_status'], 'PENDING')
        self.assertEqual(res.data['messages'], [])

    def test_booking_reports_can_chat_false_before_payment(self):
        res = self.client.get(f'/api/bookings/{self.booking.id}/')
        self.assertEqual(res.status_code, http_status.HTTP_200_OK)
        self.assertFalse(res.data['can_chat'])

    def test_chat_allowed_after_payment_confirmed(self):
        payment = get_or_create_payment(self.booking)
        mark_payment_paid(payment)

        res = self.client.post(
            '/api/messages/', {'room': self.room.id, 'content': 'hi'}, format='json'
        )
        self.assertEqual(res.status_code, http_status.HTTP_201_CREATED)

        res = self.client.get(f'/api/messages/?room={self.room.id}')
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['content'], 'hi')
