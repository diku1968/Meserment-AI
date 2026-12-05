import type { BillingReport, MeasuredWorkItem, ProjectInfo, RateCardItem } from '../types';

export const DEFAULT_PROJECT_INFO: ProjectInfo = {
  projectName: 'Shreeji Heights — Residential Unit 301',
  clientName: 'Patel Infra Developers Pvt. Ltd.',
  siteLocation: 'Sindhu Bhavan Road, Ahmedabad, Gujarat',
  contractorName: 'Narmada Civil Engineers & Contractors',
  billNumber: 'RA-BILL/2026-27/04',
  billDate: new Date().toISOString().slice(0, 10),
  gstRate: 18,
  retentionPercent: 5,
};

export const DEFAULT_RATE_CARD: RateCardItem[] = [
  {
    id: 'rc-1',
    description: 'Brick Masonry 9" (230mm) in CM 1:6 with Red Clay Bricks',
    unit: 'sq.ft',
    rate: 165,
    category: 'Masonry',
  },
  {
    id: 'rc-2',
    description: 'Internal Mala Plaster (15mm thick) in CM 1:4 Smooth Finish',
    unit: 'sq.ft',
    rate: 48,
    category: 'Plastering',
  },
  {
    id: 'rc-3',
    description: 'External Double-Coat Sand-Faced Plaster (20mm) with Waterproofing',
    unit: 'sq.ft',
    rate: 72,
    category: 'Plastering',
  },
  {
    id: 'rc-4',
    description: 'Vitrified Tile Flooring (600x600mm Double Charged) with Skirting',
    unit: 'sq.ft',
    rate: 135,
    category: 'Flooring',
  },
  {
    id: 'rc-5',
    description: 'RCC M20 Slab, Beams & Columns (Concrete + Shuttering)',
    unit: 'cu.m',
    rate: 7450,
    category: 'RCC Structure',
  },
  {
    id: 'rc-6',
    description: 'Interior 2-Coat Birla Putty + 1-Coat Acrylic Wall Primer',
    unit: 'sq.ft',
    rate: 28,
    category: 'Finishing',
  },
];

export const UNIT_OPTIONS = ['sq.ft', 'sq.m', 'cu.m', 'rft', 'nos', 'ls'] as const;

export function formatINR(value: number, showDecimals = true): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
}

export function formatIndianCompact(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';
  if (abs >= 1e7) {
    return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
  }
  if (abs >= 1e5) {
    return `${sign}₹${(abs / 1e5).toFixed(2)} Lakhs`;
  }
  if (abs >= 1e3) {
    return `${sign}₹${(abs / 1e3).toFixed(1)}K`;
  }
  return `${sign}₹${abs.toFixed(0)}`;
}

