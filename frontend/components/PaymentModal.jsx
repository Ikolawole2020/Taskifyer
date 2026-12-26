import React from 'react';
import { IoniconsWeb } from './NavbarV2';

// Web-compatible theme imports - use DesignSystem directly
import { Colors, Spacing, Radius } from '../../components/ui/DesignSystem';

const PaymentModal = ({ 
  isVisible,
  onClose,
  booking,
  onPaymentSuccess,
  onPaymentError,
  title = 'Payment',
  amount,
  showInput = false,
  placeholder = 'Enter amount',
  ...rest 
}) => {
  const [loading, setLoading] = React.useState(false);
  const [enteredAmount, setEnteredAmount] = React.useState(amount || 0);

  const handlePay = async () => {
    const amountToPay = enteredAmount || amount || 0;
    if (amountToPay <= 0) {
      onPaymentError('Invalid amount');
      return;
    }
    setLoading(true);
    try {
      // Simulate payment - in production this calls the API
      await new Promise(resolve => setTimeout(resolve, 1500));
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
          <span style={styles.headerTitle}>{title}</span>
          <button style={styles.closeBtn} onClick={onClose}>
            <IoniconsWeb name="close-outline" size={24} color={Colors.getColor('textMuted')} />
          </button>
        </div>

        {showInput && (
          <div style={styles.inputGroup}>
            <input
              style={styles.input}
              type="text"
              placeholder={placeholder}
              value={String(enteredAmount)}
              onChange={e => setEnteredAmount(e.target.value)}
              autoCapitalize="none"
            />
            <span style={styles.inputLabel}>₦</span>
          </div>
        )}

        <div style={styles.amountDisplay}>
          <span style={styles.amountLabel}>Amount to Pay</span>
          <span style={styles.amountValue}>{formatCurrency(amount || enteredAmount || 0)}</span>
        </div>

        {/* Payment method options */}
        <div style={styles.paymentMethods}>
          <div style={styles.methodOption}>
            <div style={styles.methodIcon}>
              <IoniconsWeb name="card" size={20} color={Colors.getColor('primary')} />
            </div>
            <div style={styles.methodDetails}>
              <span style={styles.methodTitle}>Card Payment</span>
              <span style={styles.methodSubtitle}>Pay with debit/credit card</span>
            </div>
          </div>

          <div style={styles.methodOption}>
            <div style={styles.methodIcon}>
              <IoniconsWeb name="bank-transfer" size={20} color={Colors.getColor('accent')} />
            </div>
            <div style={styles.methodDetails}>
              <span style={styles.methodTitle}>Bank Transfer</span>
              <span style={styles.methodSubtitle}>Direct bank transfer</span>
            </div>
          </div>
        </div>

        {loading && (
          <div style={styles.loading}>
            <span style={styles.loadingText}>Processing payment...</span>
          </div>
        )}
      </div>

      <div style={styles.footer}>
        <button style={styles.payBtn} onPress={handlePay}>
          {loading ? 'Processing…' : 'Pay Now'}
        </button>
        <button style={styles.cancelBtn} onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
};

const formatCurrency = (amount) => {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: Colors.getColor('surface'),
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginHorizontal: 20,
    marginTop: 20,
    maxWidth: 400,
    width: '100%',
  },
  content: {
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.getColor('borderLight'),
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.getColor('textPrimary'),
  },
  closeBtn: {
    padding: 8,
    color: Colors.getColor('textMuted'),
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.getColor('borderLight'),
  },
  input: {
    flex: 1,
    height: 48,
    borderColor: Colors.getColor('border'),
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    color: Colors.getColor('text'),
    backgroundColor: Colors.getColor('background'),
    fontSize: 14,
  },
  inputLabel: {
    color: Colors.getColor('textSecondary'),
    fontSize: 12,
    marginRight: 4,
  },
  amountDisplay: {
    marginBottom: 24,
  },
  amountLabel: {
    fontSize: 11,
    color: Colors.getColor('textSecondary'),
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 20,
    fontWeight: 700,
    color: Colors.getColor('primary'),
  },
  paymentMethods: {
    marginBottom: 24,
  },
  methodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: Radius.md,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: Colors.getColor('borderLight'),
    backgroundColor: Colors.getColor('surface'),
  },
  methodIcon: {
    width: 24,
    height: 24,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    backgroundColor: Colors.getColor('primaryAlpha10'),
  },
  methodDetails: {
    flex: 1,
  },
  methodTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: Colors.getColor('text'),
  },
  methodSubtitle: {
    fontSize: 10,
    color: Colors.getColor('textSecondary'),
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  loadingText: {
    color: Colors.getColor('textSecondary'),
    fontSize: 12,
  },
  footer: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.getColor('borderLight'),
    backgroundColor: Colors.getColor('surface'),
  },
  payBtn: {
    width: '100%',
    backgroundColor: Colors.getColor('primary'),
    borderColor: Colors.getColor('primary'),
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  payBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  cancelBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.getColor('border'),
  },
  cancelBtnText: {
    color: Colors.getColor('textSecondary'),
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
};

export default PaymentModal;
export { PaymentModal };