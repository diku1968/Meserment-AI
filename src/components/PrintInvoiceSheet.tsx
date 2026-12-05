import React from 'react';
import type { BillingReport } from '../types';
import {
  formatINR,
  formatIndianCompact,
  formatQty,
  numberToIndianWords,
} from '../utils/format';

interface PrintInvoiceSheetProps {
  report: BillingReport | null;
}

export function PrintInvoiceSheet({ report }: PrintInvoiceSheetProps) {
  if (!report) return null;

  return (
    <div className="print-only bg-white text-slate-900">
      {/* Formal Contractor Tax Invoice / RA Bill Header */}
      <div className="border-b-2 border-slate-900 pb-4 mb-5 flex items-start justify-between gap-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-600">
            TAX INVOICE / CONTRACTOR RUNNING ACCOUNT (RA) BILL
          </p>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            {report.projectInfo.contractorName || 'Civil Engineering Contractor'}
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Site Progress Measurement Sheet &amp; Valuation Certificate (IS 1200 Reference)
          </p>
        </div>

        <div className="text-right text-xs space-y-1 shrink-0">
          <div>
            <span className="text-slate-500">Bill No: </span>
            <span className="font-mono font-bold text-slate-900">
              {report.projectInfo.billNumber}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Date: </span>
            <span className="font-mono font-semibold text-slate-900">
              {report.projectInfo.billDate}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Overall Progress: </span>
            <span className="font-mono font-bold text-slate-900">
              {report.overallProgressPercent.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Project & Client Information Grid */}
      <div className="grid grid-cols-2 gap-4 border border-slate-300 rounded p-3.5 mb-5 text-xs">
        <div className="space-y-1.5">
          <div>
            <span className="text-slate-500">Project Name: </span>
            <span className="font-semibold text-slate-900">{report.projectInfo.projectName}</span>
          </div>
          <div>
            <span className="text-slate-500">Client / Employer: </span>
            <span className="font-semibold text-slate-900">{report.projectInfo.clientName}</span>
          </div>
          <div>
            <span className="text-slate-500">Site Location: </span>
            <span className="text-slate-800">{report.projectInfo.siteLocation}</span>
          </div>
        </div>
        <div className="space-y-1.5 border-l border-slate-200 pl-4">
          <div>
            <span className="text-slate-500">Measured Site Area: </span>
            <span className="font-mono font-semibold text-slate-900">
              {formatQty(report.blueprintSummary.totalSiteAreaSqFt)} sq.ft (
              {formatQty(report.blueprintSummary.totalSiteAreaSqM)} sq.m)
            </span>
          </div>
          <div>
            <span className="text-slate-500">Planned BOQ Value: </span>
            <span className="font-mono font-semibold text-slate-900">
              {formatINR(report.totalPlannedBudget)}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Balance Pending Work: </span>
            <span className="font-mono font-semibold text-slate-900">
              {formatINR(report.pendingWorkAmount)} ({formatIndianCompact(report.pendingWorkAmount)})
            </span>
          </div>
        </div>
      </div>

      {/* Reference Imagery Row (if available) */}
      {(report.blueprintPreviewUrl || report.sitePhotoPreviewUrl) && (
        <div className="grid grid-cols-2 gap-4 mb-5 print-break-inside-avoid">
          {report.blueprintPreviewUrl && (
            <div className="border border-slate-300 p-2 rounded">
              <p className="text-[10px] font-semibold text-slate-600 mb-1.5">
                Exhibit A: Approved Floor Plan / Blueprint
              </p>
              <img
                src={report.blueprintPreviewUrl}
                alt="Approved Floor Plan"
                className="w-full h-36 object-contain bg-slate-50"
              />
            </div>
          )}
          {report.sitePhotoPreviewUrl && (
            <div className="border border-slate-300 p-2 rounded">
              <p className="text-[10px] font-semibold text-slate-600 mb-1.5">
                Exhibit B: On-Site Progress Verification Photo
              </p>
              <img
                src={report.sitePhotoPreviewUrl}
                alt="Site Progress Photo"
                className="w-full h-36 object-contain bg-slate-50"
              />
            </div>
          )}
        </div>
      )}

      {/* Formal Measurement Sheet Table */}
      <table className="w-full border-collapse border border-slate-400 text-[10px] mb-5">
        <thead>
          <tr className="bg-slate-100 text-slate-900 font-bold">
            <th className="border border-slate-400 py-1.5 px-2 text-center w-8">No</th>
            <th className="border border-slate-400 py-1.5 px-2 text-left">Description of Work</th>
            <th className="border border-slate-400 py-1.5 px-2 text-right w-16">Planned</th>
            <th className="border border-slate-400 py-1.5 px-2 text-right w-18">Measured</th>
            <th className="border border-slate-400 py-1.5 px-2 text-center w-12">Unit</th>
            <th className="border border-slate-400 py-1.5 px-2 text-right w-18">Rate (₹)</th>
            <th className="border border-slate-400 py-1.5 px-2 text-right w-14">Prog. %</th>
            <th className="border border-slate-400 py-1.5 px-2 text-right w-24">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          {report.items.map((item) => (
            <tr key={item.itemNo} className="print-break-inside-avoid">
              <td className="border border-slate-300 py-1.5 px-2 text-center font-mono tabular-nums">
                {item.itemNo}
              </td>
              <td className="border border-slate-300 py-1.5 px-2">
                <div className="font-semibold text-slate-900">{item.description}</div>
                <div className="text-[9px] text-slate-600">{item.zoneReference}</div>
              </td>
              <td className="border border-slate-300 py-1.5 px-2 text-right font-mono tabular-nums">
                {formatQty(item.plannedQty)}
              </td>
              <td className="border border-slate-300 py-1.5 px-2 text-right font-mono tabular-nums font-semibold">
                {formatQty(item.completedQty)}
              </td>
              <td className="border border-slate-300 py-1.5 px-2 text-center font-mono">
                {item.unit}
              </td>
              <td className="border border-slate-300 py-1.5 px-2 text-right font-mono tabular-nums">
                {formatINR(item.rate, false)}
              </td>
              <td className="border border-slate-300 py-1.5 px-2 text-right font-mono tabular-nums">
                {item.progressPercent.toFixed(1)}%
              </td>
              <td className="border border-slate-300 py-1.5 px-2 text-right font-mono tabular-nums font-semibold">
                {formatINR(item.totalAmount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Financial Totals & Amount in Words */}
      <div className="grid grid-cols-12 gap-4 mb-5 print-break-inside-avoid">
        <div className="col-span-7 border border-slate-300 rounded p-3 text-[10px] space-y-2">
          <div>
            <span className="font-semibold text-slate-700">Amount Chargeable (in words):</span>
            <p className="font-bold text-slate-900 text-xs mt-0.5">
              {numberToIndianWords(report.netPayableAmount)}
            </p>
          </div>
          <div className="pt-1 border-t border-slate-200">
            <span className="font-semibold text-slate-700">Site Inspection Remarks:</span>
            <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-700">
              {report.inspectionNotes.completedZones.slice(0, 2).map((n, i) => (
                <li key={`c-${i}`}>{n}</li>
              ))}
              {report.inspectionNotes.pendingZones.slice(0, 2).map((n, i) => (
                <li key={`p-${i}`}>{n}</li>
              ))}
              {report.inspectionNotes.siteObservations.slice(0, 1).map((n, i) => (
                <li key={`o-${i}`}>{n}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-span-5 border border-slate-300 rounded p-3 text-[10px] space-y-1.5">
          <div className="flex justify-between">
            <span>Gross Measured Bill Amount</span>
            <span className="font-mono tabular-nums font-semibold">
              {formatINR(report.totalBillAmount)}
            </span>
          </div>
          <div className="flex justify-between text-slate-700">
            <span>Less Retention ({report.projectInfo.retentionPercent}%)</span>
            <span className="font-mono tabular-nums">- {formatINR(report.retentionAmount)}</span>
          </div>
          <div className="flex justify-between pt-1 border-t border-slate-200">
            <span>Taxable Value</span>
            <span className="font-mono tabular-nums font-semibold">
              {formatINR(report.taxableAmount)}
            </span>
          </div>
          {report.projectInfo.gstRate > 0 && (
            <>
              <div className="flex justify-between text-slate-700">
                <span>CGST @ {(report.projectInfo.gstRate / 2).toFixed(1)}%</span>
                <span className="font-mono tabular-nums">{formatINR(report.cgstAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>SGST @ {(report.projectInfo.gstRate / 2).toFixed(1)}%</span>
                <span className="font-mono tabular-nums">{formatINR(report.sgstAmount)}</span>
              </div>
            </>
          )}
          <div className="flex justify-between pt-2 mt-1 border-t-2 border-slate-900 text-xs font-bold">
            <span>GRAND NET PAYABLE</span>
            <span className="font-mono tabular-nums">{formatINR(report.netPayableAmount)}</span>
          </div>
          <div className="text-right text-[9px] text-slate-600 font-mono">
            ({formatIndianCompact(report.netPayableAmount)})
          </div>
        </div>
      </div>

      {/* Formal Three-Party Signature Boxes */}
      <div className="grid grid-cols-3 gap-6 pt-8 mt-6 border-t border-slate-300 print-break-inside-avoid text-center text-[10px]">
        <div>
          <div className="h-14 border-b border-slate-400 mb-1.5" />
          <p className="font-bold text-slate-900">Site Engineer / Quantity Surveyor</p>
          <p className="text-slate-500">Measured &amp; Checked By</p>
        </div>
        <div>
          <div className="h-14 border-b border-slate-400 mb-1.5" />
          <p className="font-bold text-slate-900">Contractor Authorized Signatory</p>
          <p className="text-slate-500">{report.projectInfo.contractorName}</p>
        </div>
        <div>
          <div className="h-14 border-b border-slate-400 mb-1.5" />
          <p className="font-bold text-slate-900">Client / Architect Approval</p>
          <p className="text-slate-500">{report.projectInfo.clientName}</p>
        </div>
      </div>
    </div>
  );
}
