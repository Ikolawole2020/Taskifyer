import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()
from bookings.models import Booking
from bookings.serializers import BookingSerializer

bookings = Booking.objects.all()
print(f'Total bookings: {bookings.count()}')
for b in bookings[:3]:
    print(f'Booking {b.id}: status={b.status}')
    serializer = BookingSerializer(b)
    data = serializer.data
    print(f'  chat_room_id: {data.get("chat_room_id")}')
    print(f'  payment_status: {data.get("payment_status")}')
    print(f'  booking_chat_allowed: {data.get("booking_chat_allowed")}')
