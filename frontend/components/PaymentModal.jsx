import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ActivityIndicator, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors, Spacing, Radius, actionButtonStyles } from '../constants/theme';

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
    <Modal
      visible={isVisible}
      transparent={false}
      animationType="fade"
      onRequestClose={onClose}
      {...rest}
    >
      <View style={styles.overlay} />
      <View style={styles.modal}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close-outline" size={24} color={Colors.getColor('textMuted')} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {showInput && (
            <View style={styles.inputGroup}>
              <TextInput
                style={styles.input}
                placeholder={placeholder}
                keyboardType="numeric"
                value={String(enteredAmount)}
                onChangeText={setEnteredAmount}
                autoCapitalize="none"
              />
              <Text style={styles.inputLabel}>₦</Text>
            </View>
          )}

          <View style={styles.amountDisplay}>
            <Text style={styles.amountLabel}>Amount to Pay</Text>
            <Text style={styles.amountValue}>{formatCurrency(amount || enteredAmount || 0)}</Text>
          </View>

          {/* Payment method options */}
          <View style={styles.paymentMethods}>
            <View style={styles.methodOption}>
              <View style={styles.methodIcon}>
                <Ionicons name="card" size={20} color={Colors.getColor('primary')} />
              </View>
              <View style={styles.methodDetails}>
                <Text style={styles.methodTitle}>Card Payment</Text>
                <Text style={styles.methodSubtitle}>Pay with debit/credit card</Text>
              </View>
            </View>

            <View style={styles.methodOption}>
              <View style={styles.methodIcon}>
                <Ionicons name="bank-transfer" size={20} color={Colors.getColor('accent')} />
              </View>
              <View style={styles.methodDetails}>
                <Text style={styles.methodTitle}>Bank Transfer</Text>
                <Text style={styles.methodSubtitle}>Direct bank transfer</Text>
              </View>
            </View>
          </View>

          {loading && (
            <View style={styles.loading}>
              <ActivityIndicator size="small" color={Colors.getColor('primary')} />
              <Text style={styles.loadingText}>Processing payment...</Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.payBtn} onPress={handlePay}>
            <Text style={styles.payBtnText}>
              {loading ? 'Processing…' : 'Pay Now'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const formatCurrency = (amount) => {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
    backgroundColor: Colors.getColor('surface'),
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginHorizontal: 20,
    marginTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.getColor('borderLight'),
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.getColor('textPrimary'),
  },
  closeBtn: {
    padding: Spacing.sm,
  },
  content: {
    padding: Spacing.lg,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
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
    marginBottom: Spacing.lg,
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
    marginBottom: Spacing.lg,
  },
  methodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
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
    marginTop: Spacing.md,
  },
  loadingText: {
    color: Colors.getColor('textSecondary'),
    fontSize: 12,
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.getColor('borderLight'),
    backgroundColor: Colors.getColor('surface'),
  },
  payBtn: {
    width: '100%',
    backgroundColor: actionButtonStyles.accept.background,
    borderColor: actionButtonStyles.accept.borderColor,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  payBtnText: {
    color: actionButtonStyles.accept.color,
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
});

export default PaymentModal;
export { PaymentModal };