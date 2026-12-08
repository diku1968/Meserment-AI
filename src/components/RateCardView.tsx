import React, { useMemo, useState, useRef } from 'react';
import { Plus, Trash2, RotateCcw, Search, ArrowRight, Download, Upload, Layers } from 'lucide-react';
import type { RateCardItem, WorkUnit } from '../types';
import { DEFAULT_RATE_CARD, UNIT_OPTIONS, formatINR } from '../utils/format';

interface RateCardViewProps {
  items: RateCardItem[];
  onChange: (updated: RateCardItem[]) => void;
  onProceedToSetup: () => void;
}

const CATEGORY_TEMPLATES = [
  { name: 'All Categories', value: 'all' },
  { name: 'Civil & Masonry', value: 'Civil' },
  { name: 'Structural & Concrete', value: 'Structural' },
  { name: 'Finishing & Painting', value: 'Finishing' },
  { name: 'MEP & Services', value: 'MEP' },
];

export function RateCardView({ items, onChange, onProceedToSetup }: RateCardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesUnit = unitFilter === 'all' || item.unit === unitFilter;
      const matchesCategory = categoryFilter === 'all' || (item.category || 'Civil') === categoryFilter;
      const matchesQuery =
        !q ||
        item.description.toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q);
      return matchesUnit && matchesCategory && matchesQuery;
    });
  }, [items, searchQuery, unitFilter, categoryFilter]);

  const handleUpdate = (id: string, patch: Partial<RateCardItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleAddRow = () => {
    const newItem: RateCardItem = {
      id: `rc-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      description: '',
      unit: 'sq.ft',
      rate: 0,
      category: categoryFilter !== 'all' ? categoryFilter : 'Civil',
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
    setCategoryFilter('all');
  };

  const handleExportCsv = () => {
    const headers = ['Description', 'Unit', 'Rate (INR)', 'Category'];
    const rows = items.map((i) => [
      `"${(i.description || '').replace(/"/g, '""')}"`,
      i.unit,
      i.rate,
      `"${(i.category || 'Civil').replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sitemeasure_boq_rate_card_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) return;
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) {
          alert('CSV file appears empty or missing header row.');
          return;
        }
        const newItems: RateCardItem[] = [];
        for (let i = 1; i < lines.length; i++) {
          const row = lines[i];
          const parts = row.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || row.split(',');
          if (parts.length >= 3) {
            const description = parts[0].replace(/^"|"$/g, '').replace(/""/g, '"').trim();
            const unit = (parts[1].replace(/^"|"$/g, '').trim().toLowerCase() as WorkUnit) || 'sq.ft';
            const rate = Number(parts[2].replace(/^"|"$/g, '').replace(/[^0-9.]/g, '')) || 0;
            const category = parts[3] ? parts[3].replace(/^"|"$/g, '').trim() : 'Civil';
            if (description) {
              newItems.push({
                id: `rc-imp-${Date.now()}-${i}`,
                description,
                unit: UNIT_OPTIONS.includes(unit) ? unit : 'sq.ft',
                rate,
                category: category || 'Civil',
              });
            }
          }
        }
        if (newItems.length > 0) {
          onChange(newItems);
          alert(`Successfully imported ${newItems.length} BOQ items.`);
        } else {
          alert('Could not parse any valid BOQ items from the uploaded CSV.');
        }
      } catch (err) {
        alert('Failed to parse CSV file. Ensure format is: Description, Unit, Rate, Category');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
            Advanced BOQ &amp; Rate Card (Schedule of Rates)
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Configure item rates across Civil, Structural, Finishing, and MEP categories. Import/Export via CSV or restore standard Indian civil defaults.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportCsv}
            accept=".csv"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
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

      {/* Filter Toolbar & Category Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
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

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <Layers className="w-4 h-4 text-slate-400 shrink-0 ml-1 mr-1" />
          {CATEGORY_TEMPLATES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategoryFilter(cat.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat.value
                  ? 'bg-blue-700 text-white font-semibold shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Editable BOQ Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-14 text-center">No.</th>
                <th className="py-3 px-4 min-w-[280px]">Description of Civil Work Item</th>
                <th className="py-3 px-4 w-36">Category</th>
                <th className="py-3 px-4 w-32">Unit</th>
                <th className="py-3 px-4 w-40 text-right">Unit Rate (₹)</th>
                <th className="py-3 px-4 w-20 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-4 text-center text-slate-500">
                    {items.length === 0
                      ? 'No work items in the rate card. Add an item or restore standard Indian civil defaults.'
                      : 'No work items match your current search, unit, or category filter.'}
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
                        value={item.category || 'Civil'}
                        onChange={(e) => handleUpdate(item.id, { category: e.target.value })}
                        className="w-full h-9 px-2 text-xs bg-white border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="Civil">Civil</option>
                        <option value="Structural">Structural</option>
                        <option value="Finishing">Finishing</option>
                        <option value="MEP">MEP</option>
                      </select>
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
