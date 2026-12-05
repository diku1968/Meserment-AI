export type WorkUnit = 'sq.ft' | 'sq.m' | 'cu.m' | 'rft' | 'nos' | 'ls';

export interface ProjectInfo {
  projectName: string;
  clientName: string;
  siteLocation: string;
  contractorName: string;
  billNumber: string;
  billDate: string;
  gstRate: number;
  retentionPercent: number;
}

export interface RateCardItem {
  id: string;
  description: string;
  unit: WorkUnit;
  rate: number;
  category?: string;
}

export interface UploadedImage {
  name: string;
  mimeType: string;
  dataUrl: string;
  sizeBytes: number;
}

export interface MeasuredWorkItem {
  itemNo: number;
  description: string;
  unit: string;
  plannedQty: number;
  completedQty: number;
  remainingQty: number;
  rate: number;
  progressPercent: number;
  totalAmount: number;
  pendingAmount: number;
  zoneReference: string;
  verificationNote: string;
}

export interface SiteInspectionNotes {
  completedZones: string[];
  pendingZones: string[];
  siteObservations: string[];
}

export interface BlueprintSummary {
  totalSiteAreaSqFt: number;
  totalSiteAreaSqM: number;
  detectedRooms: string[];
  scaleAndDimensionsNote: string;
}

export interface BillingReport {
  id: string;
  generatedAt: string;
  projectInfo: ProjectInfo;
  blueprintSummary: BlueprintSummary;
  overallProgressPercent: number;
  totalPlannedBudget: number;
  totalBillAmount: number;
  pendingWorkAmount: number;
  retentionAmount: number;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  totalGstAmount: number;
  netPayableAmount: number;
  items: MeasuredWorkItem[];
  inspectionNotes: SiteInspectionNotes;
  blueprintPreviewUrl?: string;
  sitePhotoPreviewUrl?: string;
}

export type ActiveTab = 'setup' | 'rates' | 'report' | 'history';
