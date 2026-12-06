import React, { useEffect, useState } from 'react';
import { QrCode, CreditCard, Send, CheckCircle2, AlertCircle, Clock, RefreshCw } from 'lucide-react';
import { apiFetch } from '../utils/api';

interface SubscriptionViewProps {
  token: string | null;
  onSubscriptionActivated: () => void;
}

export function SubscriptionView({ token, onSubscriptionActivated }: SubscriptionViewProps) {
  const [statusData, setStatusData] = useState<any>(null);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('monthly');
  const [utr, setUtr] = useState('');
  const [amount, setAmount] = useState('2499');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [receiptNote, setReceiptNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchStatus = async () => {
    if (!token) return;
    try {
      const res = await apiFetch('/api/payment/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStatusData(data);
        if (data.subscription?.status === 'ACTIVE' && data.subscription?.engineerStatus === 'APPROVED') {
          onSubscriptionActivated();
        }
      }
    } catch (err) {
      console.error('Failed to fetch payment status:', err);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [token]);

  const handlePlanChange = (plan: 'monthly' | 'annual') => {
    setSelectedPlan(plan);
    setAmount(plan === 'annual' ? '24999' : '2499');
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await apiFetch('/api/payment/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          planId: selectedPlan,
          planName: selectedPlan === 'annual' ? 'Annual Enterprise Plan (365 Days)' : 'Monthly Professional Plan (30 Days)',
          amount: parseFloat(amount),
          utr,
          paymentDate,
          receiptNote,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit payment.');
      }

      setSuccessMsg('Payment details submitted successfully! Awaiting Admin verification.');
      setUtr('');
      fetchStatus();
    } catch (err: any) {
      setError(err.message || 'Error submitting payment.');
    } finally {
      setLoading(false);
    }
  };

  const subStatus = statusData?.subscription?.status || 'PENDING_PAYMENT';
  const qrUrl = statusData?.merchantUpi?.qrCodeUrl || '';
  const upiId = statusData?.merchantUpi?.upiId || 'aivantatechnologies@okhdfcbank';

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center space-y-3">
        <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center mx-auto font-bold text-xl">
          ₹
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">SiteMeasure AI — Subscription Portal</h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Unlock full access to autonomous civil measurement, drawing comparisons, and AI billing by subscribing via secure UPI payment.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold">
            {subStatus === 'ACTIVE' ? (
              <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Payment: Verified Active
              </span>
            ) : (
              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-600" /> Payment: {subStatus}
              </span>
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold">
            {statusData?.subscription?.engineerStatus === 'APPROVED' ? (
              <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Engineer Review: Approved
              </span>
            ) : statusData?.subscription?.engineerStatus === 'REJECTED' ? (
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-red-600" /> Engineer Review: Rejected
              </span>
            ) : (
              <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-indigo-600" /> Engineer Review: Pending Approval
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Step 1: Choose Plan & Scan QR */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <QrCode className="w-5 h-5 text-indigo-600" />
            1. Select Plan & Scan UPI QR Code
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handlePlanChange('monthly')}
              className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                selectedPlan === 'monthly' ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="font-bold text-sm text-slate-900">Monthly Plan</div>
              <div className="text-xs text-slate-500">30 Days Access</div>
              <div className="text-base font-extrabold text-indigo-600 mt-2">₹2,499</div>
            </button>

            <button
              type="button"
              onClick={() => handlePlanChange('annual')}
              className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                selectedPlan === 'annual' ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="font-bold text-sm text-slate-900">Annual Plan</div>
              <div className="text-xs text-slate-500">365 Days (2M Free)</div>
              <div className="text-base font-extrabold text-indigo-600 mt-2">₹24,999</div>
            </button>
          </div>

          <div className="bg-slate-50 border rounded-xl p-4 text-center space-y-3">
            <div className="w-48 h-48 mx-auto bg-white border rounded-lg p-2 flex items-center justify-center shadow-xs">
              {qrUrl ? (
                <img src={qrUrl} alt="UPI QR Code" className="max-h-full max-w-full object-contain" />
              ) : (
                <div className="text-xs text-slate-400">Loading QR...</div>
              )}
            </div>
            <div className="text-xs space-y-1">
              <p className="font-medium text-slate-600">Merchant UPI ID (VPA):</p>
              <p className="font-mono font-bold text-slate-900 bg-white px-3 py-1 rounded border inline-block">
                {upiId}
              </p>
              <p className="text-[11px] text-slate-500">Scan using Google Pay, PhonePe, Paytm, or BHIM</p>
            </div>
          </div>
        </div>

        {/* Step 2: Submit UTR */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Send className="w-5 h-5 text-indigo-600" />
            2. Submit Transaction Reference (UTR)
          </h3>

          {error && (
            <div className="bg-red-50 border border-red-200 p-3 rounded-lg text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-xs text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmitPayment} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Selected Plan Amount</label>
              <input
                type="text"
                disabled
                value={`₹ ${amount}.00`}
                className="w-full px-3 py-2 border rounded-lg bg-slate-100 font-bold text-slate-800 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">UTR / UPI Transaction Reference No. *</label>
              <input
                type="text"
                required
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="e.g. 435612890123"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Payment Date</label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Optional Note / Reference</label>
              <input
                type="text"
                value={receiptNote}
                onChange={(e) => setReceiptNote(e.target.value)}
                placeholder="e.g. Paid via Google Pay from personal account"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg shadow transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 text-sm mt-2"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Submit Payment for Verification</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
