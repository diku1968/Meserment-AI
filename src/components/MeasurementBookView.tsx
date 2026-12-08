import React, { useState } from 'react';
import { Plus, Trash2, Printer, Download, Calculator, BookOpen } from 'lucide-react';
import type { MBEntryItem, RateCardItem } from '../types';

interface MeasurementBookViewProps {
  rateCard: RateCardItem[];
  projectName: string;
}

export function MeasurementBookView({ rateCard, projectName }: MeasurementBookViewProps) {
  const [mbNumber, setMbNumber] = useState('MB-2026-001');
  const [recordedDate, setRecordedDate] = useState(new Date().toISOString().split('T')[0]);
  const [engineerName, setEngineerName] = useState('Er. Dhiren Pathak (Sr. QC Engineer)');

  const [entries, setEntries] = useState<MBEntryItem[]>([
    {
      id: 'mb-1',
      itemNo: 1,
      description: rateCard[0]?.description || 'Earthwork excavation in foundation',
      unit: rateCard[0]?.unit || 'cu.m',
      count: 1,
      length: 10.5,
      breadth: 3.2,
      height: 1.5,
      calculatedQty: Number((1 * 10.5 * 3.2 * 1.5).toFixed(2)),
      remarks: 'Grid A-B / Foundation Trench',
    },
    {
      id: 'mb-2',
      itemNo: 2,
      description: rateCard[1]?.description || 'Plain Cement Concrete (PCC 1:4:8)',
      unit: rateCard[1]?.unit || 'cu.m',
      count: 1,
      length: 10.0,
      breadth: 3.0,
      height: 0.15,
      calculatedQty: Number((1 * 10.0 * 3.0 * 0.15).toFixed(2)),
      remarks: 'Base leveling course',
    },
  ]);

  const handleAddEntry = () => {
    const nextNo = entries.length + 1;
    const defaultRc = rateCard[0] || { description: 'General Masonry Work', unit: 'sq.ft' };
    const newEntry: MBEntryItem = {
      id: `mb-ent-${Date.now()}`,
      itemNo: nextNo,
      description: defaultRc.description,
      unit: defaultRc.unit,
      count: 1,
      length: 1.0,
      breadth: 1.0,
      height: 1.0,
      calculatedQty: 1.0,
      remarks: 'New site measurement entry',
    };
    setEntries([...entries, newEntry]);
  };

  const handleUpdateEntry = (id: string, patch: Partial<MBEntryItem>) => {
    setEntries((prev) =>
      prev.map((ent) => {
        if (ent.id !== id) return ent;
        const updated = { ...ent, ...patch };
        const count = Number(updated.count) || 0;
        const length = Number(updated.length) || 0;
        const breadth = Number(updated.breadth) || 0;
        const height = Number(updated.height) || 0;
        // Formula: count * length * breadth * (height === 0 ? 1 : height)
        const effectiveHeight = height === 0 ? 1 : height;
        updated.calculatedQty = Number((count * length * breadth * effectiveHeight).toFixed(3));
        return updated;
      })
    );
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((ent) => ent.id !== id));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Official Measurement Book (MB) — Form 23
            </h1>
          </div>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Standard civil engineering Measurement Book with automated Number × Length × Breadth × Height quantity calculations for {projectName}.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleAddEntry}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add MB Measurement Line
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print MB
          </button>
        </div>
      </div>

      {/* MB Meta Header */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <label className="block font-medium text-slate-600 mb-1">MB Book Number</label>
          <input
            type="text"
            value={mbNumber}
            onChange={(e) => setMbNumber(e.target.value)}
            className="w-full h-8 px-2.5 border rounded-md font-mono font-bold text-slate-900 bg-slate-50"
          />
        </div>
        <div>
          <label className="block font-medium text-slate-600 mb-1">Measurement Date</label>
          <input
            type="date"
            value={recordedDate}
            onChange={(e) => setRecordedDate(e.target.value)}
            className="w-full h-8 px-2.5 border rounded-md font-medium text-slate-900"
          />
        </div>
        <div>
          <label className="block font-medium text-slate-600 mb-1">Site / Project Name</label>
          <input
            type="text"
            value={projectName}
            disabled
            className="w-full h-8 px-2.5 border rounded-md bg-slate-100 font-semibold text-slate-700"
          />
        </div>
        <div>
          <label className="block font-medium text-slate-600 mb-1">Recording Engineer</label>
          <input
            type="text"
            value={engineerName}
            onChange={(e) => setEngineerName(e.target.value)}
            className="w-full h-8 px-2.5 border rounded-md text-slate-900"
          />
        </div>
      </div>

      {/* MB Entries Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-3 w-12 text-center">Item</th>
                <th className="py-3 px-3 min-w-[260px]">Description of Work &amp; Location</th>
                <th className="py-3 px-3 w-20 text-center">Unit</th>
                <th className="py-3 px-3 w-20 text-center">Nos</th>
                <th className="py-3 px-3 w-24 text-right">Length (L)</th>
                <th className="py-3 px-3 w-24 text-right">Breadth (B)</th>
                <th className="py-3 px-3 w-24 text-right">Height (H)</th>
                <th className="py-3 px-3 w-32 text-right font-extrabold text-indigo-700">Calculated Qty</th>
                <th className="py-3 px-3 min-w-[160px]">Remarks / Reference</th>
                <th className="py-3 px-3 w-16 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {entries.map((ent, idx) => (
                <tr key={ent.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="text"
                      value={ent.description}
                      onChange={(e) => handleUpdateEntry(ent.id, { description: e.target.value })}
                      className="w-full h-8 px-2 bg-transparent border border-transparent hover:border-slate-200 focus:bg-white focus:border-indigo-600 rounded"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <select
                      value={ent.unit}
                      onChange={(e) => handleUpdateEntry(ent.id, { unit: e.target.value })}
                      className="w-full h-8 px-1 font-mono text-[11px] bg-slate-50 border rounded"
                    >
                      <option value="sq.ft">sq.ft</option>
                      <option value="sq.m">sq.m</option>
                      <option value="cu.m">cu.m</option>
                      <option value="rft">rft</option>
                      <option value="nos">nos</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      step="1"
                      value={ent.count}
                      onChange={(e) => handleUpdateEntry(ent.id, { count: Number(e.target.value) })}
                      className="w-full h-8 px-2 text-center font-mono bg-slate-50 border rounded"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      step="0.01"
                      value={ent.length}
                      onChange={(e) => handleUpdateEntry(ent.id, { length: Number(e.target.value) })}
                      className="w-full h-8 px-2 text-right font-mono bg-slate-50 border rounded"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      step="0.01"
                      value={ent.breadth}
                      onChange={(e) => handleUpdateEntry(ent.id, { breadth: Number(e.target.value) })}
                      className="w-full h-8 px-2 text-right font-mono bg-slate-50 border rounded"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      step="0.01"
                      value={ent.height}
                      onChange={(e) => handleUpdateEntry(ent.id, { height: Number(e.target.value) })}
                      className="w-full h-8 px-2 text-right font-mono bg-slate-50 border rounded"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-indigo-700 bg-indigo-50/40">
                    {ent.calculatedQty.toLocaleString('en-IN', { maximumFractionDigits: 3 })}
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="text"
                      value={ent.remarks}
                      onChange={(e) => handleUpdateEntry(ent.id, { remarks: e.target.value })}
                      className="w-full h-8 px-2 bg-transparent border border-transparent hover:border-slate-200 focus:bg-white rounded"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteEntry(ent.id)}
                      disabled={entries.length <= 1}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-50 border-t flex justify-between items-center text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-indigo-600" />
            <span>Formula: Quantity = Nos × Length × Breadth × Height</span>
          </div>
          <div className="font-semibold text-slate-900">
            Total Measurement Entries: <span className="font-mono text-indigo-700">{entries.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
