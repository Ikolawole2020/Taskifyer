'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import API from '@/lib/api';
import { useAuth } from '@/lib/auth.client';
import NavbarV2 from '@/components/NavbarV2';

const STATUS_STYLES = {
  PENDING: { bg: 'rgba(245, 158, 11, 0.16)', fg: '#fbbf24', border: 'rgba(245, 158, 11, 0.35)' },
  ACCEPTED: { bg: 'rgba(16, 185, 129, 0.16)', fg: '#34d399', border: 'rgba(16, 185, 129, 0.35)' },
  COMPLETED: { bg: 'rgba(59, 130, 246, 0.16)', fg: '#60a5fa', border: 'rgba(59, 130, 246, 0.35)' },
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
  }, [id, showToast]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  const handlePay = async () => {
    if (!booking || paying) return;
    setPaying(true);
    try {
      // Initialize to ensure payment record exists, then mark as sent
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

  const isCustomer = Boolean(user && booking.customer_id === user.id);
  const status = String(booking.status || 'UNKNOWN').toUpperCase();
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
  );
}
