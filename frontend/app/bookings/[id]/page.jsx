'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import API from '@/lib/api';
import { useAuth } from '@/lib/auth.client';
import NavbarV2 from '@/components/NavbarV2';

const STATUS_STYLES = {
  PENDING: { bg: 'rgba(245, 158, 11, 0.16)', fg: '#fbbf24', border: 'rgba(245, 158, 11, 0.35)' },
  ACCEPTED: { bg: 'rgba(16, 185, 129, 0.16)', fg: '#34d399', border: 'rgba(16, 185, 129, 0.35)' },
  IN_PROGRESS: { bg: 'rgba(34, 197, 94, 0.16)', fg: '#22c55e', border: 'rgba(34, 197, 94, 0.35)' },
  COMPLETED: { bg: 'rgba(59, 130, 246, 0.16)', fg: '#60a5fa', border: 'rgba(59, 130, 246, 0.35)' },
  AWAITING_CONFIRMATION: { bg: 'rgba(236, 72, 153, 0.16)', fg: '#ec4899', border: 'rgba(236, 72, 153, 0.35)' },
};

export default function BookingDetailPage() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [messageInput, setMessageInput] = useState('');

  const showToast = useCallback((message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 4000);
  }, []);

  const fetchBooking = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await API.get(`/bookings/${id}/`);
      setBooking(res?.data || null);
    } catch (error) {
      console.error('Error fetching booking:', error);
      setBooking(null);
      showToast('Failed to load booking details.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  const handlePay = async () => {
    if (!booking || paying) return;
    setPaying(true);
    try {
      await API.post(`/payments/initialize/${booking.id}/`).catch(() => {});
      await API.post(`/payments/confirm-manual/${booking.id}/`);
      showToast('Payment submitted for verification.', 'success');
      await fetchBooking();
    } catch (error) {
      showToast(error?.response?.data?.detail || error?.response?.data?.error || 'Payment failed.', 'error');
    } finally {
      setPaying(false);
    }
  };

  const deleteBooking = async () => {
    if (!confirm('Are you sure you want to delete this booking?')) return;
    try {
      await API.post(`/bookings/${id}/cancel/`);
      showToast('Booking deleted successfully!', 'success');
      setTimeout(() => router.push('/bookings'), 1500);
    } catch (error) {
      showToast(error?.response?.data?.detail || 'Failed to delete booking', 'error');
    }
  };

  const handleProviderAction = async (action) => {
    try {
      await API.post(`/bookings/${id}/${action}/`);
      showToast(`Booking ${action}ed successfully!`, 'success');
      await fetchBooking();
    } catch (error) {
      showToast(error?.response?.data?.detail || error?.response?.data?.error || `Failed to ${action} booking`, 'error');
    }
  };

  const shellStyle = {
    minHeight: '100vh',
    background: 'radial-gradient(circle at top, rgba(59, 130, 246, 0.14), transparent 45%), #071033',
    color: '#f8fafc',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  };

  if (loading) {
    return (
      <div style={shellStyle}>
        <NavbarV2 title="Booking Details" />
        <div style={{ maxWidth: 720, margin: '0 auto', padding: 20 }}>
          <div
            style={{
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 16,
              padding: 40,
              textAlign: 'center',
              backgroundColor: 'rgba(15, 23, 42, 0.72)',
            }}
          >
            <p style={{ color: '#94a3b8', fontSize: 14, margin: 0 }}>Loading booking details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div style={shellStyle}>
        <NavbarV2 title="Booking Details" />
        <div style={{ maxWidth: 720, margin: '0 auto', padding: 20 }}>
          <div
            style={{
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 16,
              padding: 40,
              textAlign: 'center',
              backgroundColor: 'rgba(15, 23, 42, 0.72)',
            }}
          >
            <h2 style={{ color: '#f8fafc', fontSize: 18, margin: '0 0 8px' }}>Booking Not Found</h2>
            <p style={{ color: '#94a3b8', fontSize: 14, margin: '0 0 18px' }}>
              The booking you are looking for is unavailable or may have been removed.
            </p>
            <button
              type="button"
              onClick={() => router.push('/bookings')}
              style={{
                background: 'rgba(59, 130, 246, 0.16)',
                border: '1px solid rgba(96, 165, 250, 0.4)',
                color: '#93c5fd',
                padding: '10px 16px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ← Back to Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  const customerId = booking.customer?.id || booking.customer_id || booking.customer;
  const providerUserId = booking.provider?.user?.id || booking.provider?.user || booking.provider?.id || booking.provider;
  const isCustomer = Boolean(user && String(customerId) === String(user.id));
  const isProvider = Boolean(user && (user.role === 'PROVIDER' || user.is_provider) && String(providerUserId) === String(user.id));
  const status = String(booking.status || 'UNKNOWN').toUpperCase();
  const booking_chat_allowed = booking?.booking_chat_allowed ?? (booking?.customer_is_paid || booking?.provider_is_paid || false);
  const statusInfo = STATUS_STYLES[status] || {
    bg: 'rgba(148, 163, 184, 0.16)',
    fg: '#cbd5e1',
    border: 'rgba(148, 163, 184, 0.3)',
  };

  const formattedDate = booking.scheduled_date
    ? new Date(booking.scheduled_date).toLocaleString()
    : 'TBD';

  return (
    <div style={shellStyle}>
      <NavbarV2
        title="Booking Details"
        leftIcon={{ name: 'arrowBack' }}
        leftAction={() => router.push('/bookings')}
      />

      {toast.show && (
        <div
          style={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 60,
            padding: '12px 16px',
            borderRadius: 12,
            fontSize: 13,
            fontWeight: 600,
            color: '#f8fafc',
            backgroundColor: toast.type === 'error' ? 'rgba(220, 38, 38, 0.92)' : 'rgba(16, 185, 129, 0.92)',
            border: '1px solid rgba(255,255,255,0.18)',
          }}
        >
          {toast.message}
        </div>
      )}

      <div style={{ maxWidth: 720, margin: '0 auto', padding: 20 }}>
        <div
          style={{
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 18,
            padding: 24,
            marginBottom: 18,
            backgroundColor: 'rgba(15, 23, 42, 0.78)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                {booking.service_title || 'Booking'}
              </h1>
              <p
                style={{
                  fontSize: 12,
                  textTransform: 'uppercase',
                  color: '#94a3b8',
                  letterSpacing: '0.06em',
                  margin: '4px 0 0',
                }}
              >
                Booking #{booking.id}
              </p>
            </div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px 10px',
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 700,
                backgroundColor: statusInfo.bg,
                color: statusInfo.fg,
                border: `1px solid ${statusInfo.border}`,
                whiteSpace: 'nowrap',
              }}
            >
              {status}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
            <div>
              <p style={{ fontSize: 11, textTransform: 'uppercase', color: '#94a3b8', margin: '0 0 6px' }}>
                Customer
              </p>
              <p style={{ fontSize: 14, color: '#f8fafc', margin: 0 }}>
                {booking.customer_name || 'N/A'}
              </p>
              {booking.customer_email && (
                <p style={{ fontSize: 12, color: '#94a3b8', margin: '4px 0 0' }}>
                  {booking.customer_email}
                </p>
              )}
            </div>
            <div>
              <p style={{ fontSize: 11, textTransform: 'uppercase', color: '#94a3b8', margin: '0 0 6px' }}>
                Scheduled
              </p>
              <p style={{ fontSize: 14, color: '#f8fafc', margin: 0 }}>{formattedDate}</p>
            </div>
          </div>

          <div
            style={{
              marginTop: 20,
              paddingTop: 18,
              borderTop: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 12, textTransform: 'uppercase', color: '#94a3b8' }}>Amount</span>
            <span style={{ fontSize: 20, fontWeight: 800, color: '#10b981' }}>
              ₦{Number(booking.price || 0).toLocaleString()}
            </span>
          </div>
        </div>

        {isCustomer && !booking.customer_paid && status !== 'COMPLETED' && (
          <div
            style={{
              marginBottom: 18,
              padding: 18,
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: 14,
              backgroundColor: 'rgba(37, 99, 235, 0.1)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontSize: 12, textTransform: 'uppercase', color: '#93c5fd', fontWeight: 700 }}>
                Payment Status
              </div>
              <div style={{ fontSize: 14, color: '#f8fafc', marginTop: 4 }}>Pending Payment</div>
            </div>
            <button
              type="button"
              onClick={handlePay}
              disabled={paying}
              style={{
                padding: '10px 18px',
                borderRadius: 10,
                border: 'none',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {paying ? 'Processing...' : `Pay ₦${Number(booking.price || 0).toLocaleString()}`}
            </button>
          </div>
        )}

        {isProvider && (
          <div style={{ marginBottom: 18, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {status === 'PENDING' && (
              <>
                <button
                  type="button"
                  onClick={() => handleProviderAction('accept')}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 10,
                    border: 'none',
                    backgroundColor: '#10b981',
                    color: '#ffffff',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Accept Booking
                </button>
                <button
                  type="button"
                  onClick={() => handleProviderAction('reject')}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 10,
                    border: 'none',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Reject Booking
                </button>
              </>
            )}
            {status === 'ACCEPTED' && (
              <button
                type="button"
                onClick={() => handleProviderAction('start')}
                style={{
                  padding: '10px 18px',
                  borderRadius: 10,
                  border: 'none',
                  backgroundColor: '#3b82f6',
                  color: '#ffffff',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Start Job
              </button>
            )}
            {(status === 'ACCEPTED' || status === 'IN_PROGRESS') && (
              <button
                type="button"
                onClick={() => handleProviderAction('complete')}
                style={{
                  padding: '10px 18px',
                  borderRadius: 10,
                  border: 'none',
                  backgroundColor: '#8b5cf6',
                  color: '#ffffff',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Mark Complete
              </button>
            )}
          </div>
        )}

        {isProvider && status === 'IN_PROGRESS' && <ProviderLocationSharing bookingId={id} />}
        {isCustomer && status === 'IN_PROGRESS' && <CustomerLocationViewing bookingId={id} />}

        {/* Chat Section */}
        {booking && (
          <div
            style={{
              marginTop: 24,
              padding: 20,
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 16,
              backgroundColor: 'rgba(15, 23, 42, 0.7)',
            }}
          >
            <div style={{ fontSize: 12, textTransform: 'uppercase', color: '#8b5cf6', fontWeight: 600, marginBottom: 12 }}>
              Chat
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 8 }}>
              {booking_chat_allowed ? 'Messages unlocked — payment confirmed' : 'Messages locked — payment required'}
            </div>
            {booking_chat_allowed ? (
              <>
                <div
                  style={{
                    height: 200,
                    overflowY: 'auto',
                    marginBottom: 12,
                    paddingRight: 8,
                  }}
                >
                  {booking.messages?.map((msg, i) => {
                    const isMe = String(msg.sender_id || msg.sender) === String(user?.id);
                    const side = isMe ? 'right' : 'left';
                    const bg = isMe ? '#8b5cf6' : '#3b82f6';
                    const fg = isMe ? '#ffffff' : '#f8fafc';
                    return (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          justifyContent: side === 'right' ? 'flex-end' : 'flex-start',
                          marginBottom: 8,
                        }}
                      >
                        <div
                          style={{
                            padding: '8px 12px',
                            borderRadius: '12px 12px 4px 12px',
                            backgroundColor: bg,
                            color: fg,
                            fontSize: 13,
                            lineHeight: 1.4,
                            maxWidth: '80%',
                          }}
                        >
                          {msg.content}
                        </div>
                      </div>
                    );
                  }) || (
                    <div
                      style={{ textAlign: 'center', color: '#94a3b8', fontSize: 12, margin: '10px 0' }}
                    >
                      No messages yet. Start the conversation!
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <input
                    type="text"
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: '12px',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      backgroundColor: 'rgba(30, 41, 59, 0.5)',
                      color: '#f8fafc',
                      fontSize: 13,
                    }}
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                  />
                  <button
                    onClick={async () => {
                      if (!messageInput.trim()) return;
                      try {
                        await API.post('messages/', {
                          booking: booking.id,
                          content: messageInput,
                          sender: user?.id,
                          receiver: isCustomer ? (booking.provider?.user?.id || booking.provider?.id) : booking.customer?.id,
                        });
                        setMessageInput('');
                        fetchBooking();
                      } catch (err) {
                        showToast('Failed to send message', 'error');
                      }
                    }}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '12px',
                      border: '1px solid #8b5cf6',
                      backgroundColor: '#8b5cf6',
                      color: '#f8fafc',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Send
                  </button>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0', color: '#94a3b8', fontSize: 13 }}>
                🔒 Chat is locked until payment is confirmed.
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <button
            type="button"
            onClick={() => router.push('/bookings')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.14)',
              color: '#cbd5e1',
              padding: '10px 16px',
              borderRadius: 10,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            ← Back to Bookings
          </button>

<<<<<<< HEAD
        {/* Chat Section */}
        <div className=\"bg-slate-950/50 border border-white/10 rounded-2xl p-6 mt-8\">
          <h3 className=\"text-lg font-bold text-white mb-4 flex items-center gap-2\">
            <span className=\"w-2 h-2 bg-green-500 rounded-full\" />
            Messages
          </h3>
          <BookingChat bookingId={id} />
        </div>

        {/* Chat Section */}
        <div className="bg-slate-950/50 border border-white/10 rounded-2xl p-6 mt-8">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            Messages
          </h3>
          <BookingChat bookingId={id} />
        </div>

        <button
          type="button"
          onClick={() => router.push('/bookings')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.14)',
            color: '#cbd5e1',
            padding: '10px 16px',
            borderRadius: 10,
            fontSize: 13,
            cursor: 'pointer',
            marginTop: 20
          }}
        >
          ← Back to Bookings
        </button>
=======
>>>>>>> main
          {isCustomer && !['COMPLETED', 'CANCELLED'].includes(status) && (
            <button
              type="button"
              onClick={deleteBooking}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#ef4444',
                padding: '10px 16px',
                borderRadius: 10,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Delete Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

<<<<<<< HEAD
// Booking Chat Component
function BookingChat({ bookingId }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await API.get(`/messages/?booking_id=${bookingId}`);
        setMessages(res.data || []);
      } catch (error) {
        console.log('Messages fetch error', error);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [bookingId]);

  return (
    <div className=\"space-y-3\">
      <div className=\"space-y-3 max-h-96 overflow-y-auto\" style={{ minHeight: '200px' }}>
        {messages.length > 0 ? (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl ${
                  msg.type === 'user'
                    ? 'bg-blue-600 text-white rounded-br-sm'
                    : 'bg-slate-800 text-white border border-white/10 rounded-bl-sm'
                }`}
              >
                <p className=\"text-sm\">{msg.content}</p>
                <p className={`text-xs mt-1 ${msg.type === 'user' ? 'text-blue-100' : 'text-slate-400'}`}>
                  {msg.time ? new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className=\"text-center text-slate-500 py-8\">
            <p className=\"text-sm\">No messages yet. Start a conversation!</p>
          </div>
        )}
      </div>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!newMessage.trim() || isSending) return;
        setIsSending(true);
        API.post('/messages/', { content: newMessage, type: 'user', booking_id: bookingId })
          .then(() => {
            setNewMessage('');
            setMessages(prev => [...prev, { content: newMessage, type: 'user', time: new Date() }]);
          })
          .finally(() => setIsSending(false));
      }} className=\"flex gap-2\">
        <input
          type=\"text\"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder=\"Type a message...\"
          className=\"flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition\"
          disabled={isSending}
        />
        <button
          type=\"submit\"
          disabled={!newMessage.trim() || isSending}
          className=\"bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed\"
        >
          {isSending ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  );
}

// Provider Location Sharing Component
=======
>>>>>>> main
function ProviderLocationSharing({ bookingId }) {
  const [sharing, setSharing] = useState(false);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const watchIdRef = useRef(null);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const updateLocation = useCallback(
    async (coords) => {
      try {
        await API.post('/provider-location/update/', {
          booking_id: bookingId,
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
          is_sharing: true,
        });
        setLocation(coords);
      } catch (err) {
        console.error('Failed to update location:', err);
      }
    },
    [bookingId]
  );

  const startSharing = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const pos = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      const coords = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };

      await updateLocation(coords);
      setSharing(true);

      watchIdRef.current = navigator.geolocation.watchPosition(
        (nextPos) => {
          updateLocation({
            latitude: nextPos.coords.latitude,
            longitude: nextPos.coords.longitude,
            accuracy: nextPos.coords.accuracy,
          });
        },
        (err) => {
          console.error('Geolocation watch error:', err);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 5000,
        }
      );
    } catch (err) {
      setError('Failed to get location. Please enable location access.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const stopSharing = async () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    try {
      await API.post('/provider-location/stop/', {
        booking_id: bookingId,
      });
    } catch (err) {
      console.error('Failed to stop sharing:', err);
    }

    setSharing(false);
    setLocation(null);
  };

  return (
    <div
      style={{
        marginBottom: 18,
        padding: 18,
        border: '1px solid rgba(16, 185, 129, 0.3)',
        borderRadius: 14,
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
      }}
    >
      <div style={{ fontSize: 12, textTransform: 'uppercase', color: '#34d399', fontWeight: 700, marginBottom: 12 }}>
        Live Location Sharing
      </div>

      {error && (
        <div
          style={{
            color: '#ef4444',
            fontSize: 13,
            marginBottom: 12,
            padding: 8,
            background: 'rgba(239, 68, 68, 0.1)',
            borderRadius: 8,
          }}
        >
          {error}
        </div>
      )}

      {sharing ? (
        <div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Latitude:</div>
            <div style={{ fontSize: 13, color: '#f8fafc', fontFamily: 'monospace' }}>
              {location?.latitude?.toFixed(6)}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Longitude:</div>
            <div style={{ fontSize: 13, color: '#f8fafc', fontFamily: 'monospace' }}>
              {location?.longitude?.toFixed(6)}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Accuracy:</div>
            <div style={{ fontSize: 13, color: '#f8fafc' }}>
              ±{Math.round(location?.accuracy || 0)}m
            </div>
          </div>
          <button
            type="button"
            onClick={stopSharing}
            disabled={loading}
            style={{
              padding: '10px 18px',
              borderRadius: 10,
              border: 'none',
              backgroundColor: '#ef4444',
              color: '#ffffff',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Stop Sharing Location
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={startSharing}
          disabled={loading}
          style={{
            padding: '10px 18px',
            borderRadius: 10,
            border: 'none',
            backgroundColor: '#10b981',
            color: '#ffffff',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {loading ? 'Starting...' : 'Start Sharing Location'}
        </button>
      )}
    </div>
  );
}

function CustomerLocationViewing({ bookingId }) {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  const fetchLocation = useCallback(async () => {
    try {
      const res = await API.get(`/provider-location/current/?booking_id=${bookingId}`);
      if (res.data?.location) {
        setLocation(res.data.location);
        setError(null);
      } else {
        setLocation(null);
        setError(res.data?.message || 'Provider is not currently sharing location.');
      }
    } catch (err) {
      console.error('Failed to fetch location:', err);
      setError('Failed to load provider location.');
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    fetchLocation();
    intervalRef.current = setInterval(fetchLocation, 10000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchLocation]);

  if (loading && !location) {
    return (
      <div
        style={{
          marginBottom: 18,
          padding: 18,
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: 14,
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 12, textTransform: 'uppercase', color: '#93c5fd', fontWeight: 700, marginBottom: 8 }}>
          Provider Location
        </div>
        <div style={{ color: '#94a3b8', fontSize: 13 }}>Loading provider location...</div>
      </div>
    );
  }

  return (
    <div
      style={{
        marginBottom: 18,
        padding: 18,
        border: '1px solid rgba(59, 130, 246, 0.3)',
        borderRadius: 14,
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
      }}
    >
      <div style={{ fontSize: 12, textTransform: 'uppercase', color: '#93c5fd', fontWeight: 700, marginBottom: 12 }}>
        Provider Live Location
      </div>

      {error && !location && (
        <div style={{ color: '#fbbf24', fontSize: 13 }}>
          {error}
        </div>
      )}

      {location && (
        <div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Latitude:</div>
            <div style={{ fontSize: 13, color: '#f8fafc', fontFamily: 'monospace' }}>
              {location.latitude?.toFixed(6)}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Longitude:</div>
            <div style={{ fontSize: 13, color: '#f8fafc', fontFamily: 'monospace' }}>
              {location.longitude?.toFixed(6)}
            </div>
            {location.accuracy && (
              <>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>Accuracy:</div>
                <div style={{ fontSize: 13, color: '#f8fafc' }}>
                  ±{Math.round(location.accuracy)}m
                </div>
              </>
            )}
            {location.updated_at && (
              <>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>Last Updated:</div>
                <div style={{ fontSize: 13, color: '#f8fafc' }}>
                  {new Date(location.updated_at).toLocaleTimeString()}
                </div>
              </>
            )}
          </div>

          <div style={{ marginTop: 12 }}>
            <a
              href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 16px',
                borderRadius: 10,
                border: 'none',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Open in Google Maps
            </a>
          </div>
        </div>
      )}
    </div>
  );
}