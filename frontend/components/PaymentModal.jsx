'use client';

import { useEffect, useState } from 'react';

export default function PaymentModal({ 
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

  useEffect(() => {
    if (!open) return;
    
    // Use platform account from API if provided, otherwise try localStorage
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

  if (!open) return null;

  const formatPrice = (n) => {
    const num = Number(n) || 0;
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-md bg-[#0b1229] border border-white/10 rounded-2xl p-6 text-slate-100 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1 bg-slate-600 rounded-full mx-auto mb-4" />
        <h2 className="text-xl font-bold text-center">Make Payment</h2>
        <p className="text-sm text-slate-400 text-center mt-2 mb-5">Transfer the exact amount to the account below, then confirm.</p>
        <div className="bg-slate-900/70 rounded-xl p-4 text-center mb-4">
          <div className="text-xs tracking-wider text-slate-400">AMOUNT TO PAY</div>
          <div className="text-3xl font-extrabold text-blue-400 mt-1">{formatPrice(amount)}</div>
        </div>
        <div className="bg-slate-900/70 rounded-xl p-4 space-y-3 mb-4 text-sm">
          <div className="flex justify-between"><span className="text-slate-400">Bank</span><span className="font-semibold">{bankName}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Account Number</span><span className="font-mono font-semibold">{accountNumber}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Account Name</span><span className="font-semibold">{accountName}</span></div>
        </div>
        {reference && (
          <div className="bg-slate-900/70 rounded-xl p-3 mb-4 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">Reference</span><span className="font-mono font-semibold">{reference}</span></div>
          </div>
        )}
        {instructions && (
          <p className="text-xs text-slate-500 text-center mb-5">{instructions}</p>
        )}
        <button onClick={onConfirm} disabled={loading} className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 font-semibold">
          {loading ? 'Submitting…' : 'I Have Sent the Money'}
        </button>
        <button onClick={onClose} className="w-full py-2 mt-2 text-slate-400 text-sm">Cancel</button>
      </div>
    </div>
  );
}
