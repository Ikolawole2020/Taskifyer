'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '@/lib/api';
import Navbar from '@/components/Navbar';

export default function AdminPage() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [checking, setChecking] = useState(true);

  const [bankName, setBankName] = useState('Guaranty Trust Bank');
  const [accountNumber, setAccountNumber] = useState('0123456789');
  const [accountName, setAccountName] = useState('Taskify Platform');
  const [saving, setSaving] = useState(false);

  const [pendingPayments, setPendingPayments] = useState([]);
  const [pendingDisbursals, setPendingDisbursals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const flag = typeof window !== 'undefined' && localStorage.getItem('bnf_admin') === 'true';
    setAllowed(!!flag);
    setChecking(false);
    if (flag) {
      loadAccount();
      loadPending();
    }
  }, []);

  const loadAccount = () => {
    try {
      const saved = localStorage.getItem('platform_payment_account');
      if (saved) {
        const d = JSON.parse(saved);
        if (d.bankName) setBankName(d.bankName);
        if (d.accountNumber) setAccountNumber(d.accountNumber);
        if (d.accountName) setAccountName(d.accountName);
      }
    } catch {}
  };

  const saveAccount = async () => {
    setSaving(true);
    try {
      localStorage.setItem(
        'platform_payment_account',
        JSON.stringify({ bankName, accountNumber, accountName })
      );
      await API.post('/payments/platform-account/', { bankName, accountNumber, accountName }).catch(() => {});
      setMsg('Payment details saved.');
    } catch {
      setMsg('Saved locally.');
    } finally {
      setSaving(false);
    }
  };

  const loadPending = async () => {
    setLoading(true);
    try {
      const [p, d] = await Promise.all([
        API.get('/admin/pending-payments/').catch(() => ({ data: [] })),
        API.get('/admin/pending-disbursals/').catch(() => ({ data: [] })),
      ]);
      setPendingPayments(p.data || []);
      setPendingDisbursals(d.data || []);
    } catch {}
    setLoading(false);
  };

  const confirmPayment = async (id) => {
    try {
      await API.post(`/admin/confirm-payment/${id}/`);
      setMsg('Payment confirmed.');
      loadPending();
    } catch {
      setMsg('Failed to confirm.');
    }
  };

  const markDisbursed = async (id) => {
    try {
      await API.post(`/admin/mark-disbursed/${id}/`);
      setMsg('Marked as disbursed.');
      loadPending();
    } catch {
      setMsg('Failed.');
    }
  };

  const formatPrice = (n) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(n) || 0);

  if (checking) return <div className="min-h-screen bg-[#071033] flex items-center justify-center text-slate-300">Loading…</div>;

  if (!allowed) {
    return (
      <div className="min-h-screen bg-[#071033] text-slate-100 flex flex-col items-center justify-center">
        <p className="mb-4">Admin access required.</p>
        <button onClick={() => router.push('/login')} className="text-blue-400">Go to Login</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#071033] text-slate-100">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 pt-28 pb-20">
        <h1 className="text-2xl font-bold mb-6">Admin Panel</h1>
        {msg && <div className="mb-4 text-sm text-emerald-400">{msg}</div>}

        <section className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 mb-8">
          <h2 className="font-semibold mb-4">Platform Payment Account</h2>
          <label className="block text-sm text-slate-400 mb-1">Bank Name</label>
          <input className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 mb-3" value={bankName} onChange={(e) => setBankName(e.target.value)} />
          <label className="block text-sm text-slate-400 mb-1">Account Number</label>
          <input className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 mb-3" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
          <label className="block text-sm text-slate-400 mb-1">Account Name</label>
          <input className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 mb-4" value={accountName} onChange={(e) => setAccountName(e.target.value)} />
          <button onClick={saveAccount} disabled={saving} className="px-5 py-2.5 bg-blue-600 rounded-lg font-semibold disabled:opacity-60">
            {saving ? 'Saving…' : 'Save Details'}
          </button>
        </section>

        <section className="mb-8">
          <h2 className="font-semibold mb-3">Pending Payment Confirmations</h2>
          {loading ? <p className="text-slate-400">Loading…</p> : pendingPayments.length === 0 ? (
            <p className="text-slate-500 text-sm">No pending payments</p>
          ) : (
            pendingPayments.map((p) => (
              <div key={p.id} className="bg-slate-900/60 border border-white/10 rounded-xl p-4 mb-3 flex justify-between items-center">
                <div>
                  <div className="font-medium">Booking #{p.id} — {formatPrice(p.price)}</div>
                  <div className="text-xs text-slate-400">{p.customer_name || 'Customer'}</div>
                </div>
                <button onClick={() => confirmPayment(p.id)} className="px-3 py-1.5 bg-emerald-600 rounded-lg text-sm">Confirm</button>
              </div>
            ))
          )}
        </section>

        <section>
          <h2 className="font-semibold mb-3">Pending Disbursals</h2>
          {pendingDisbursals.length === 0 ? (
            <p className="text-slate-500 text-sm">No pending disbursals</p>
          ) : (
            pendingDisbursals.map((d) => (
              <div key={d.id} className="bg-slate-900/60 border border-white/10 rounded-xl p-4 mb-3 flex justify-between items-center">
                <div>
                  <div className="font-medium">Booking #{d.id} — {formatPrice(d.price)}</div>
                  <div className="text-xs text-slate-400">Provider: {d.provider_name || '—'} | Acc: {d.provider_account || 'Not set'}</div>
                </div>
                <button onClick={() => markDisbursed(d.id)} className="px-3 py-1.5 bg-emerald-600 rounded-lg text-sm">Mark Disbursed</button>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
