import React from 'react';
import { IoniconsWeb } from './NavbarV2';

// Web-compatible theme imports
import { Colors, Spacing, Radius } from '../../components/ui/DesignSystem';

const PaymentModalV2 = ({ 
  isVisible,
  onClose,
  booking,
  onPaymentSuccess,
  onPaymentError,
  title = 'Payment Confirmation',
  amount,
  showDetails = true,
  ...rest 
}) => {
  const [loading, setLoading] = React.useState(false);
  const [selectedMethod, setSelectedMethod] = React.useState('card');

  const paymentMethods = [
    { id: 'card', label: 'Card', icon: 'credit-card', color: Colors.getColor('primary') },
    { id: 'bank', label: 'Bank Transfer', icon: 'bank', color: Colors.getColor('accent') },
    { id: 'wallet', label: 'Wallet', icon: 'wallet', color: Colors.getColor('emerald') },
  ];

  const handlePay = async () => {
    const amountToPay = amount || 0;
    if (amountToPay <= 0) {
      onPaymentError('Invalid amount');
      return;
    }
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1200));
      setLoading(false);
      onPaymentSuccess(amountToPay);
      onClose();
    } catch (error) {
      setLoading(false);
      onPaymentError(error.message || 'Payment failed');
    }
  };

  return (
    <div style={styles.modal} {...rest}>
      <div style={styles.overlay} onClick={onClose} />
      <div style={styles.content}>
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <IoniconsWeb name="logo-payment" size={28} color={Colors.getColor('primary')} />
          </div>
          <div style={styles.headerRight}>
            <button style={styles.closeBtn} onClick={onClose}>
              <IoniconsWeb name="close-outline" size={20} color={Colors.getColor('textMuted')} />
            </button>
          </div>
        </div>

        <div style={styles.body}>
          <div style={styles.titleSection}>
            <span style={styles.modalTitle}>{title}</span>
            {showDetails && amount && (
              <span style={styles.amount}>₦{amount.toLocaleString()}</span>
            )}
          </div>

          {showDetails && (
            <div style={styles.detailsSection}>
              <span style={styles.detailsLabel}>Booking Details</span>
              <div style={styles.detailsGrid}>
                <div style={styles.detailItem}>
                  <span style={styles.detailLabel}>Service</span>
                  <span style={styles.detailValue}>{booking?.service_title || 'Service'}</span>
                </div>
                <div style={styles.detailItem}>
                  <span style={styles.detailLabel}>Provider</span>
                  <span style={styles.detailValue}>{booking?.provider_name || 'Provider'}</span>
                </div>
                <div style={styles.detailItem}>
                  <span style={styles.detailLabel}>Amount</span>
                  <span style={styles.detailValue}>₦{amount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          <div style={styles.methodsSection}>
            <span style={styles.methodsLabel}>Payment Method</span>
            <div style={styles.methodsGrid}>
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  style={[
                    styles.methodItem,
                    selectedMethod === method.id && styles.methodItemActive,
                  ]}
                  onPress={() => setSelectedMethod(method.id)}
                >
                  <span style={styles.methodIconContainer}>
                    <IoniconsWeb name={method.icon} size={18} color={method.color} />
                  </span>
                  <span style={styles.methodLabel}>{method.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading && (
          <div style={styles.loadingOverlay}>
            <span style={styles.loadingText}>Processing payment…</span>
          </div>
        )}

        <div style={styles.footer}>
          <button style={styles.payBtn} onPress={handlePay}>
            {loading ? 'Processing…' : 'Confirm Payment'}
          </button>
          <button style={styles.cancelBtn} onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: Colors.getColor('surface'),
    borderRadius: Radius.lg,
    overflow: 'hidden',
    maxWidth: '100%',
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.getColor('borderLight'),
    backgroundColor: Colors.getColor('surface'),
  },
  headerLeft: {},
  headerRight: {},
  body: {
    padding: 24,
  },
  titleSection: {
    marginBottom: 24,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.getColor('borderLight'),
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 800,
    color: Colors.getColor('textPrimary'),
    textAlign: 'center',
  },
  amount: {
    fontSize: 16,
    color: Colors.getColor('primary'),
    fontWeight: 600,
    marginTop: 4,
    textAlign: 'center',
  },
  detailsSection: {
    padding: 16,
    backgroundColor: Colors.getColor('surface'),
  },
  detailsLabel: {
    fontSize: 10,
    color: Colors.getColor('textSecondary'),
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    color: Colors.getColor('textMuted'),
  },
  detailValue: {
    fontSize: 12,
    color: Colors.getColor('textPrimary'),
    fontWeight: 500,
  },
  methodsSection: {
    marginBottom: 24,
  },
  methodsLabel: {
    fontSize: 11,
    color: Colors.getColor('textSecondary'),
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  methodsGrid: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  methodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.getColor('borderLight'),
    backgroundColor: Colors.getColor('surface'),
    minHeight: 48,
  },
  methodItemActive: {
    backgroundColor: Colors.getColor('primaryAlpha10'),
    borderColor: Colors.getColor('primary'),
  },
  methodIconContainer: {
    width: 32,
    height: 32,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    backgroundColor: Colors.getColor('primaryAlpha10'),
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.getColor('borderLight'),
    backgroundColor: Colors.getColor('surface'),
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 16,
  },
  payBtn: {
    backgroundColor: Colors.getColor('primary'),
    borderColor: Colors.getColor('primary'),
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  payBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  cancelBtn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.getColor('border'),
  },
  cancelBtnText: {
    color: Colors.getColor('textSecondary'),
    fontSize: 12,
    fontWeight: '600',
  },
};

export default PaymentModalV2;
export { PaymentModalV2 };