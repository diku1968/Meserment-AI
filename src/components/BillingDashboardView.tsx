import React, { useState } from 'react';
import {
  Printer,
  Download,
  Copy,
  Check,
  FileSpreadsheet,
  ArrowLeft,
  Pencil,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import type { BillingReport, MeasuredWorkItem } from '../types';
import {
  buildCsvFromReport,
  formatINR,
  formatIndianCompact,
  formatQty,
  numberToIndianWords,
  recalculateBillingReport,
} from '../utils/format';

interface BillingDashboardViewProps {
  report: BillingReport | null;
  isAnalyzing: boolean;
  analysisStage: string;
  onUpdateReport: (updated: BillingReport) => void;
  onBackToSetup: () => void;
  onPrint: () => void;
}

export function BillingDashboardView({
  report,
  isAnalyzing,
  analysisStage,
  onUpdateReport,
  onBackToSetup,
  onPrint,
}: BillingDashboardViewProps) {
  const [copiedJson, setCopiedJson] = useState(false);
  const [isEditingQty, setIsEditingQty] = useState(false);
  const [originalItemsSnapshot, setOriginalItemsSnapshot] = useState<MeasuredWorkItem[] | null>(
    null
  );

  if (isAnalyzing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-200">
          <Loader2 className="w-5 h-5 text-blue-700 animate-spin shrink-0" />
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Generating Site Measurement &amp; RA Bill
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">{analysisStage}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-3 animate-pulse"
            >
              <div className="h-3 w-28 bg-slate-200 rounded" />
              <div className="h-7 w-36 bg-slate-200 rounded" />
              <div className="h-3 w-24 bg-slate-100 rounded" />
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3 animate-pulse">
          <div className="h-4 w-56 bg-slate-200 rounded mb-4" />
          {[1, 2, 3, 4, 5, 6].map((row) => (
            <div key={row} className="h-10 bg-slate-100 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg px-8 py-16 text-center max-w-2xl mx-auto my-8">
        <div className="w-12 h-12 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 mx-auto mb-4">
          <FileSpreadsheet className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 mb-2">
          No Measurement Sheet Generated Yet
        </h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed mb-6">
          Upload an approved floor plan and an on-site progress photo (or load the sample Ahmedabad residential site) to generate itemized BOQ measurements, site notes, and a print-ready INR RA bill.
        </p>
        <button
          type="button"
          onClick={onBackToSetup}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Go to Site &amp; Drawings
        </button>
      </div>
    );
  }

  const handleCopyJson = async () => {
    const cleanPayload = {
      ...report,
      blueprintPreviewUrl: undefined,
      sitePhotoPreviewUrl: undefined,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(cleanPayload, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2200);
    } catch {
      // Fallback for restricted clipboard environments
      const textarea = document.createElement('textarea');
      textarea.value = JSON.stringify(cleanPayload, null, 2);
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2200);
    }
  };

  const handleExportCsv = () => {
    const csv = buildCsvFromReport(report);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = report.projectInfo.billNumber.replace(/[^a-zA-Z0-9_-]/g, '_');
    link.href = url;
    link.download = `${safeName || 'SiteMeasure_Bill'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleToggleEdit = () => {
    if (!isEditingQty) {
      setOriginalItemsSnapshot(report.items.map((item) => ({ ...item })));
      setIsEditingQty(true);
    } else {
      setIsEditingQty(false);
    }
  };

  const handleResetAiQuantities = () => {
    if (originalItemsSnapshot) {
      onUpdateReport(recalculateBillingReport(report, originalItemsSnapshot));
    }
    setIsEditingQty(false);
  };

  const handleItemNumberChange = (
    itemNo: number,
    field: 'plannedQty' | 'completedQty' | 'rate',
    rawVal: string
  ) => {
    const numericVal = Math.max(0, Number(rawVal) || 0);
    const nextItems = report.items.map((item) =>
      item.itemNo === itemNo ? { ...item, [field]: numericVal } : item
    );
    onUpdateReport(recalculateBillingReport(report, nextItems));
  };

  const progressTone = (pct: number) => {
    if (pct >= 80) return { text: 'text-emerald-700', bar: 'bg-emerald-600', label: 'Complete' };
    if (pct >= 25) return { text: 'text-amber-700', bar: 'bg-amber-600', label: 'In Progress' };
    return { text: 'text-slate-600', bar: 'bg-slate-400', label: 'Pending' };
  };

  return (
    <div className="space-y-8">
      {/* Header & Export Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-1.5">
            <span className="font-mono font-medium text-slate-700">
              {report.projectInfo.billNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span>{report.projectInfo.billDate}</span>
            <span aria-hidden="true">·</span>
            <span>{report.projectInfo.clientName}</span>
            <span aria-hidden="true">·</span>
            <span>{report.projectInfo.siteLocation}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
            {report.projectInfo.projectName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleCopyJson()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {copiedJson ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" />
                <span>Copied JSON</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy JSON</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* 4-Column Visual Summary KPI Strip */}
      <section
        aria-label="Measurement Summary Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Total Site Area</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {formatQty(report.blueprintSummary.totalSiteAreaSqFt)}{' '}
            <span className="text-sm font-medium text-slate-500">sq.ft</span>
          </p>
          <p className="text-xs text-slate-500 font-mono tabular-nums mt-2">
            {formatQty(report.blueprintSummary.totalSiteAreaSqM)} sq.m ·{' '}
            {report.blueprintSummary.detectedRooms.length || report.items.length} zones
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Overall Site Progress</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {report.overallProgressPercent.toFixed(1)}%
          </p>
          <div className="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-700 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, report.overallProgressPercent))}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Total Bill Amount (Gross)</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {formatINR(report.totalBillAmount, false)}
          </p>
          <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
            {formatIndianCompact(report.totalBillAmount)} · Net Payable{' '}
            {formatIndianCompact(report.netPayableAmount)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Pending Work &amp; Retention</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {formatINR(report.pendingWorkAmount, false)}
          </p>
          <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
            Retention ({report.projectInfo.retentionPercent}%): {formatINR(report.retentionAmount, false)}
          </p>
        </div>
      </section>

      {/* Blueprint Extraction Summary & Reference Previews */}
      {(report.blueprintSummary.detectedRooms.length > 0 ||
        report.blueprintPreviewUrl ||
        report.sitePhotoPreviewUrl) && (
        <section className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Blueprint Dimensions &amp; Extracted Zones
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {report.blueprintSummary.scaleAndDimensionsNote}
              </p>
              {report.blueprintSummary.detectedRooms.length > 0 && (
                <div className="text-xs text-slate-700 leading-relaxed pt-1">
                  <span className="font-medium text-slate-500 mr-2">Detected Rooms:</span>
                  {report.blueprintSummary.detectedRooms.map((room, i) => (
                    <React.Fragment key={`${room}-${i}`}>
                      <span>{room}</span>
                      {i < report.blueprintSummary.detectedRooms.length - 1 && (
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>

            {(report.blueprintPreviewUrl || report.sitePhotoPreviewUrl) && (
              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                {report.blueprintPreviewUrl && (
                  <figure className="space-y-1">
                    <div className="aspect-4/3 bg-slate-100 border border-slate-200 rounded overflow-hidden">
                      <img
                        src={report.blueprintPreviewUrl}
                        alt="Reference floor plan"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <figcaption className="text-xs text-slate-500 truncate">
                      Approved Floor Plan
                    </figcaption>
                  </figure>
                )}
                {report.sitePhotoPreviewUrl && (
                  <figure className="space-y-1">
                    <div className="aspect-4/3 bg-slate-100 border border-slate-200 rounded overflow-hidden">
                      <img
                        src={report.sitePhotoPreviewUrl}
                        alt="On-site progress snapshot"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <figcaption className="text-xs text-slate-500 truncate">
                      On-Site Progress Photo
                    </figcaption>
                  </figure>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Detailed Measurement Sheet Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Detailed Measurement Sheet (માપણી પત્રક)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Itemized BOQ quantities measured against blueprint dimensions and site progress.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isEditingQty && originalItemsSnapshot && (
              <button
                type="button"
                onClick={handleResetAiQuantities}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-md whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Revert AI Values
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleEdit}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                isEditingQty
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              {isEditingQty ? 'Done Adjusting' : 'Adjust Measurements'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-12 text-center">No</th>
                <th className="py-3 px-4 min-w-[260px]">Description of Work</th>
                <th className="py-3 px-3 text-right w-28">Planned Qty</th>
                <th className="py-3 px-3 text-right w-32">Completed Qty</th>
                <th className="py-3 px-3 text-center w-20">Unit</th>
                <th className="py-3 px-3 text-right w-28">Rate (₹)</th>
                <th className="py-3 px-3 text-right w-32">Progress (%)</th>
                <th className="py-3 px-4 text-right w-36">Total Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {report.items.map((item) => {
                const tone = progressTone(item.progressPercent);
                return (
                  <tr key={item.itemNo} className="hover:bg-slate-50/60 transition-colors align-top">
                    <td className="py-3 px-4 text-center font-mono tabular-nums text-xs text-slate-500">
                      {item.itemNo}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900 leading-snug">{item.description}</p>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        <span className="font-medium text-slate-600">{item.zoneReference}</span>
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span>{item.verificationNote}</span>
                      </p>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {isEditingQty ? (
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={item.plannedQty}
                          onChange={(e) =>
                            handleItemNumberChange(item.itemNo, 'plannedQty', e.target.value)
                          }
                          className="w-24 h-8 px-2 text-right text-xs font-mono tabular-nums bg-white border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      ) : (
                        formatQty(item.plannedQty)
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {isEditingQty ? (
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={item.completedQty}
                          onChange={(e) =>
                            handleItemNumberChange(item.itemNo, 'completedQty', e.target.value)
                          }
                          className="w-24 h-8 px-2 text-right text-xs font-mono tabular-nums bg-blue-50/40 border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      ) : (
                        formatQty(item.completedQty)
                      )}
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-xs text-slate-600">
                      {item.unit}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {isEditingQty ? (
                        <input
                          type="number"
                          min={0}
                          step="1"
                          value={item.rate}
                          onChange={(e) =>
                            handleItemNumberChange(item.itemNo, 'rate', e.target.value)
                          }
                          className="w-24 h-8 px-2 text-right text-xs font-mono tabular-nums bg-white border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      ) : (
                        formatINR(item.rate, false)
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <span className={`font-mono tabular-nums text-xs font-semibold ${tone.text}`}>
                          {item.progressPercent.toFixed(1)}% · {tone.label}
                        </span>
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${tone.bar}`}
                            style={{ width: `${Math.min(100, item.progressPercent)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatINR(item.totalAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Financial & GST Billing Ledger Footer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 bg-slate-50 border-t border-slate-200">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Net Payable Amount (In Words)</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {numberToIndianWords(report.netPayableAmount)}
              </p>
            </div>
            <div className="text-xs text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
              <span>Total Planned BOQ Budget: {formatINR(report.totalPlannedBudget)}</span>
              <span aria-hidden="true">·</span>
              <span>Balance Work Remaining: {formatINR(report.pendingWorkAmount)}</span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2 text-sm">
            <div className="flex items-center justify-between text-slate-700">
              <span>Gross Measured Work Value</span>
              <span className="font-mono tabular-nums font-medium text-slate-900">
                {formatINR(report.totalBillAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Less: Retention Deduction ({report.projectInfo.retentionPercent}%)</span>
              <span className="font-mono tabular-nums">
                - {formatINR(report.retentionAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-700 pt-1 border-t border-slate-200">
              <span>Taxable Bill Value</span>
              <span className="font-mono tabular-nums font-medium">
                {formatINR(report.taxableAmount)}
              </span>
            </div>
            {report.projectInfo.gstRate > 0 && (
              <>
                <div className="flex items-center justify-between text-slate-600 text-xs">
                  <span>Add: CGST ({(report.projectInfo.gstRate / 2).toFixed(1)}%)</span>
                  <span className="font-mono tabular-nums">{formatINR(report.cgstAmount)}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600 text-xs">
                  <span>Add: SGST ({(report.projectInfo.gstRate / 2).toFixed(1)}%)</span>
                  <span className="font-mono tabular-nums">{formatINR(report.sgstAmount)}</span>
                </div>
              </>
            )}
            <div className="flex items-center justify-between pt-2.5 mt-1 border-t border-slate-300 text-base font-bold text-slate-900">
              <span>Net Payable (INR)</span>
              <span className="font-mono tabular-nums text-blue-800">
                {formatINR(report.netPayableAmount)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* AI Site Inspection Notes */}
      <section aria-labelledby="inspection-notes-heading" className="space-y-4">
        <div>
          <h2 id="inspection-notes-heading" className="text-base font-semibold text-slate-900">
            Site Inspection Notes &amp; Field Observations
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Visual audit of completed trades, incomplete areas, and engineering verification checkpoints.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-emerald-800 pb-2.5 mb-3 border-b border-slate-100">
              Completed Zones ({report.inspectionNotes.completedZones.length})
            </h3>
            {report.inspectionNotes.completedZones.length > 0 ? (
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                {report.inspectionNotes.completedZones.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No completed zones recorded.</p>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-amber-800 pb-2.5 mb-3 border-b border-slate-100">
              Pending &amp; Incomplete Zones ({report.inspectionNotes.pendingZones.length})
            </h3>
            {report.inspectionNotes.pendingZones.length > 0 ? (
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                {report.inspectionNotes.pendingZones.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No pending zones flagged.</p>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-slate-900 pb-2.5 mb-3 border-b border-slate-100">
              Site Engineering Observations ({report.inspectionNotes.siteObservations.length})
            </h3>
            {report.inspectionNotes.siteObservations.length > 0 ? (
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                {report.inspectionNotes.siteObservations.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No additional site observations recorded.</p>
            )}
          </div>
        </div>
      </section>

      {/* Native Banner Ad Widget (4:1 Layout) */}
      <section aria-label="Sponsored Content" className="bg-white border border-slate-200 rounded-lg p-5 text-center overflow-hidden mt-8 shadow-xs">
        <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">Sponsored Content</div>
        <div id="container-a55f9a09f6b11e410b601a616898ad69" className="mx-auto min-h-[90px] flex items-center justify-center"></div>
      </section>
    </div>
  );
}
