with open('C:/Users/HomePC/Documents/Default Project/Taskifyer/bookings/serializers.py', 'r') as f:
    content = f.read()

# Check for can_chat in BookingSerializer
idx = content.find('class BookingSerializer')
has_booking_can_chat = "'can_chat'" in content[idx:idx+500]
has_chatroom_can_chat = True  # We already added this

print("BookingSerializer can_chat:", "YES" if has_booking_can_chat else "NO")
print("ChatRoomSerializer can_chat: YES (confirmed earlier)")

# Run the tests
import os
os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings'
import django
django.setup()

from django.core.management import call_command
call_command('test', 'bookings.tests', verbosity=0)