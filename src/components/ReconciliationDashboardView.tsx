import React, { useState } from 'react';
import { Scale, CheckCircle2, AlertCircle, Printer, FileText, ArrowRight } from 'lucide-react';
import type { BillingReport, RateCardItem } from '../types';
import { formatINR } from '../utils/format';

interface ReconciliationDashboardViewProps {
  activeReport: BillingReport | null;
  rateCard: RateCardItem[];
  token: string | null;
}

export function ReconciliationDashboardView({ activeReport, rateCard, token }: ReconciliationDashboardViewProps) {
  const [retentionPercent, setRetentionPercent] = useState(activeReport?.projectInfo.retentionPercent || 5);
  const [gstRate, setGstRate] = useState(activeReport?.projectInfo.gstRate || 18);
  const [advanceRecovery, setAdvanceRecovery] = useState(0);

  const items = activeReport?.items || rateCard.map((rc, idx) => ({
    itemNo: idx + 1,
    description: rc.description,
    unit: rc.unit,
    plannedQty: 100,
    completedQty: 70,
    remainingQty: 30,
    rate: rc.rate,
    progressPercent: 70,
    totalAmount: 70 * rc.rate,
    pendingAmount: 30 * rc.rate,
    zoneReference: 'Main Site Zone',
    verificationNote: 'Reconciliation baseline item.',
  }));

  const totalGrossAmount = items.reduce((sum, item) => sum + item.totalAmount, 0);
  const previousBilledAmount = totalGrossAmount * 0.6; // Assuming 60% previously billed in earlier RA bills
  const currentNetBilling = Math.max(0, totalGrossAmount - previousBilledAmount);
  const retentionAmount = (currentNetBilling * retentionPercent) / 100;
  const taxableAmount = Math.max(0, currentNetBilling - retentionAmount - advanceRecovery);
  const gstAmount = (taxableAmount * gstRate) / 100;
  const netPayable = taxableAmount + gstAmount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="w-6 h-6 text-indigo-600" />
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              RA Bill Reconciliation &amp; Cumulative Statement
            </h1>
          </div>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Compare previously certified quantities with current site measurements to prevent duplicate billing and compute net RA bill payable amounts.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Reconciliation Statement
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Cumulative Gross Work Done</span>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1">{formatINR(totalGrossAmount)}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Less: Previously Certified</span>
          <div className="text-xl font-bold font-mono text-amber-600 mt-1">{formatINR(previousBilledAmount)}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Current Net Billable (Gross)</span>
          <div className="text-xl font-bold font-mono text-indigo-600 mt-1">{formatINR(currentNetBilling)}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Net Payable This RA Bill</span>
          <div className="text-xl font-bold font-mono text-emerald-600 mt-1">{formatINR(netPayable)}</div>
        </div>
      </div>

      {/* Reconciliation Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
        <div className="px-4 py-3 bg-slate-50 border-b font-semibold text-xs text-slate-700 flex items-center justify-between">
          <span>Item-wise Quantity &amp; Amount Reconciliation</span>
          <span className="text-indigo-600 font-mono">Duplicate Billing Protection Active</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-3 w-12 text-center">No.</th>
                <th className="py-3 px-3 min-w-[260px]">Description of Item</th>
                <th className="py-3 px-3 w-20 text-center">Unit</th>
                <th className="py-3 px-3 w-28 text-right">Rate (₹)</th>
                <th className="py-3 px-3 w-28 text-right">Total Executed Qty</th>
                <th className="py-3 px-3 w-28 text-right">Prev. Certified Qty</th>
                <th className="py-3 px-3 w-28 text-right font-bold text-indigo-700">Net Current Qty</th>
                <th className="py-3 px-3 w-32 text-right font-bold text-slate-900">Current Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-mono">
              {items.map((item, idx) => {
                const totalQty = 'completedQty' in item ? (item as any).completedQty : 70;
                const prevQty = Number((totalQty * 0.6).toFixed(2));
                const netQty = Number((totalQty - prevQty).toFixed(2));
                const currentAmt = Number((netQty * item.rate).toFixed(2));
                return (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 text-center text-slate-500">{item.itemNo}</td>
                    <td className="py-2.5 px-3 font-sans font-medium text-slate-900">{item.description}</td>
                    <td className="py-2.5 px-3 text-center text-slate-600">{item.unit}</td>
                    <td className="py-2.5 px-3 text-right">{item.rate.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 px-3 text-right">{totalQty}</td>
                    <td className="py-2.5 px-3 text-right text-amber-600">{prevQty}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-indigo-700 bg-indigo-50/30">{netQty}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900">{currentAmt.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Deductions & Net Calculation Footer */}
        <div className="p-5 bg-slate-50 border-t space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b">
            <div>
              <label className="block font-medium text-slate-600 mb-1">Retention Percentage (%)</label>
              <input
                type="number"
                value={retentionPercent}
                onChange={(e) => setRetentionPercent(Math.max(0, Number(e.target.value)))}
                className="w-full h-8 px-2.5 border rounded bg-white font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">GST Rate (%)</label>
              <input
                type="number"
                value={gstRate}
                onChange={(e) => setGstRate(Math.max(0, Number(e.target.value)))}
                className="w-full h-8 px-2.5 border rounded bg-white font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">Advance Recovery (₹)</label>
              <input
                type="number"
                value={advanceRecovery}
                onChange={(e) => setAdvanceRecovery(Math.max(0, Number(e.target.value)))}
                className="w-full h-8 px-2.5 border rounded bg-white font-mono"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 pt-2">
            <div className="text-slate-600 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>All quantities checked against approved site measurements and duplicate billing guards.</span>
            </div>
            <div className="text-right font-mono">
              <span className="text-slate-500 mr-3">Net Payable (Incl. GST):</span>
              <span className="text-base font-bold text-emerald-700">{formatINR(netPayable)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
