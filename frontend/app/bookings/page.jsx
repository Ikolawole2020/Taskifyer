'use client';

import React, { Suspense, useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { Colors, Spacing, Radius, getColor } from '../../components/ui/DesignSystem';
import NavbarV2 from '../../components/NavbarV2';
import { useAuth } from '../../lib/auth.client';
import API from '../../lib/api';

const formatPrice = (price) => {
  const num = Number(price ?? 0);
  return `₦${Number.isFinite(num) ? num.toLocaleString() : '0'}`;
};

const formatDate = (date) => {
  if (!date) return 'TBD';
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? String(date) : d.toLocaleDateString();
};

export { Colors, Spacing, Radius, formatPrice, formatDate };

const toPlainStyle = (value) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const clean = {};
  for (const [k, v] of Object.entries(value)) {
    if (v !== undefined && v !== null && typeof v !== 'object') {
      clean[k] = v;
    }
  }
  return clean;
};

const mergeStyles = (...values) => {
  const out = {};
  for (const val of values) {
    const plain = toPlainStyle(val);
    if (plain) Object.assign(out, plain);
  }
  return out;
};

const safeColor = (key, fallback) => {
  const val = getColor(key);
  return typeof val === 'string' && val.trim() ? val : fallback;
};

const IoniconsWeb = ({ name, size = 16, color = 'currentColor' }) => {
  const iconMap = {
    grid: 'M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z',
    clock: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 11h-5v-2h3V6h2z',
    'check-circle':
      'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-1 14-4-4 1.4-1.4L11 13.2l4.6-4.6L17 10z',
    'check-square':
      'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-9 14-4-4 1.4-1.4L10 14.2l6.6-6.6L18 9z',
    'search-outline':
      'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7 14 5 12 5 9.5S7 5 9.5 5 14 7 14 9.5 12 14 9.5 14z',
  };

  const path = iconMap[name];
  if (!path) return null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={typeof color === 'string' ? color : 'currentColor'}
      style={{ flexShrink: 0 }}
    >
      <path d={path} />
    </svg>
  );
};

const StatusPill = ({ status }) => {
  const normalized = String(status || 'UNKNOWN').toUpperCase();
  const palette = {
    PENDING: { bg: 'rgba(245, 158, 11, 0.16)', fg: '#f59e0b' },
    ACCEPTED: { bg: 'rgba(16, 185, 129, 0.16)', fg: '#10b981' },
    COMPLETED: { bg: 'rgba(139, 92, 246, 0.16)', fg: '#8b5cf6' },
  };
  const colors = palette[normalized] || { bg: 'rgba(148, 163, 184, 0.16)', fg: '#94a3b8' };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 10px',
        borderRadius: '999px',
        fontSize: '11px',
        fontWeight: 600,
        backgroundColor: colors.bg,
        color: colors.fg,
        whiteSpace: 'nowrap',
        border: `1px solid ${colors.fg}33`,
      }}
    >
      {normalized}
    </span>
  );
};

const BookingsPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const CANCEL_REASONS = [
    'Schedule conflict',
    'Provider unresponsive',
    'Found another provider',
    'Budget concerns',
    'Service no longer needed',
    'Location issue',
    'Other',
  ];

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [confirmingPay, setConfirmingPay] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [processingBooking, setProcessingBooking] = useState(null);
  const [platformAccount, setPlatformAccount] = useState(null);
  const [paymentReference, setPaymentReference] = useState('');
  const [handledPromptKey, setHandledPromptKey] = useState('');

  // Cancel reason modal state
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellingBookingId, setCancellingBookingId] = useState(null);
  const [selectedCancelReason, setSelectedCancelReason] = useState('');
  const [customCancelReason, setCustomCancelReason] = useState('');

  const openCancelModal = (bookingId) => {
    setCancellingBookingId(bookingId);
    setSelectedCancelReason('');
    setCustomCancelReason('');
    setShowCancelModal(true);
  };

  const closeCancelModal = () => {
    setShowCancelModal(false);
    setCancellingBookingId(null);
    setSelectedCancelReason('');
    setCustomCancelReason('');
  };

  const handleCancelConfirm = async () => {
    if (!cancellingBookingId) return;
    if (!selectedCancelReason || (selectedCancelReason === 'Other' && !customCancelReason.trim())) return;
    const reason = selectedCancelReason === 'Other' ? customCancelReason : selectedCancelReason;
    try {
      await API.post(`bookings/${cancellingBookingId}/cancel/`, { reason });
      await loadBookings();
      showToast('Booking cancelled successfully!', 'success');
      closeCancelModal();
    } catch (e) {
      alert(e?.response?.data?.detail || 'Failed to cancel booking');
    }
  };

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await API.get('bookings/');
      const payload = res?.data;
      const list = Array.isArray(payload)
        ? payload
        : payload?.results || payload?.bookings || [];
      setBookings(list);
      return list;
    } catch (error) {
      console.warn('Error loading bookings:', error);
      setErrorMsg('Could not load bookings. Please try again.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);


  const requestedBookingId = useMemo(() => {
    const fromQuery =
      searchParams?.get('pay') ||
      searchParams?.get('bookingId') ||
      searchParams?.get('newBooking');
    if (fromQuery) return String(fromQuery);
    if (typeof window !== 'undefined') {
      return window.sessionStorage.getItem('pendingPaymentBookingId') || '';
    }
    return '';
  }, [searchParams]);

  useEffect(() => {
    if (loading || !bookings.length) return;

    const promptKey = requestedBookingId || 'auto-unpaid';
    if (handledPromptKey === promptKey) return;

    let target = null;
    if (requestedBookingId) {
      target = bookings.find((b) => String(b.id) === String(requestedBookingId)) || null;
    } else if (searchParams?.get('checkout') === '1') {
      target =
        bookings.find((b) => {
          const isCustomer = !user || b.customer_id === user.id;
          return isCustomer && !b.customer_paid;
        }) || null;
    }

    if (target && !target.customer_paid) {
      setProcessingBooking(target);
      setShowPaymentModal(true);
      setHandledPromptKey(promptKey);
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem('pendingPaymentBookingId');
      }
    }
  }, [loading, bookings, requestedBookingId, searchParams, user, handledPromptKey]);

  const filteredBookings = bookings.filter((b) => {
    const status = String(b.status || '').toUpperCase();
    const matchesFilter =
      filter === 'all' ||
      (filter === 'pending' && status === 'PENDING') ||
      (filter === 'accepted' && status === 'ACCEPTED') ||
      (filter === 'completed' && status === 'COMPLETED');

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      String(b.service_title || '').toLowerCase().includes(q) ||
      String(b.customer_name || '').toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  const payBooking = async (booking) => {
    setProcessingBooking(booking);
    setShowPaymentModal(true);
    try {
      const res = await API.post(`/payments/initialize/${booking.id}/`);
      const d = res.data;
      setPlatformAccount(d.platform_account || d);
      setPaymentReference(d.payment_reference || d.reference || `BOOK-${booking.id}`);
    } catch (e) {
      console.warn('Could not load payment details', e);
    }
  };

  const closePaymentModal = () => {
    if (confirmingPay) return;
    setShowPaymentModal(false);
    setProcessingBooking(null);
  };

  const confirmPayment = async () => {
    if (!processingBooking || confirmingPay) return;
    setConfirmingPay(true);
    try {
      await API.post(`/payments/confirm-manual/${processingBooking.id}/`);
      alert('Payment submitted for verification.');
      await loadBookings();
      setShowPaymentModal(false);
      setProcessingBooking(null);
    } catch (e) {
      alert(e?.response?.data?.detail || 'Failed to update payment status');
    } finally {
      setConfirmingPay(false);
    }
  };

  const deleteBooking = (id) => {
    openCancelModal(id);
  };

  const viewDetails = (id) => {
    router.push(`/bookings/${id}`);
  };

  const filterTabs = [
    { key: 'all', label: 'All', icon: 'grid' },
    { key: 'pending', label: 'Pending', icon: 'clock' },
    { key: 'accepted', label: 'Accepted', icon: 'check-circle' },
    { key: 'completed', label: 'Completed', icon: 'check-square' },
  ];

  const mutedColor = safeColor('textMuted', '#94a3b8');

  return (
    <div style={toPlainStyle(styles.page)}>
      <NavbarV2
        title="Bookings"
        leftIcon={{ name: 'arrowBack' }}
        leftAction={() => router.push('/')}
      />

      <div style={toPlainStyle(styles.filtersBar)}>
        <span style={toPlainStyle(styles.filtersLabel)}>Filter</span>

        <div style={toPlainStyle(styles.tabsContainer)}>
          {filterTabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                style={mergeStyles(styles.filterBtn, active ? styles.filterBtnActive : null)}
                onClick={() => setFilter(tab.key)}
              >
                <IoniconsWeb name={tab.icon} size={15} color={active ? '#fff' : mutedColor} />
                <span style={mergeStyles(styles.filterText, active ? styles.filterTextActive : null)}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        <input
          style={toPlainStyle(styles.searchInput)}
          placeholder="Search bookings..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={toPlainStyle(styles.list)}>
        {loading ? (
          <div style={toPlainStyle(styles.emptyState)}>
            <div style={toPlainStyle(styles.loader)} />
            <span style={toPlainStyle(styles.emptySubtitle)}>Loading bookings...</span>
          </div>
        ) : errorMsg ? (
          <div style={toPlainStyle(styles.emptyState)}>
            <span style={toPlainStyle(styles.emptyTitle)}>{errorMsg}</span>
            <button type="button" style={toPlainStyle(styles.detailsBtn)} onClick={loadBookings}>
              Retry
            </button>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div style={toPlainStyle(styles.emptyState)}>
            <IoniconsWeb name="search-outline" size={48} color={mutedColor} />
            <span style={toPlainStyle(styles.emptyTitle)}>No bookings found</span>
            <span style={toPlainStyle(styles.emptySubtitle)}>
              Try adjusting filters or searching for a service.
            </span>
          </div>
        ) : (
          filteredBookings.map((item) => {
            const isCustomer = Boolean(user && item.customer_id === user.id);
            const isThisBookingPaying = confirmingPay && processingBooking?.id === item.id;

            return (
              <div style={toPlainStyle(styles.bookingCard)} key={item.id}>
                <div style={toPlainStyle(styles.header)}>
                  <div style={toPlainStyle(styles.info)}>
                    <div style={toPlainStyle(styles.serviceTitle)}>{item.service_title}</div>
                    <div style={toPlainStyle(styles.customerName)}>{item.customer_name}</div>
                  </div>
                  <StatusPill status={item.status} />
                </div>

                <div style={toPlainStyle(styles.body)}>
                  <div style={toPlainStyle(styles.dateRow)}>
                    <IoniconsWeb name="clock" size={14} color={mutedColor} />
                    <span style={toPlainStyle(styles.date)}>
                      Scheduled: {formatDate(item.scheduled_date)}
                    </span>
                  </div>
                  <div style={toPlainStyle(styles.amount)}>{formatPrice(item.price)}</div>
                </div>

                <div style={toPlainStyle(styles.actions)}>
                  {isCustomer && !item.customer_paid && (
                    <button
                      type="button"
                      style={toPlainStyle(styles.payBtn)}
                      disabled={isThisBookingPaying}
                      onClick={() => payBooking(item)}
                    >
                      {isThisBookingPaying ? 'Processing...' : `Pay ${formatPrice(item.price)}`}
                    </button>
                  )}
                  <button
                    type="button"
                    style={toPlainStyle(styles.detailsBtn)}
                    onClick={() => viewDetails(item.id)}
                  >
                    View Details
                  </button>
                  {isCustomer && (
                    <button
                      type="button"
                      style={{...toPlainStyle(styles.detailsBtn), backgroundColor: '#7f1d1d', borderColor: '#ef4444', color: '#fecaca'}}
                      onClick={() => deleteBooking(item.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {showPaymentModal && processingBooking && (
        <div style={toPlainStyle(styles.paymentModal)} onClick={closePaymentModal}>
          <div style={toPlainStyle(styles.paymentModalContent)} onClick={(e) => e.stopPropagation()}>
            <div style={toPlainStyle(styles.paymentModalTitle)}>Confirm Payment</div>
            <div style={toPlainStyle(styles.paymentModalMeta)}>
              {processingBooking.service_title || 'Service Booking'} •{' '}
              <strong>{formatPrice(processingBooking.price)}</strong>
            </div>
            <div style={{marginTop: 12, padding: 12, background: 'rgba(15,23,42,0.9)', borderRadius: 12, fontSize: 13, lineHeight: 1.6}}>
              <div><span style={{color:'#94a3b8'}}>Bank: </span>{platformAccount?.bank_name || platformAccount?.bankName || 'GTBank'}</div>
              <div><span style={{color:'#94a3b8'}}>Name: </span>{platformAccount?.account_name || platformAccount?.accountName || 'Taskify Platform'}</div>
              <div><span style={{color:'#94a3b8'}}>Number: </span><strong>{platformAccount?.account_number || platformAccount?.accountNumber || '0123456789'}</strong></div>
              <div><span style={{color:'#94a3b8'}}>Ref: </span><span style={{color:'#60a5fa', fontFamily:'monospace'}}>{paymentReference || `BOOK-${processingBooking.id}`}</span></div>
            </div>
            <div style={toPlainStyle(styles.paymentModalActions)}>
              <button
                type="button"
                style={toPlainStyle(styles.paymentModalCancel)}
                disabled={confirmingPay}
                onClick={closePaymentModal}
              >
                Cancel
              </button>
              <button
                type="button"
                style={toPlainStyle(styles.paymentModalConfirm)}
                disabled={confirmingPay}
                onClick={confirmPayment}
              >
                {confirmingPay ? 'Confirming...' : "I've sent the money"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Reason Modal */}
      {showCancelModal && (
        <div style={toPlainStyle(styles.cancelModalOverlay)} onClick={closeCancelModal}>
          <div style={toPlainStyle(styles.cancelModalCard)} onClick={(e) => e.stopPropagation()}>
            <div style={toPlainStyle(styles.cancelModalHeader)}>
              <h3 style={toPlainStyle(styles.cancelModalTitle)}>Cancel Booking</h3>
              <button type="button" style={toPlainStyle(styles.cancelModalClose)} onClick={closeCancelModal}>
                ×
              </button>
            </div>
            <p style={toPlainStyle(styles.cancelModalSubtitle)}>Please select a reason for cancellation</p>

            <div style={toPlainStyle(styles.cancelModalContent)}>
              <select
                style={toPlainStyle(styles.cancelModalSelect)}
                value={selectedCancelReason}
                onChange={(e) => setSelectedCancelReason(e.target.value)}
              >
                <option value="">Select a reason</option>
                {CANCEL_REASONS.map((reason) => (
                  <option key={reason} value={reason}>{reason}</option>
                ))}
              </select>

              {selectedCancelReason === 'Other' && (
                <textarea
                  style={toPlainStyle(styles.cancelModalTextarea)}
                  placeholder="Please specify the reason..."
                  value={customCancelReason}
                  onChange={(e) => setCustomCancelReason(e.target.value)}
                  rows={4}
                  maxLength={500}
                />
              )}
            </div>

            <div style={toPlainStyle(styles.cancelModalActions)}>
              <button
                type="button"
                style={toPlainStyle(styles.cancelModalBtnSecondary)}
                onClick={closeCancelModal}
              >
                Cancel
              </button>
              <button
                type="button"
                style={toPlainStyle(styles.cancelModalBtnPrimary)}
                onClick={handleCancelConfirm}
                disabled={!selectedCancelReason || (selectedCancelReason === 'Other' && !customCancelReason.trim())}
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const BookingsPage = () => (
  <Suspense
    fallback={
      <div style={toPlainStyle(styles.page)}>
        <div style={toPlainStyle(styles.emptyState)}>
          <div style={toPlainStyle(styles.loader)} />
          <span style={toPlainStyle(styles.emptySubtitle)}>Loading bookings...</span>
        </div>
      </div>
    }
  >
    <BookingsPageContent />
  </Suspense>
);

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#071033',
    color: '#f8fafc',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  filtersBar: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    margin: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: 16,
    border: '1px solid rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(12px)',
    overflowX: 'auto',
  },
  tabsContainer: {
    display: 'flex',
    flexDirection: 'row',
    gap: 8,
  },
  filtersLabel: {
    fontSize: 14,
    fontWeight: 700,
    marginRight: 4,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  filterBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 16px',
    borderRadius: 12,
    border: '1px solid rgba(255, 255, 255, 0.05)',
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    color: '#94a3b8',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s ease',
  },
  filterBtnActive: {
    backgroundColor: '#8b5cf6',
    borderColor: '#a78bfa',
    color: '#ffffff',
    boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
  },
  filterText: {
    fontSize: 13,
    fontWeight: 600,
  },
  filterTextActive: {
    color: '#ffffff',
  },
  searchInput: {
    flex: 1,
    minWidth: 200,
    height: 42,
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: '0 16px',
    color: '#f8fafc',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    fontSize: 14,
    outline: 'none',
  },
  list: {
    padding: '0 16px 32px',
    maxWidth: 800,
    margin: '0 auto',
  },
  bookingCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 20,
    marginBottom: 20,
    border: '1px solid rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    transition: 'transform 0.2s ease, border-color 0.2s ease',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  },
  info: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  serviceTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: '#f8fafc',
  },
  customerName: {
    fontSize: 12,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: 600,
  },
  body: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(30, 41, 59, 0.2)',
  },
  dateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  date: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: 500,
  },
  amount: {
    fontSize: 20,
    fontWeight: 800,
    color: '#10b981',
  },
  actions: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    padding: 20,
  },
  payBtn: {
    width: '100%',
    backgroundColor: '#8b5cf6',
    color: '#ffffff',
    padding: '12px',
    borderRadius: 12,
    border: 'none',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
  detailsBtn: {
    width: '100%',
    backgroundColor: 'transparent',
    color: '#8b5cf6',
    padding: '12px',
    borderRadius: 12,
    border: '2px solid #8b5cf6',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    padding: 64,
    textAlign: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: '#f8fafc',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#94a3b8',
  },
  loader: {
    width: 40,
    height: 40,
    border: '3px solid rgba(139, 92, 246, 0.1)',
    borderTop: '3px solid #8b5cf6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  paymentModal: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    zIndex: 1000,
  },
  paymentModalContent: {
    backgroundColor: '#111827',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    padding: 24,
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    textAlign: 'center',
  },
  paymentModalTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: '#f8fafc',
    marginBottom: 8,
  },
  paymentModalMeta: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 20,
  },
  paymentModalActions: {
    display: 'flex',
    gap: 10,
  },
  paymentModalCancel: {
    flex: 1,
    backgroundColor: 'transparent',
    color: '#94a3b8',
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid rgba(255, 255, 255, 0.14)',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  paymentModalConfirm: {
    flex: 1,
    backgroundColor: '#8b5cf6',
    color: '#ffffff',
    padding: '10px 12px',
    borderRadius: 10,
    border: 'none',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
  },

  // Cancel Reason Modal Styles
  cancelModalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    zIndex: 1000,
  },
  cancelModalCard: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 24,
    border: '1px solid rgba(255, 255, 255, 0.1)',
    width: '100%',
    maxWidth: 420,
    maxHeight: '85vh',
    overflow: 'auto',
  },
  cancelModalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cancelModalTitle: {
    fontSize: 20,
    fontWeight: 800,
    color: '#f8fafc',
    margin: 0,
  },
  cancelModalClose: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    fontSize: 24,
    cursor: 'pointer',
    lineHeight: 1,
    padding: 0,
  },
  cancelModalSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 20,
    lineHeight: 1.5,
  },
  cancelModalContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    marginBottom: 24,
  },
  cancelModalSelect: {
    backgroundColor: '#1e293b',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    padding: '12px 14px',
    color: '#f8fafc',
    fontSize: 14,
    cursor: 'pointer',
    outline: 'none',
  },
  cancelModalTextarea: {
    backgroundColor: '#1e293b',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    padding: 12,
    color: '#f8fafc',
    fontSize: 14,
    fontFamily: 'inherit',
    resize: 'vertical',
    minHeight: 100,
    outline: 'none',
  },
  cancelModalActions: {
    display: 'flex',
    gap: 12,
  },
  cancelModalBtnSecondary: {
    flex: 1,
    backgroundColor: '#1e293b',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#f8fafc',
    padding: '12px 16px',
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  cancelModalBtnPrimary: {
    flex: 1,
    backgroundColor: '#ef4444',
    border: 'none',
    color: '#ffffff',
    padding: '12px 16px',
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
  },
};

export default BookingsPage;
export { BookingsPage };
