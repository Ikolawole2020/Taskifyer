import os
import sys

os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings'

import django
django.setup()

from bookings.serializers import BookingSerializer, ChatRoomSerializer
from bookings.models import Booking, ChatRoom

# Check BookingSerializer
print("=== BookingSerializer ===")
b = Booking.objects.first()
if b:
    s = BookingSerializer(b)
    print('Keys:', list(s.data.keys()))
    print('can_chat value:', s.data.get('can_chat'))
else:
    print('No bookings found')

# Check ChatRoomSerializer
print("\n=== ChatRoomSerializer ===")
cr = ChatRoom.objects.first()
if cr:
    s = ChatRoomSerializer(cr)
    print('Keys:', list(s.data.keys()))
    print('can_chat value:', s.data.get('can_chat'))
else:
    print('No chat rooms found')
