import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ActivityIndicator, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors, Spacing, Radius, actionButtonStyles } from '../constants/theme';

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
          <View style={styles.headerLeft}>
            <Ionicons name="logo-payment" size={28} color={Colors.getColor('primary')} />
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close-outline" size={20} color={Colors.getColor('textMuted')} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.titleSection}>
            <Text style={styles.modalTitle}>{title}</Text>
            {showDetails && amount && (
              <Text style={styles.amount}>₦{amount.toLocaleString()}</Text>
            )}
          </View>

          {showDetails && (
            <View style={styles.detailsSection}>
              <Text style={styles.detailsLabel}>Booking Details</Text>
              <View style={styles.detailsGrid}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Service</Text>
                  <Text style={styles.detailValue}>{booking?.service_title || 'Service'}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Provider</Text>
                  <Text style={styles.detailValue}>{booking?.provider_name || 'Provider'}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Amount</Text>
                  <Text style={styles.detailValue}>₦{amount.toLocaleString()}</Text>
                </View>
              </View>
            </View>
          )}

          <View style={styles.methodsSection}>
            <Text style={styles.methodsLabel}>Payment Method</Text>
            <View style={styles.methodsGrid}>
              {paymentMethods.map((method) => (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.methodItem,
                    selectedMethod === method.id && styles.methodItemActive,
                  ]}
                  onPress={() => setSelectedMethod(method.id)}
                >
                  <View style={styles.methodIconContainer}>
                    <Ionicons
                      name={method.icon}
                      size={18}
                      color={method.color}
                    />
                  </View>
                  <Text style={styles.methodLabel}>{method.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={Colors.getColor('primary')} />
            <Text style={styles.loadingText}>Processing payment…</Text>
          </View>
        )}

        <View style={styles.footer}>
          <TouchableOpacity style={styles.payBtn} onPress={handlePay}>
            <Text style={styles.payBtnText}>
              {loading ? 'Processing…' : 'Confirm Payment'}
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

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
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
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.getColor('borderLight'),
    backgroundColor: Colors.getColor('surface'),
  },
  headerLeft: {},
  headerRight: {},
  titleSection: {
    marginBottom: Spacing.lg,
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
    padding: Spacing.md,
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
    gap: Spacing.md,
    marginBottom: Spacing.md,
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
    marginBottom: Spacing.lg,
  },
  methodsLabel: {
    fontSize: 11,
    color: Colors.getColor('textSecondary'),
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  methodsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  methodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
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
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.getColor('borderLight'),
    backgroundColor: Colors.getColor('surface'),
    display: 'flex',
    justifyContent: 'flex-end',
    gap: Spacing.md,
  },
  payBtn: {
    backgroundColor: actionButtonStyles.accept.background,
    borderColor: actionButtonStyles.accept.borderColor,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  payBtnText: {
    color: actionButtonStyles.accept.color,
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
});

export default PaymentModalV2;
export { PaymentModalV2 };