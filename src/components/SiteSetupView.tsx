import React, { useState } from 'react';
import {
  Play,
  Loader2,
  FolderOpen,
  ArrowRight,
  AlertCircle,
  X,
  RotateCcw,
} from 'lucide-react';
import type { ProjectInfo, UploadedImage } from '../types';
import { ImageUploadZone } from './ImageUploadZone';
import sampleBlueprintUrl from '../assets/images/sample_floor_plan_1796452194839.jpg';
import sampleSitePhotoUrl from '../assets/images/sample_site_progress_1796452196457.jpg';

const SAMPLE_BLUEPRINT_PATH = sampleBlueprintUrl;
const SAMPLE_SITE_PHOTO_PATH = sampleSitePhotoUrl;

interface SiteSetupViewProps {
  projectInfo: ProjectInfo;
  onProjectInfoChange: (updated: ProjectInfo) => void;
  blueprintImage: UploadedImage | null;
  sitePhotoImage: UploadedImage | null;
  onBlueprintChange: (img: UploadedImage | null) => void;
  onSitePhotoChange: (img: UploadedImage | null) => void;
  rateCardCount: number;
  isAnalyzing: boolean;
  analysisStage: string;
  errorMessage: string | null;
  onAnalyze: () => void;
  onOpenRateCard: () => void;
}

