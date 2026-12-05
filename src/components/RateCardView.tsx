import React, { useMemo, useState } from 'react';
import { Plus, Trash2, RotateCcw, Search, ArrowRight } from 'lucide-react';
import type { RateCardItem, WorkUnit } from '../types';
import { DEFAULT_RATE_CARD, UNIT_OPTIONS, formatINR } from '../utils/format';

interface RateCardViewProps {
  items: RateCardItem[];
  onChange: (updated: RateCardItem[]) => void;
  onProceedToSetup: () => void;
}

export function RateCardView({ items, onChange, onProceedToSetup }: RateCardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<string>('all');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesUnit = unitFilter === 'all' || item.unit === unitFilter;
      const matchesQuery =
        !q ||
        item.description.toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q);
      return matchesUnit && matchesQuery;
    });
  }, [items, searchQuery, unitFilter]);

  const handleUpdate = (id: string, patch: Partial<RateCardItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleAddRow = () => {
    const newItem: RateCardItem = {
      id: `rc-${Date.now()}`,
      description: '',
      unit: 'sq.ft',
      rate: 0,
      category: 'General Civil',
    };
    onChange([...items, newItem]);
  };

  const handleDeleteRow = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  const handleResetDefaults = () => {
    onChange(DEFAULT_RATE_CARD.map((item) => ({ ...item })));
    setSearchQuery('');
    setUnitFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
            Civil BOQ Rate Card (Schedule of Rates)
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Configure contractor item rates in INR. Every line item here is measured directly against your floor plan and site progress photo.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Indian Defaults
          </button>
          <button
            type="button"
            onClick={handleAddRow}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Work Item
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search work items (e.g., plaster, brick, RCC)..."
            className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto">
          <button
            type="button"
            onClick={() => setUnitFilter('all')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              unitFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Units ({items.length})
          </button>
          {(['sq.ft', 'sq.m', 'cu.m', 'rft'] as const).map((unit) => (
            <button
              key={unit}
              type="button"
              onClick={() => setUnitFilter(unit)}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                unitFilter === unit
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {unit}
            </button>
          ))}
        </div>
      </div>

      {/* Editable BOQ Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-14 text-center">No.</th>
                <th className="py-3 px-4 min-w-[300px]">Description of Civil Work Item</th>
                <th className="py-3 px-4 w-36">Unit</th>
                <th className="py-3 px-4 w-44 text-right">Unit Rate (₹)</th>
                <th className="py-3 px-4 w-20 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 px-4 text-center text-slate-500">
                    {items.length === 0
                      ? 'No work items in the rate card. Add an item or restore standard Indian civil defaults.'
                      : 'No work items match your current search or unit filter.'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-4 text-center font-mono tabular-nums text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-4">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => handleUpdate(item.id, { description: e.target.value })}
                        placeholder="Enter work item specification (e.g., Brick Masonry 9 inch)"
                        className="w-full h-9 px-2.5 text-sm bg-transparent border border-transparent hover:border-slate-200 focus:bg-white focus:border-blue-600 focus:outline-none rounded-md text-slate-900"
                      />
                    </td>
                    <td className="py-2 px-4">
                      <select
                        value={item.unit}
                        onChange={(e) =>
                          handleUpdate(item.id, { unit: e.target.value as WorkUnit })
                        }
                        className="w-full h-9 px-2 text-xs font-mono bg-white border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        {UNIT_OPTIONS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 px-4">
                      <div className="relative flex items-center">
                        <span className="absolute left-2.5 text-xs font-mono text-slate-400 pointer-events-none">
                          ₹
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={item.rate}
                          onChange={(e) =>
                            handleUpdate(item.id, {
                              rate: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full h-9 pl-7 pr-2.5 text-right text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                    </td>
                    <td className="py-2 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteRow(item.id)}
                        disabled={items.length <= 1}
                        title={
                          items.length <= 1
                            ? 'At least one work item is required'
                            : 'Remove work item'
                        }
                        aria-label={`Delete ${item.description || 'work item'}`}
                        className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>Total Schedule Items:</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {items.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>Avg. Unit Rate:</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {items.length > 0
                ? formatINR(items.reduce((s, i) => s + i.rate, 0) / items.length, false)
                : '₹0'}
            </span>
          </div>
          <button
            type="button"
            onClick={onProceedToSetup}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
          >
            Back to Site Upload &amp; Run Analysis
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
