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

export type ReviewStatus = 'Pending' | 'Approved' | 'Rejected';

export interface DrawingComparisonItem {
  itemNo: number;
  description: string;
  unit: string;
  oldQty: number;
  newQty: number;
  quantityDiff: number; // newQty - oldQty
  rate: number;
  additionalAmount: number; // if diff > 0
  reducedAmount: number; // if diff < 0 (absolute or negative)
  confidence: number; // 0 - 100%
  measurementEvidence: string;
  reviewStatus: ReviewStatus;
}

export interface DrawingComparisonReport {
  id: string;
  generatedAt: string;
  oldRevision: string;
  newRevision: string;
  oldDate: string;
  newDate: string;
  items: DrawingComparisonItem[];
  summary: string;
  scaleCalibrationNote: string;
  billingMode: 'difference' | 'revised';
}

export interface ReconciliationItem {
  itemNo: number;
  description: string;
  unit: string;
  previouslyBilledQty: number;
  currentApprovedQty: number;
  newlyApprovedDiff: number;
  rate: number;
  alreadyBilledAmount: number;
  netDifferenceAmount: number;
  remainingBillableAmount: number;
}

export interface ReconciliationReport {
  id: string;
  generatedAt: string;
  totalPreviouslyBilledAmount: number;
  totalCurrentGrossAmount: number;
  netPayableAfterReconciliation: number;
  items: ReconciliationItem[];
}

export interface ProjectEntity {
  id: string;
  projectName: string;
  clientName: string;
  siteLocation: string;
  contractorName: string;
  workOrderNo: string;
  startDate: string;
  completionDate: string;
  contractAmount: number;
  status: 'ACTIVE' | 'ARCHIVED' | 'COMPLETED';
  createdAt: string;
}

export interface MBEntryItem {
  id: string;
  itemNo: number;
  description: string;
  unit: string;
  count: number;
  length: number;
  breadth: number;
  height: number;
  calculatedQty: number;
  remarks: string;
}

export interface MBReport {
  id: string;
  projectName: string;
  mbNumber: string;
  recordedDate: string;
  engineerName: string;
  entries: MBEntryItem[];
}

export type ActiveTab = 'projects' | 'setup' | 'rates' | 'mb' | 'report' | 'comparison' | 'reconciliation' | 'history' | 'admin';