export function formatQty(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function numberToIndianWords(amount: number): string {
  const rounded = Math.round(Math.max(0, Number.isFinite(amount) ? amount : 0));
  if (rounded === 0) return 'Rupees Zero Only';

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (n: number): string => {
    if (n < 20) return ones[n];
    const t = Math.floor(n / 10);
    const o = n % 10;
    return `${tens[t]}${o ? ' ' + ones[o] : ''}`;
  };

  const threeDigits = (n: number): string => {
    const h = Math.floor(n / 100);
    const rest = n % 100;
    const parts: string[] = [];
    if (h > 0) parts.push(`${ones[h]} Hundred`);
    if (rest > 0) parts.push(twoDigits(rest));
    return parts.join(' ');
  };

  let n = rounded;
  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  const lakh = Math.floor(n / 100000);
  n %= 100000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  const hundredPart = n;

  const segments: string[] = [];
  if (crore > 0) segments.push(`${threeDigits(crore)} Crore`);
  if (lakh > 0) segments.push(`${twoDigits(lakh)} Lakh`);
  if (thousand > 0) segments.push(`${twoDigits(thousand)} Thousand`);
  if (hundredPart > 0) segments.push(threeDigits(hundredPart));

  return `Rupees ${segments.join(' ')} Only`;
}

export function recalculateBillingReport(
  report: BillingReport,
  updatedItems?: MeasuredWorkItem[]
): BillingReport {
  const items = (updatedItems ?? report.items).map((item, idx) => {
    const plannedQty = Math.max(0, Number(item.plannedQty) || 0);
    const completedQty = Math.max(0, Math.min(plannedQty > 0 ? plannedQty * 1.25 : Number.MAX_SAFE_INTEGER, Number(item.completedQty) || 0));
    const rate = Math.max(0, Number(item.rate) || 0);
    const remainingQty = Math.max(0, Number((plannedQty - completedQty).toFixed(2)));
    const progressPercent = plannedQty > 0
      ? Number(Math.min(100, (completedQty / plannedQty) * 100).toFixed(1))
      : 0;
    const totalAmount = Number((completedQty * rate).toFixed(2));
    const plannedAmount = Number((plannedQty * rate).toFixed(2));
    const pendingAmount = Math.max(0, Number((plannedAmount - totalAmount).toFixed(2)));

    return {
      ...item,
      itemNo: idx + 1,
      plannedQty: Number(plannedQty.toFixed(2)),
      completedQty: Number(completedQty.toFixed(2)),
      remainingQty,
      rate: Number(rate.toFixed(2)),
      progressPercent,
      totalAmount,
      pendingAmount,
    };
  });

  const totalPlannedBudget = Number(
    items.reduce((sum, item) => sum + item.plannedQty * item.rate, 0).toFixed(2)
  );
  const totalBillAmount = Number(
    items.reduce((sum, item) => sum + item.totalAmount, 0).toFixed(2)
  );
  const pendingWorkAmount = Math.max(0, Number((totalPlannedBudget - totalBillAmount).toFixed(2)));
  const overallProgressPercent =
    totalPlannedBudget > 0
      ? Number(Math.min(100, (totalBillAmount / totalPlannedBudget) * 100).toFixed(1))
      : 0;

  const retentionPercent = Math.max(0, Math.min(25, Number(report.projectInfo.retentionPercent) || 0));
  const gstRate = Math.max(0, Math.min(28, Number(report.projectInfo.gstRate) || 0));

  const retentionAmount = Number(((totalBillAmount * retentionPercent) / 100).toFixed(2));
  const taxableAmount = Number(Math.max(0, totalBillAmount - retentionAmount).toFixed(2));
  const totalGstAmount = Number(((taxableAmount * gstRate) / 100).toFixed(2));
  const cgstAmount = Number((totalGstAmount / 2).toFixed(2));
  const sgstAmount = Number((totalGstAmount / 2).toFixed(2));
  const netPayableAmount = Number((taxableAmount + totalGstAmount).toFixed(2));

  return {
    ...report,
    items,
    overallProgressPercent,
    totalPlannedBudget,
    totalBillAmount,
    pendingWorkAmount,
    retentionAmount,
    taxableAmount,
    cgstAmount,
    sgstAmount,
    totalGstAmount,
    netPayableAmount,
  };
}

export function buildCsvFromReport(report: BillingReport): string {
  const esc = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[] = [
    ['Project Name', report.projectInfo.projectName].map(esc).join(','),
    ['Client Name', report.projectInfo.clientName].map(esc).join(','),
    ['Site Location', report.projectInfo.siteLocation].map(esc).join(','),
    ['RA Bill No.', report.projectInfo.billNumber].map(esc).join(','),
    ['Bill Date', report.projectInfo.billDate].map(esc).join(','),
    ['Total Site Area (sq.ft)', report.blueprintSummary.totalSiteAreaSqFt].map(esc).join(','),
    ['Overall Progress (%)', report.overallProgressPercent].map(esc).join(','),
    '',
    [
      'Item No',
      'Description of Work',
      'Planned Qty',
      'Completed Qty (Measured)',
      'Remaining Qty',
      'Unit',
      'Rate (INR)',
      'Progress (%)',
      'Total Amount (INR)',
      'Pending Value (INR)',
      'Zone Reference',
    ]
      .map(esc)
      .join(','),
  ];

  for (const item of report.items) {
    lines.push(
      [
        item.itemNo,
        item.description,
        item.plannedQty,
        item.completedQty,
        item.remainingQty,
        item.unit,
        item.rate,
        item.progressPercent,
        item.totalAmount,
        item.pendingAmount,
        item.zoneReference,
      ]
        .map(esc)
        .join(',')
    );
  }

  lines.push('');
  lines.push(['Gross Bill Amount (INR)', report.totalBillAmount].map(esc).join(','));
  lines.push([`Less Retention (${report.projectInfo.retentionPercent}%)`, report.retentionAmount].map(esc).join(','));
  lines.push(['Taxable Amount (INR)', report.taxableAmount].map(esc).join(','));
  lines.push([`CGST (${report.projectInfo.gstRate / 2}%)`, report.cgstAmount].map(esc).join(','));
  lines.push([`SGST (${report.projectInfo.gstRate / 2}%)`, report.sgstAmount].map(esc).join(','));
  lines.push(['Net Payable Amount (INR)', report.netPayableAmount].map(esc).join(','));
  lines.push(['Pending Work Value (INR)', report.pendingWorkAmount].map(esc).join(','));

  return lines.join('\n');
}
