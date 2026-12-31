'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import API from '@/lib/api';
import Navbar from '@/components/Navbar';
import { getCurrentUser } from '@/lib/auth';

export default function ProviderDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type }), 3000);
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const currentUser = await getCurrentUser();

        if (!currentUser) {
          router.push('/login');
          return;
        }

        if (currentUser.role !== 'PROVIDER') {
          router.push('/');
          return;
        }

        setUser(currentUser);

        const [bookingsRes, servicesRes] = await Promise.all([
          API.get('/bookings/'),
          API.get('/services/?mine=true'),
        ]);

        setBookings(bookingsRes.data || []);
        setServices(servicesRes.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [router]);

  // Accept/reject booking functions
  const acceptBooking = async (bookingId) => {
    try {
      const res = await API.post(`/bookings/${bookingId}/accept/`);
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'ACCEPTED', accepted_at: new Date() } : b));
      setMessages(prev => [...prev, { content: 'Booking accepted', type: 'system', time: new Date() }]);
      fetchBookings(); // refresh bookings
      showToast('Booking accepted successfully', 'success');
    } catch (error) {
      showToast(error?.response?.data?.detail || 'Failed to accept booking', 'error');
    }
  };

  const rejectBooking = async (bookingId) => {
    if (!confirm('Are you sure you want to reject this booking?')) return;
    try {
      const res = await API.post(`/bookings/${bookingId}/reject/`);
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'CANCELLED' } : b));
      setMessages(prev => [...prev, { content: 'Booking rejected', type: 'system', time: new Date() }]);
      fetchBookings(); // refresh bookings
      showToast('Booking rejected', 'error');
    } catch (error) {
      showToast(error?.response?.data?.detail || 'Failed to reject booking', 'error');
    }
  };

  const fetchBookings = async () => {
    try {
      const currentUser = await getCurrentUser();
      const res = await API.get('/bookings/');
      setBookings(res.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  // Chat / messages functionality
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await API.get('/messages/');
        setMessages(res.data || []);
      } catch (error) {
        console.log('Messages fetch pending');
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [router]);

  const pendingBookings = bookings.filter((b) => b.status === 'PENDING');
  const acceptedBookings = bookings.filter((b) => b.status === 'ACCEPTED');
  const completedBookings = bookings.filter((b) => b.status === 'COMPLETED');

  const totalEarnings = completedBookings.reduce(
    (sum, b) => sum + Number(b.price || 0),
    0
  );

  const activeServices = services.filter((s) => s.is_active).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#071033] text-white">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 pt-32 text-center text-slate-400">
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#071033] text-slate-100">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Provider Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Welcome back, {user?.first_name || user?.username}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5">
            <p className="text-xs text-slate-400 mb-1">Pending Requests</p>
            <p className="text-2xl font-bold text-amber-400">{pendingBookings.length}</p>
          </div>

          <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5">
            <p className="text-xs text-slate-400 mb-1">Active Jobs</p>
            <p className="text-2xl font-bold text-blue-400">{acceptedBookings.length}</p>
          </div>

          <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5">
            <p className="text-xs text-slate-400 mb-1">Completed Jobs</p>
            <p className="text-2xl font-bold text-emerald-400">{completedBookings.length}</p>
          </div>

          <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5">
            <p className="text-xs text-slate-400 mb-1">Total Earnings</p>
            <p className="text-2xl font-bold text-white">
              ₦{totalEarnings.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          <Link
            href="/providers/services"
            className="bg-slate-900/60 border border-white/10 hover:border-blue-500/40 rounded-2xl p-5 transition group"
          >
            <h3 className="font-semibold text-white group-hover:text-blue-400 transition">
              My Services
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {activeServices} active · {services.length} total
            </p>
          </Link>

          <Link
            href="/bookings"
            className="bg-slate-900/60 border border-white/10 hover:border-blue-500/40 rounded-2xl p-5 transition group"
          >
            <h3 className="font-semibold text-white group-hover:text-blue-400 transition">
              All Bookings
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Manage requests & jobs
            </p>
          </Link>

          <Link
            href="/profile"
            className="bg-slate-900/60 border border-white/10 hover:border-blue-500/40 rounded-2xl p-5 transition group"
          >
            <h3 className="font-semibold text-white group-hover:text-blue-400 transition">
              My Profile
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Update bio & details
            </p>
          </Link>
        </div>

        {/* Pending Requests */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-white">Pending Requests</h2>
            {pendingBookings.length > 0 && (
              <Link href="/bookings" className="text-sm text-blue-400 hover:text-blue-300">
                View all →
              </Link>
            )}
          </div>

          {pendingBookings.length === 0 ? (
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-8 text-center text-slate-400 text-sm">
              No pending booking requests at the moment.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingBookings.slice(0, 3).map((booking) => (
                <div
                  key={booking.id}
                  className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-semibold text-white">
                      {booking.title || booking.service?.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {booking.scheduled_date} · {booking.scheduled_time} · ₦
                      {Number(booking.price || 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => acceptBooking(booking.id)}
                      className="bg-green-600 hover:bg-green-500 text-white font-semibold px-4 py-2 rounded-lg transition"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => rejectBooking(booking.id)}
                      className="bg-red-600 hover:bg-red-500 text-white font-semibold px-4 py-2 rounded-lg transition"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Active Jobs */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-white">Active Jobs</h2>
          </div>

          {acceptedBookings.length === 0 ? (
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-8 text-center text-slate-400 text-sm">
              No active jobs right now.
            </div>
          ) : (
            <div className="space-y-3">
              {acceptedBookings.slice(0, 3).map((booking) => (
                <div
                  key={booking.id}
                  className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-semibold text-white">
                      {booking.title || booking.service?.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {booking.scheduled_date} · {booking.address}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
                    In Progress
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

        {/* Chat Section */}
        <div className="bg-slate-950/50 border border-white/10 rounded-2xl p-6 mt-8">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            Messages
          </h3>
          <div className="space-y-3 max-h-96 overflow-y-auto" style={{ minHeight: '200px' }}>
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
                    <p className="text-sm">{msg.content}</p>
                    <p className={`text-xs mt-1 ${msg.type === 'user' ? 'text-blue-100' : 'text-slate-400'}`}>
                      {msg.time ? new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-slate-500 py-8">
                <p className="text-sm">No messages yet. Start a conversation!</p>
              </div>
            )}
          </div>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!newMessage.trim() || isSending) return;
            setIsSending(true);
            API.post('/messages/', { content: newMessage, type: 'user' })
              .then(() => {
                setNewMessage('');
                setMessages(prev => [...prev, { content: newMessage, type: 'user', time: new Date() }]);
              })
              .finally(() => setIsSending(false));
          }}>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition"
              disabled={isSending}
            />
            <button
              type="submit"
              disabled={!newMessage.trim() || isSending}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSending ? 'Sending...' : 'Send'}
            </button>
          </form>
        </div>

        {/* Toast Notification */}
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
              color: toast.type === 'error' ? 'rgba(220, 38, 38, 0.92)' : 'rgba(16, 185, 129, 0.92)',
              backgroundColor: toast.type === 'error' ? 'rgba(220, 38, 38, 0.92)' : 'rgba(16, 185, 129, 0.92)',
              border: '1px solid rgba(255,255,255,0.18)',
            }}
          >
            {toast.message}
          </div>
        )}

    </div>
  );
}