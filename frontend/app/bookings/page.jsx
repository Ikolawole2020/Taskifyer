'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import API from '@/lib/api';
import { getApiErrorMessage } from '@/lib/errors';
import { getCurrentUser } from '@/lib/auth';
import NavbarV2 from '@/components/NavbarV2';
import PaymentModalV2 from '@/components/PaymentModalV2';
import ChatBox from '@/components/ChatBox';
import { cn, formatCurrency, formatDate, getStatusConfig, StatusBadge, Badge } from '@/components/ui';

export default function BookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [paymentStatuses, setPaymentStatuses] = useState({});
  const [payModal, setPayModal] = useState({ open: false, bookingId: null, amount: 0, platformAccount: null, reference: null, instructions: null });
  const [confirming, setConfirming] = useState(false);
  const [reviewingId, setReviewingId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) { router.push('/login'); return; }
        setUser(currentUser);

        const res = await API.get('/bookings/');
        setBookings(res.data || []);

        const list = res.data || [];
        const entries = await Promise.all(
          list.map((b) =>
            API.get(`/payments/status/${b.id}/`)
              .then((r) => [b.id, r.data.payment_status])
              .catch(() => [b.id, null])
          )
        );
        setPaymentStatuses(Object.fromEntries(entries));
      } catch (error) {
        console.warn('Failed to fetch bookings:', error?.response?.status);
        showToast(getApiErrorMessage(error, 'Error loading bookings. Please refresh.'), 'error');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [router]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 4000);
  };

  const handleAction = async (bookingId, action) => {
    setActionLoadingId(bookingId);
    try {
      const endpoint = action === 'confirm-completion'
        ? `/payments/confirm-completion/${bookingId}/`
        : `/bookings/${bookingId}/${action}/`;
      await API.post(endpoint);

      const successMessages = {
        accept: 'Booking accepted!',
        reject: 'Booking declined.',
        complete: 'Job marked as done — awaiting customer confirmation.',
        cancel: 'Booking cancelled successfully.',
        dispute: 'Dispute opened. Our team will review it.',
        'confirm-completion': 'Completion confirmed — provider payout released!',
      };

      const res = await API.get('/bookings/');
      setBookings(res.data || []);
      const entries = await Promise.all(
        (res.data || []).map((b) =>
          API.get(`/payments/status/${b.id}/`)
            .then((r) => [b.id, r.data.payment_status])
            .catch(() => [b.id, null])
        )
      );
      setPaymentStatuses(Object.fromEntries(entries));
      showToast(successMessages[action] || 'Done!', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error, `Failed to ${action.replace('-', ' ')} booking`), 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const startPayment = async (booking) => {
    setActionLoadingId(booking.id);
    try {
      const res = await API.post(`/payments/initialize/${booking.id}/`);
      if (res.data?.platform_account) {
        setPayModal({
          open: true,
          bookingId: booking.id,
          amount: res.data.amount,
          platformAccount: res.data.platform_account,
          reference: res.data.payment_reference,
          instructions: res.data.instructions,
        });
      }
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not start payment.'), 'error');
      setActionLoadingId(null);
    }
  };

  const handleManualPaymentConfirm = async () => {
    const { bookingId } = payModal;
    if (!bookingId) return;
    setConfirming(true);
    try {
      await API.post(`/payments/confirm-manual/${bookingId}/`);
      showToast('Payment submitted for admin verification!', 'success');
      setPayModal({ open: false, bookingId: null, amount: 0, platformAccount: null, reference: null, instructions: null });
      const res = await API.get('/bookings/');
      setBookings(res.data || []);
      const entries = await Promise.all(
        (res.data || []).map((b) =>
          API.get(`/payments/status/${b.id}/`)
            .then((r) => [b.id, r.data.payment_status])
            .catch(() => [b.id, null])
        )
      );
      setPaymentStatuses(Object.fromEntries(entries));
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to submit payment confirmation.'), 'error');
    } finally {
      setConfirming(false);
      setActionLoadingId(null);
    }
  };

  const handleSubmitReview = async (bookingId) => {
    setSubmittingReview(true);
    try {
      await API.post('/reviews/', { booking: bookingId, rating: Number(rating), comment: comment.trim() });
      showToast('Thank you! Your review has been published.', 'success');
      setReviewingId(null);
      setRating(5);
      setComment('');
      const res = await API.get('/bookings/');
      setBookings(res.data || []);
    } catch (error) {
      console.error(error);
      const message = error.response?.data?.error || 'Failed to submit review';
      showToast(message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    if (activeTab === 'ALL') return true;
    return booking.status === activeTab;
  });

  const tabs = ['ALL', 'PENDING', 'ACCEPTED', 'COMPLETED', 'CANCELLED'];

  return (
    <div className="min-h-screen bg-[var(--color-neutral-950)] text-[var(--color-text-primary)] font-sans selection:bg-[var(--color-brand-primary)]/30">
      <NavbarV2 />

      {/* Toast */}
      {toast.show && (
        <div className="fixed top-24 right-4 z-[600] animate-in slide-in-from-right-4 fade-in duration-300">
          <div
            className={cn(
              'px-4 py-3 rounded-xl border backdrop-blur-xl shadow-2xl text-sm font-medium flex items-center gap-3',
              toast.type === 'error'
                ? 'bg-[var(--color-error-light)] border-[var(--color-error)]/40 text-[var(--color-error)]'
                : 'bg-[var(--color-success-light)] border-[var(--color-success)]/40 text-[var(--color-success)]'
            )}
            role="alert"
            aria-live="polite"
          >
            <span>{toast.type === 'error' ? '⚠' : '✓'}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Background Glow */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[var(--color-brand-primary)]/10 blur-[130px] pointer-events-none rounded-full" />

      <main className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-20">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-[var(--color-surface-border)] pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--color-text-primary)]">My Bookings</h1>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">Manage your upcoming appointments and track past completed jobs.</p>
          </div>
          {user && (
            <Badge variant="primary" size="sm" className="gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--color-brand-primary)]" />
              Role: <strong className="text-[var(--color-text-primary)] capitalize">{user.role?.toLowerCase()}</strong>
            </Badge>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-[var(--color-surface-border)] scrollbar-hide">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200',
                activeTab === tab
                  ? 'bg-[var(--color-brand-primary)] text-white shadow-lg shadow-[var(--color-brand-primary)]/25'
                  : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)] border border-[var(--color-surface-border)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]'
              )}
            >
              {tab === 'ALL' ? 'All Bookings' : tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-44 bg-[var(--color-surface-secondary)] rounded-2xl border border-[var(--color-surface-border)] animate-pulse" />
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-[var(--color-surface-secondary)]/40 border border-[var(--color-surface-border)] rounded-3xl p-12 text-center backdrop-blur-xl space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[var(--color-surface-tertiary)] border border-[var(--color-surface-border)] text-[var(--color-text-muted)] flex items-center justify-center mx-auto text-2xl font-bold">📅</div>
            <div>
              <h3 className="text-lg font-bold text-[var(--color-text-primary)]">No bookings found</h3>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                {activeTab === 'ALL'
                  ? "You haven't placed or received any service bookings yet."
                  : `There are currently no bookings with status "${activeTab.toLowerCase()}".`}
              </p>
            </div>
            {user?.role === 'CUSTOMER' && (
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white px-6 py-3 rounded-xl text-sm font-semibold transition shadow-lg shadow-[var(--color-brand-primary)]/25"
              >
                Browse Services →
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="group relative bg-[var(--color-surface-secondary)]/60 border border-[var(--color-surface-border)] rounded-2xl p-6 backdrop-blur-xl transition-all duration-300 hover:border-[var(--color-brand-primary)]/30 hover:bg-[var(--color-surface-secondary)]/80 shadow-xl"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[var(--color-surface-border)]">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-brand-primary)] transition-colors">
                      {booking.title || booking.service?.title || 'Service Booking'}
                    </h2>
                    <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-2">
                      <span>🗓️ {formatDate(booking.scheduled_date)}</span>
                      <span>•</span>
                      <span>⏰ {booking.scheduled_time || 'Time TBD'}</span>
                    </p>
                  </div>
                  <StatusBadge status={booking.status} size="md" />
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 text-sm">
                  <div className="space-y-1">
                    <span className="text-xs text-[var(--color-text-muted)] font-medium uppercase tracking-wider block">Service Address</span>
                    <p className="text-[var(--color-text-secondary)] font-medium">{booking.address || 'Standard Location'}, {booking.city || 'Lagos'}</p>
                  </div>
                  <div className="space-y-1 sm:text-right">
                    <span className="text-xs text-[var(--color-text-muted)] font-medium uppercase tracking-wider block">Agreed Price</span>
                    <p className="text-lg font-bold text-[var(--color-success)]">{formatCurrency(booking.price)}</p>
                  </div>
                </div>

                {/* Customer Note */}
                {booking.customer_note && (
                  <div className="bg-[var(--color-neutral-950)]/60 border border-[var(--color-surface-border)] rounded-xl p-3.5 mb-4 text-xs text-[var(--color-text-secondary)] space-y-1">
                    <span className="font-semibold text-[var(--color-brand-primary)] block">Customer Note:</span>
                    <p className="italic">"{booking.customer_note}"</p>
                  </div>
                )}

                {/* Chat Box */}
                {booking.chat_room && (
                  <div className="my-4"><ChatBox roomId={booking.chat_room} /></div>
                )}

                {/* Customer Actions */}
                {user?.role !== 'PROVIDER' && (
                  <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[var(--color-surface-border)]">
                    {paymentStatuses[booking.id] !== 'PAID' && !['CANCELLED', 'DISPUTED'].includes(booking.status) && (
                      <Button
                        onClick={() => startPayment(booking)}
                        disabled={actionLoadingId === booking.id}
                        size="sm"
                        leftIcon="💳"
                        className="shadow-lg shadow-[var(--color-success)]/20"
                      >
                        {actionLoadingId === booking.id ? 'Opening...' : `Pay Now — ${formatCurrency(booking.price)}`}
                      </Button>
                    )}
                    {paymentStatuses[booking.id] === 'PAID' && (
                      <Badge variant="success" size="sm" dot>
                        <span>Paid (Escrow Held)</span>
                      </Badge>
                    )}

                    {booking.status === 'AWAITING_CONFIRMATION' && (
                      <Button
                        onClick={() => handleAction(booking.id, 'confirm-completion')}
                        disabled={actionLoadingId === booking.id}
                        size="sm"
                        variant="secondary"
                        leftIcon="✓"
                      >
                        Confirm Completion — Release Payment
                      </Button>
                    )}

                    {['PENDING', 'ACCEPTED'].includes(booking.status) && (
                      <Button
                        onClick={() => { if (window.confirm('Are you sure you want to cancel this booking?')) handleAction(booking.id, 'cancel'); }}
                        disabled={actionLoadingId === booking.id}
                        size="sm"
                        variant="ghost"
                        className="text-[var(--color-error)] hover:bg-[var(--color-error)]/10 border-[var(--color-error)]/20"
                      >
                        Cancel Booking
                      </Button>
                    )}

                    {!['CANCELLED', 'DISPUTED'].includes(booking.status) && (
                      <Button
                        onClick={() => handleAction(booking.id, 'dispute')}
                        disabled={actionLoadingId === booking.id}
                        size="sm"
                        variant="outline"
                        className="text-[var(--color-warning)] hover:bg-[var(--color-warning)]/10 border-[var(--color-warning)]/20"
                      >
                        Report an Issue
                      </Button>
                    )}
                  </div>
                )}

                {/* Provider Actions */}
                {user?.role === 'PROVIDER' && booking.status === 'PENDING' && (
                  <div className="flex items-center gap-3 pt-3 border-t border-[var(--color-surface-border)]">
                    <Button onClick={() => handleAction(booking.id, 'accept')} disabled={actionLoadingId === booking.id} size="sm" variant="success" leftIcon="✓">
                      {actionLoadingId === booking.id ? 'Accepting...' : 'Accept Booking'}
                    </Button>
                    <Button onClick={() => handleAction(booking.id, 'reject')} disabled={actionLoadingId === booking.id} size="sm" variant="ghost" className="text-[var(--color-error)] hover:bg-[var(--color-error)]/10 border-[var(--color-error)]/20">
                      {actionLoadingId === booking.id ? 'Rejecting...' : 'Decline'}
                    </Button>
                  </div>
                )}

                {user?.role === 'PROVIDER' && booking.status === 'ACCEPTED' && (
                  <div className="pt-3 border-t border-[var(--color-surface-border)]">
                    <Button onClick={() => handleAction(booking.id, 'complete')} disabled={actionLoadingId === booking.id} size="sm" variant="secondary" leftIcon="✓" className="shadow-lg shadow-[var(--color-brand-secondary)]/20">
                      {actionLoadingId === booking.id ? 'Updating...' : 'Mark as Completed'}
                    </Button>
                  </div>
                )}

                {/* Review Section */}
                {user?.role === 'CUSTOMER' && booking.status === 'COMPLETED' && (
                  <div className="mt-2 pt-4 border-t border-[var(--color-surface-border)]">
                    {reviewingId === booking.id ? (
                      <div className="bg-[var(--color-neutral-950)]/80 border border-[var(--color-surface-border)] rounded-2xl p-5 space-y-4">
                        <h4 className="font-bold text-[var(--color-text-primary)] text-sm">Leave a Review & Rating</h4>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-[var(--color-text-muted)]">Rating</label>
                          <div className="flex items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button key={star} type="button" onClick={() => setRating(star)} className={cn('text-2xl transition', star <= rating ? 'text-[var(--color-warning)] scale-110' : 'text-[var(--color-surface-border)]')}>★</button>
                            ))}
                            <span className="text-xs text-[var(--color-text-muted)] font-semibold ml-2">{rating} / 5 Stars</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-[var(--color-text-muted)]">Comment (optional)</label>
                          <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} className="w-full bg-[var(--color-surface-primary)] border border-[var(--color-surface-border)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-brand-primary)] transition" placeholder="How was your experience with this artisan?" />
                        </div>
                        <div className="flex items-center gap-3">
                          <Button onClick={() => handleSubmitReview(booking.id)} disabled={submittingReview} size="sm">{submittingReview ? 'Submitting...' : 'Submit Review'}</Button>
                          <Button onClick={() => { setReviewingId(null); setComment(''); setRating(5); }} variant="ghost" size="sm">Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <Button onClick={() => setReviewingId(booking.id)} variant="outline" size="sm" leftIcon="★" className="text-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)]/10 border-[var(--color-brand-primary)]/20">Leave a Review</Button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      <PaymentModalV2
        open={payModal.open}
        onClose={() => setPayModal({ open: false, bookingId: null, amount: 0, platformAccount: null, reference: null, instructions: null })}
        onConfirm={handleManualPaymentConfirm}
        amount={payModal.amount}
        loading={confirming}
        platformAccount={payModal.platformAccount}
        reference={payModal.reference}
        instructions={payModal.instructions}
      />
    </div>
  );
}