import os
import sys

os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings'

import django
django.setup()

from bookings.serializers import BookingSerializer
from bookings.models import Booking

b = Booking.objects.first()
if b:
    s = BookingSerializer(b)
    print('Keys:', list(s.data.keys()))
    print('can_chat:', s.data.get('can_chat'))
else:
    print('No bookings found - need to create test data first')
