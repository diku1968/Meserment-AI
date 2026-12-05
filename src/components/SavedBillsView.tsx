import React from 'react';
import { Trash2, ArrowUpRight, FileText } from 'lucide-react';
import type { BillingReport } from '../types';
import { formatINR, formatIndianCompact, formatQty } from '../utils/format';

interface SavedBillsViewProps {
  history: BillingReport[];
  activeReportId: string | null;
  onSelectReport: (report: BillingReport) => void;
  onDeleteReport: (id: string) => void;
  onStartNew: () => void;
}

export function SavedBillsView({
  history,
  activeReportId,
  onSelectReport,
  onDeleteReport,
  onStartNew,
}: SavedBillsViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Saved Measurement Bills
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Locally archived RA bills and site inspection snapshots stored in this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNew}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          New Site Measurement
        </button>
      </div>

      {history.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg px-8 py-14 text-center max-w-xl mx-auto">
          <div className="w-11 h-11 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mx-auto mb-3">
            <FileText className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-slate-900 mb-1">No Saved RA Bills Yet</h2>
          <p className="text-xs text-slate-500 mb-5">
            Every measurement bill you generate is automatically archived here for quick reference and printing.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
          >
            Create First Measurement
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Bill No. &amp; Date</th>
                  <th className="py-3 px-4">Project &amp; Client</th>
                  <th className="py-3 px-4 text-right">Area (sq.ft)</th>
                  <th className="py-3 px-4 text-right">Progress</th>
                  <th className="py-3 px-4 text-right">Net Payable (₹)</th>
                  <th className="py-3 px-4 text-right w-32">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {history.map((item) => {
                  const isActive = item.id === activeReportId;
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        isActive ? 'bg-blue-50/40' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <p className="font-mono text-xs font-semibold text-slate-900">
                          {item.projectInfo.billNumber}
                        </p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                          {item.projectInfo.billDate}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{item.projectInfo.projectName}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.projectInfo.clientName} · {item.projectInfo.siteLocation}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        {formatQty(item.blueprintSummary.totalSiteAreaSqFt)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                        {item.overallProgressPercent.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-right">
                        <p className="font-mono tabular-nums font-semibold text-slate-900">
                          {formatINR(item.netPayableAmount, false)}
                        </p>
                        <p className="text-xs text-slate-500 font-mono">
                          {formatIndianCompact(item.netPayableAmount)}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onSelectReport(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap"
                          >
                            Open
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteReport(item.id)}
                            aria-label={`Delete bill ${item.projectInfo.billNumber}`}
                            className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