async function fetchImageAsUploaded(url: string, fileName: string): Promise<UploadedImage> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load sample asset (${fileName}).`);
  }
  const blob = await response.blob();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to encode sample image.'));
    reader.readAsDataURL(blob);
  });
  return {
    name: fileName,
    mimeType: blob.type || 'image/jpeg',
    dataUrl,
    sizeBytes: blob.size,
  };
}

export function SiteSetupView({
  projectInfo,
  onProjectInfoChange,
  blueprintImage,
  sitePhotoImage,
  onBlueprintChange,
  onSitePhotoChange,
  rateCardCount,
  isAnalyzing,
  analysisStage,
  errorMessage,
  onAnalyze,
  onOpenRateCard,
}: SiteSetupViewProps) {
  const [loadingSample, setLoadingSample] = useState(false);
  const [sampleError, setSampleError] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<UploadedImage | null>(null);

  const updateField = <K extends keyof ProjectInfo>(field: K, value: ProjectInfo[K]) => {
    onProjectInfoChange({ ...projectInfo, [field]: value });
  };

  const handleLoadSampleSite = async () => {
    setLoadingSample(true);
    setSampleError(null);
    try {
      const [bp, site] = await Promise.all([
        fetchImageAsUploaded(SAMPLE_BLUEPRINT_PATH, 'Unit301_FloorPlan_Blueprint.jpg'),
        fetchImageAsUploaded(SAMPLE_SITE_PHOTO_PATH, 'Unit301_SiteProgress_Inspection.jpg'),
      ]);
      onBlueprintChange(bp);
      onSitePhotoChange(site);
    } catch (err: unknown) {
      setSampleError(err instanceof Error ? err.message : 'Unable to load sample site drawings.');
    } finally {
      setLoadingSample(false);
    }
  };

  const handleClearImages = () => {
    onBlueprintChange(null);
    onSitePhotoChange(null);
  };

  const canAnalyze = Boolean(blueprintImage && sitePhotoImage && rateCardCount > 0 && !isAnalyzing);

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
            Site Measurement &amp; Blueprint Setup
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Enter project billing details and upload the approved floor plan alongside the current on-site progress photo to calculate quantities and generate an Indian RA bill.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {(blueprintImage || sitePhotoImage) && (
            <button
              type="button"
              onClick={handleClearImages}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear Images
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleLoadSampleSite()}
            disabled={loadingSample || isAnalyzing}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {loadingSample ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FolderOpen className="w-3.5 h-3.5" />
            )}
            Load Sample Site
          </button>
        </div>
      </div>

      {/* Project & Billing Configuration */}
      <section aria-labelledby="project-details-heading" className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 id="project-details-heading" className="text-base font-semibold text-slate-900">
              01. Project &amp; Invoice Details
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Saved locally for repeated Running Account (RA) bills and printed contractor invoices.
            </p>
          </div>
          <span className="text-xs text-slate-500 hidden sm:inline">
            પ્રોજેક્ટ અને બિલિંગ વિગતો
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Project Name</span>
            <input
              type="text"
              value={projectInfo.projectName}
              onChange={(e) => updateField('projectName', e.target.value)}
              placeholder="e.g., Shreeji Heights Tower B"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Client Name</span>
            <input
              type="text"
              value={projectInfo.clientName}
              onChange={(e) => updateField('clientName', e.target.value)}
              placeholder="e.g., Patel Infra Developers"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Site Location</span>
            <input
              type="text"
              value={projectInfo.siteLocation}
              onChange={(e) => updateField('siteLocation', e.target.value)}
              placeholder="e.g., Ahmedabad, Gujarat"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Contractor / Agency</span>
            <input
              type="text"
              value={projectInfo.contractorName}
              onChange={(e) => updateField('contractorName', e.target.value)}
              placeholder="Contractor firm name"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">RA Bill / Invoice No.</span>
            <input
              type="text"
              value={projectInfo.billNumber}
              onChange={(e) => updateField('billNumber', e.target.value)}
              placeholder="RA-BILL/2026-27/01"
              className="w-full h-10 px-3 text-sm font-mono bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Measurement Date</span>
            <input
              type="date"
              value={projectInfo.billDate}
              onChange={(e) => updateField('billDate', e.target.value)}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Retention Deduction (%)</span>
            <input
              type="number"
              min={0}
              max={25}
              step={0.5}
              value={projectInfo.retentionPercent}
              onChange={(e) => updateField('retentionPercent', Math.max(0, Math.min(25, Number(e.target.value) || 0)))}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">GST Rate (CGST + SGST %)</span>
            <select
              value={projectInfo.gstRate}
              onChange={(e) => updateField('gstRate', Number(e.target.value))}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            >
              <option value={0}>0% (Exempt / Non-GST)</option>
              <option value={5}>5% (2.5% + 2.5%)</option>
              <option value={12}>12% (6% + 6% — Works Contract)</option>
              <option value={18}>18% (9% + 9% — Standard Civil)</option>
            </select>
          </label>
        </div>
      </section>

      {/* Dual Mandatory Image Uploads */}
      <section aria-labelledby="upload-section-heading">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 id="upload-section-heading" className="text-base font-semibold text-slate-900">
              02. Dual Drawing &amp; Site Inspection Capture
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Both images are compared side-by-side to extract room dimensions and measure completed work percentages.
            </p>
          </div>
          <span className="text-xs text-slate-500 hidden sm:inline">
            મંજૂર નકશો અને સાઇટ ફોટો અપલોડ કરો
          </span>
        </div>

        {sampleError && (
          <div className="mb-4 flex items-start gap-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-3">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{sampleError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <ImageUploadZone
            indexLabel="Upload 1"
            title="Approved Floor Plan / Blueprint / CAD Drawing"
            gujaratiSubtitle="મંજૂર નકશો / બ્લુપ્રિન્ટ"
            helperText="Upload the architectural floor plan clearly showing room dimensions, wall lengths, and layout labels."
            image={blueprintImage}
            onImageChange={onBlueprintChange}
            onPreviewFull={setLightboxImage}
          />
          <ImageUploadZone
            indexLabel="Upload 2"
            title="Actual On-Site Work Photo / Progress Snapshot"
            gujaratiSubtitle="સાઇટ પર થયેલ કામનો ફોટો"
            helperText="Upload the on-site progress photo or marked-up plan highlighting completed masonry, plaster, RCC, or flooring."
            image={sitePhotoImage}
            onImageChange={onSitePhotoChange}
            onPreviewFull={setLightboxImage}
          />
        </div>
      </section>

      {/* Action Bar & Execution Trigger */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-slate-900">
              03. Run Quantity Measurement &amp; Automated Billing
            </h3>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
              <span>{blueprintImage ? 'Floor plan attached' : 'Floor plan missing'}</span>
              <span aria-hidden="true">·</span>
              <span>{sitePhotoImage ? 'Site photo attached' : 'Site photo missing'}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenRateCard}
                className="text-blue-700 hover:underline font-medium inline-flex items-center gap-1"
              >
                {rateCardCount} BOQ rate items configured
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onAnalyze}
            disabled={!canAnalyze}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:text-slate-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>માપણી ચાલુ છે... (Analyzing)</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>કામની માપણી અને બિલ બનાવો (Analyze &amp; Generate Bill)</span>
              </>
            )}
          </button>
        </div>

        {isAnalyzing && (
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3 text-sm text-slate-700">
            <Loader2 className="w-4 h-4 text-blue-700 animate-spin shrink-0" />
            <span>{analysisStage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Measurement Analysis Failed</p>
                <p className="text-xs text-red-700/90 mt-0.5">{errorMessage}</p>
              </div>
            </div>
            {canAnalyze && (
              <button
                type="button"
                onClick={onAnalyze}
                className="px-3 py-1.5 text-xs font-semibold text-red-800 bg-white border border-red-300 hover:bg-red-100 rounded-md transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                Retry Analysis
              </button>
            )}
          </div>
        )}
      </section>

      {/* Lightbox Modal for Inspecting Drawings */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative bg-white rounded-lg max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <div className="text-sm font-semibold text-slate-900 truncate pr-4">
                {lightboxImage.name}
              </div>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100"
                aria-label="Close image preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
              <img
                src={lightboxImage.dataUrl}
                alt={lightboxImage.name}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[75vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
