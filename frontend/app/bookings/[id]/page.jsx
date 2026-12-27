'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import API, { getMediaUrl } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/errors';
import NavbarV2 from '@/components/NavbarV2';
import Cookies from 'js-cookie';

export default function BookingDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });

  const fetchBooking = async () => {
    try {
      const res = await API.get(`/bookings/${id}/`);
      setBooking(res.data);
    } catch (error) {
      console.error('Error fetching booking:', error);
      showToast('Failed to load booking details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 4000);
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  const deleteBooking = async () => {
    if (!confirm('Are you sure you want to delete this booking?')) return;
    try {
      await API.post(`/bookings/${id}/cancel/`);
      showToast('Booking deleted successfully!', 'success');
      setTimeout(() => router.push('/bookings'), 1500);
    } catch (e) {
      showToast(e?.response?.data?.detail || 'Failed to delete booking', 'error');
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#071033', color: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavbarV2 title="Booking Details" />
        <div style={{ padding: '20px' }}>
          <div style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '40px', textAlign: 'center' }}>
            <div style={{ width: '40px', height: '40px', border: '3px solid rgba(139,92,246,0.1)', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 1s linear infinite' }} />
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>Loading booking details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#071033', color: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavbarV2 title="Booking Details" />
        <div style={{ padding: '20px' }}>
          <div style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '40px', textAlign: 'center' }}>
            <h2 style={{ color: '#f8fafc', fontSize: '18px' }}>Booking Not Found</h2>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>The booking you are looking for is unavailable or may have been removed.</p>
            <button onClick={() => router.push('/bookings')} style={{ marginTop: '16px', background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(255,255,255,0.1)', color: '#c8a1ff', padding: '8px 16px', borderRadius: 8, fontSize: '13px' }}>
              ← Back to Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isCustomer = Boolean(window && window.user && booking.customer_id === window.user.id);
  const statusColors = {
    PENDING: { bg: 'rgba(245, 158, 11, 0.16)', fg: '#f59e0b' },
    ACCEPTED: { bg: 'rgba(16, 185, 129, 0.16)', fg: '#10b981' },
    COMPLETED: { bg: 'rgba(148, 163, 184, 0.16)', fg: '#94a3b8' },
  };
  const status = String(booking.status || '').toUpperCase();
  const statusInfo = statusColors[status] || { bg: 'rgba(148, 163, 184, 0.16)', fg: '#94a3b8' };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#071033', color: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <NavbarV2 title="Booking Details" leftIcon={{ name: 'arrowBack' }} leftAction={() => router.push('/bookings')} />

      <div style={{ padding: '20px' }}>
        <div style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 24, marginBottom: 24, backgroundColor: 'rgba(15,23,42,0.6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#f8fafc' }}>{booking.service_title}</h1>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.05em' }}>Booking #{booking.id}</p>
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: statusInfo.bg, color: statusInfo.fg, border: `1px solid ${statusInfo.fg}33` }}>
              {status}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.05em', marginBottom: '8px' }}>Customer</p>
              <p style={{ fontSize: '14px', color: '#f8fafc' }}>{booking.customer_name}</p>
              {booking.customer_email && <p style={{ fontSize: '12px', color: '#94a3b8' }}>Email: {booking.customer_email}</p>}
            </div>
            <div>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.05em', marginBottom: '8px' }}>Scheduled</p>
              <p style={{ fontSize: '14px', color: '#f8fafc' }}>{booking.scheduled_date}</p>
            </div>
          </div>

          <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <p style={{ fontSize: '12px', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.05em', marginBottom: '8px' }}>Amount</p>
            <p style={{ fontSize: '18px', fontWeight: '800', color: '#10b981' }}>₦{Number(booking.price || 0).toLocaleString()}</p>
          </div>
        </div>

        {isCustomer && booking.status !== 'COMPLETED' && (
          <div style={{ marginTop: '20px', padding: '20px', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 12, backgroundColor: 'rgba(139,92,246,0.05)' }}>
            <p style={{ fontSize: '12px', textTransform: 'uppercase', color: '#8b5cf6', letterSpacing: '0.05em', marginBottom: '12px' }}>Payment Status</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: 'rgba(139,92,246,0.1)', color: '#a5f3fc', border: `1px solid rgba(139,92,246,0.3)` }}>
              {status === 'PENDING' ? 'Pending Payment' : status}
            </span>
          </div>
        )}

        <div style={{ marginTop: '30px', paddingTop: '30px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button onClick={() => router.push('/bookings')} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', padding: '8px 16px', borderRadius: 8, fontSize: '13px', cursor: 'pointer' }}>
            ← Back to Bookings
          </button>
          {isCustomer && booking.status !== 'COMPLETED' && booking.status !== 'CANCELLED' && (
            <button onClick={deleteBooking} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginLeft: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '8px 16px', borderRadius: 8, fontSize: '13px', cursor: 'pointer' }}>
              Delete Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}