'use client';

import { useEffect, useState } from 'react';
import { cn, formatCurrency } from './ui/DesignSystem';
import Button from './ui/Button';
import Card from './ui/Card';
import Badge from './ui/Badge';

export default function PaymentModalV2({
  open,
  onClose,
  onConfirm,
  amount,
  loading = false,
  platformAccount = null,
  reference = null,
  instructions = null,
}) {
  const [bankName, setBankName] = useState('Guaranty Trust Bank');
  const [accountNumber, setAccountNumber] = useState('0123456789');
  const [accountName, setAccountName] = useState('Taskify Platform');
  const [copiedField, setCopiedField] = useState(null);
  
  useEffect(() => {
    if (!open) return;
    
    if (platformAccount) {
      setBankName(platformAccount.bank_name || 'Guaranty Trust Bank');
      setAccountNumber(platformAccount.account_number || '0123456789');
      setAccountName(platformAccount.account_name || 'Taskify Platform');
    } else {
      try {
        const saved = localStorage.getItem('platform_payment_account');
        if (saved) {
          const data = JSON.parse(saved);
          if (data.bankName) setBankName(data.bankName);
          if (data.accountNumber) setAccountNumber(data.accountNumber);
          if (data.accountName) setAccountName(data.accountName);
        }
      } catch {}
    }
  }, [open, platformAccount]);
  
  const copyToClipboard = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };
  
  if (!open) return null;
  
  const accountDetails = [
    { label: 'Bank', value: bankName, field: 'bank', icon: '🏦' },
    { label: 'Account Number', value: accountNumber, field: 'account', icon: '🔢', mono: true },
    { label: 'Account Name', value: accountName, field: 'name', icon: '👤' },
  ];
  
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--color-overlay-modal)] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div
        className="w-full max-w-md bg-[var(--color-surface-secondary)] border border-[var(--color-surface-border)] rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--color-surface-border)]">
          <div>
            <h2 id="payment-modal-title" className="text-xl font-bold text-[var(--color-text-primary)]">
              Make Payment
            </h2>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">
              Transfer the exact amount to the account below
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] transition-colors"
            aria-label="Close payment modal"
          >
            ✕
          </button>
        </div>
        
        {/* Amount Card */}
        <div className="p-6 border-b border-[var(--color-surface-border)]">
          <Card variant="gradient" padding="lg" className="text-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand-primary)] mb-2">
              Amount to Pay
            </div>
            <div className="text-4xl font-extrabold text-[var(--color-text-primary)]">
              {formatCurrency(amount)}
            </div>
            <p className="text-sm text-[var(--color-text-muted)] mt-2">
              Platform fee (10%) included
            </p>
          </Card>
        </div>
        
        {/* Account Details */}
        <div className="p-6 border-b border-[var(--color-surface-border)]">
          <h3 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-4">Platform Account Details</h3>
          
          <div className="space-y-3">
            {accountDetails.map(({ label, value, field, icon, mono }) => (
              <div key={field} className="flex items-center gap-4 p-4 bg-[var(--color-surface-primary)] border border-[var(--color-surface-border)] rounded-2xl">
                <span className="text-2xl" aria-hidden="true">{icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">{label}</p>
                  <p className={cn('font-semibold text-[var(--color-text-primary)] truncate', mono && 'font-mono')}>
                    {value}
                  </p>
                </div>
                <button
                  onClick={() => copyToClipboard(value, field)}
                  className={cn(
                    'p-2 rounded-xl transition-all duration-200 flex-shrink-0',
                    copiedField === field
                      ? 'bg-[var(--color-success)]/20 text-[var(--color-success)]'
                      : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)]'
                  )}
                  aria-label={copiedField === field ? `Copied ${label}!` : `Copy ${label}`}
                >
                  {copiedField === field ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
        
        {/* Reference */}
        {reference && (
          <div className="p-6 border-b border-[var(--color-surface-border)]">
            <div className="flex items-center gap-4 p-4 bg-[var(--color-brand-primary)]/10 border border-[var(--color-brand-primary)]/20 rounded-2xl">
              <span className="text-2xl" aria-hidden="true">🔖</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-brand-primary)]">Payment Reference</p>
                <p className="font-mono font-semibold text-[var(--color-text-primary)] truncate">{reference}</p>
              </div>
              <button
                onClick={() => copyToClipboard(reference, 'reference')}
                className="p-2 rounded-xl text-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)]/20 transition-colors"
                aria-label="Copy reference"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
              </button>
            </div>
          </div>
        )}
        
        {/* Instructions */}
        {instructions && (
          <div className="p-6 border-b border-[var(--color-surface-border)]">
            <div className="flex items-start gap-3 p-4 bg-[var(--color-surface-primary)] border border-[var(--color-surface-border)] rounded-2xl">
              <span className="text-[var(--color-brand-primary)] flex-shrink-0 mt-0.5">ℹ️</span>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{instructions}</p>
            </div>
          </div>
        )}
        
        {/* Steps */}
        <div className="p-6">
          <h3 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-4">How to Pay</h3>
          <div className="space-y-3">
            {[
              'Open your banking app or visit your bank',
              `Transfer ₦${Number(amount).toLocaleString()} to the account above`,
              'Use the payment reference provided',
              'Return here and tap "I Have Sent the Money"',
            ].map((step, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--color-brand-primary)]/15 border border-[var(--color-brand-primary)]/30 flex items-center justify-center text-xs font-bold text-[var(--color-brand-primary)]">
                  {index + 1}
                </div>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed mt-0.5">{step}</p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Actions */}
        <div className="p-6 border-t border-[var(--color-surface-border)] bg-[var(--color-surface-tertiary)]/30 space-y-3">
          <Button
            onClick={onConfirm}
            disabled={loading}
            loading={loading}
            fullWidth
            size="lg"
            variant="primary"
            className="shadow-lg shadow-[var(--color-brand-primary)]/25"
          >
            I Have Sent the Money
          </Button>
          <Button
            onClick={onClose}
            disabled={loading}
            fullWidth
            size="md"
            variant="ghost"
          >
            Cancel
          </Button>
        </div>
        
        {/* Security Notice */}
        <div className="px-6 pb-6">
          <p className="text-center text-xs text-[var(--color-text-muted)]">
            🔒 Your payment is held securely in escrow. Funds are only released to the provider after you confirm the job is complete.
          </p>
        </div>
      </div>
    </div>
  );
}