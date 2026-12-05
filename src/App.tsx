import React, { useEffect, useState } from 'react';
import {
  Compass,
  TableProperties,
  FileSpreadsheet,
  History,
  Menu,
  X,
  Play,
  Printer,
  Loader2,
  Check,
} from 'lucide-react';
import type {
  ActiveTab,
  BillingReport,
  ProjectInfo,
  RateCardItem,
  UploadedImage,
} from './types';
import { DEFAULT_PROJECT_INFO, DEFAULT_RATE_CARD } from './utils/format';
import { SiteSetupView } from './components/SiteSetupView';
import { RateCardView } from './components/RateCardView';
import { BillingDashboardView } from './components/BillingDashboardView';
import { SavedBillsView } from './components/SavedBillsView';
import { PrintInvoiceSheet } from './components/PrintInvoiceSheet';

const STORAGE_KEYS = {
  projectInfo: 'sitemeasure_project_info_v1',
  rateCard: 'sitemeasure_rate_card_v1',
  history: 'sitemeasure_bill_history_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function stripDataUrlPrefix(dataUrl: string): string {
  const idx = dataUrl.indexOf(',');
  return idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('setup');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [projectInfo, setProjectInfo] = useState<ProjectInfo>(() =>
    loadFromStorage(STORAGE_KEYS.projectInfo, DEFAULT_PROJECT_INFO)
  );
  const [rateCard, setRateCard] = useState<RateCardItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.rateCard, DEFAULT_RATE_CARD)
  );
  const [billHistory, setBillHistory] = useState<BillingReport[]>(() =>
    loadFromStorage(STORAGE_KEYS.history, [])
  );

  const [blueprintImage, setBlueprintImage] = useState<UploadedImage | null>(null);
  const [sitePhotoImage, setSitePhotoImage] = useState<UploadedImage | null>(null);
  const [activeReport, setActiveReport] = useState<BillingReport | null>(() => {
    const stored = loadFromStorage<BillingReport[]>(STORAGE_KEYS.history, []);
    return stored.length > 0 ? stored[0] : null;
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStage, setAnalysisStage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.projectInfo, JSON.stringify(projectInfo));
    } catch {
      // Ignore storage quota errors
    }
  }, [projectInfo]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.rateCard, JSON.stringify(rateCard));
    } catch {
      // Ignore storage quota errors
    }
  }, [rateCard]);

  useEffect(() => {
    try {
      // Omit large base64 previews when persisting history so localStorage stays lean
      const compactHistory = billHistory.slice(0, 15).map((entry) => ({
        ...entry,
        blueprintPreviewUrl: undefined,
        sitePhotoPreviewUrl: undefined,
      }));
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(compactHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [billHistory]);

  const handleAnalyze = async () => {
    setErrorMessage(null);

    if (!blueprintImage) {
      setErrorMessage('Please upload Image 1 (Approved Floor Plan / Blueprint) before analyzing.');
      setActiveTab('setup');
      return;
    }
    if (!sitePhotoImage) {
      setErrorMessage('Please upload Image 2 (Actual On-Site Work Photo) before analyzing.');
      setActiveTab('setup');
      return;
    }

    const validRateItems = rateCard.filter((item) => item.description.trim().length > 0);
    if (validRateItems.length === 0) {
      setErrorMessage('Please configure at least one work item in the Rate Card (BOQ).');
      setActiveTab('rates');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisStage(
      'નકશાના માપ અને રૂમની વિગતો વાંચી રહ્યા છીએ... (Reading floor plan dimensions & comparing site progress)'
    );

    const stageTimer = window.setTimeout(() => {
      setAnalysisStage(
        'કામની ટકાવારી અને બિલની ગણતરી થઈ રહી છે... (Calculating BOQ quantities, progress %, and INR billing)'
      );
    }, 4500);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          blueprintImage: {
            mimeType: blueprintImage.mimeType,
            base64Data: stripDataUrlPrefix(blueprintImage.dataUrl),
          },
          sitePhotoImage: {
            mimeType: sitePhotoImage.mimeType,
            base64Data: stripDataUrlPrefix(sitePhotoImage.dataUrl),
          },
          projectInfo,
          rateCard: validRateItems,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        if (response.status === 404 || response.status === 405) {
          throw new Error(
            'The /api/analyze backend endpoint is not available on this host. GitHub Pages only serves static files—please deploy or open this app on AI Studio / Cloud Run (Node.js) to run AI measurements.'
          );
        }
        throw new Error(`Unexpected server response (HTTP ${response.status}). Please retry.`);
      }

      const payload = (await response.json()) as { report?: BillingReport; error?: string };

      if (!response.ok || !payload.report) {
        throw new Error(
          payload.error || `Measurement request failed with status ${response.status}.`
        );
      }

      const enrichedReport: BillingReport = {
        ...payload.report,
        blueprintPreviewUrl: blueprintImage.dataUrl,
        sitePhotoPreviewUrl: sitePhotoImage.dataUrl,
      };

      setActiveReport(enrichedReport);
      setBillHistory((prev) => [enrichedReport, ...prev.filter((b) => b.id !== enrichedReport.id)]);
      setActiveTab('report');
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to complete measurement analysis. Please check your connection and retry.'
      );
    } finally {
      window.clearTimeout(stageTimer);
      setIsAnalyzing(false);
      setAnalysisStage('');
    }
  };

  const handleUpdateActiveReport = (updated: BillingReport) => {
    setActiveReport(updated);
    setBillHistory((prev) => prev.map((entry) => (entry.id === updated.id ? updated : entry)));
  };

  const handleDeleteHistoryItem = (id: string) => {
    setBillHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeReport?.id === id) {
      setActiveReport(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    meta?: string;
  }> = [
    { id: 'setup', label: 'Site & Drawings', icon: Compass },
    { id: 'rates', label: 'Rate Card (BOQ)', icon: TableProperties, meta: `${rateCard.length}` },
    {
      id: 'report',
      label: 'Measurement & Bill',
      icon: FileSpreadsheet,
      meta: activeReport ? `${activeReport.overallProgressPercent.toFixed(0)}%` : undefined,
    },
    {
      id: 'history',
      label: 'Saved Bills',
      icon: History,
      meta: billHistory.length > 0 ? `${billHistory.length}` : undefined,
    },
  ];

  const activeNavLabel = navItems.find((n) => n.id === activeTab)?.label ?? 'Site & Drawings';
  const canQuickAnalyze = Boolean(blueprintImage && sitePhotoImage && rateCard.length > 0 && !isAnalyzing);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand Wordmark */}
      <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => {
            setActiveTab('setup');
            setMobileMenuOpen(false);
          }}
          className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          SiteMeasure
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Workspace sections">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-800 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.meta && (
                <span className="font-mono tabular-nums text-xs text-slate-500 shrink-0">
                  {item.meta}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Workflow Readiness Checklist (real client state) */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-2.5 text-xs">
        <p className="font-semibold text-slate-700">Measurement Readiness</p>
        <ul className="space-y-1.5 text-slate-600">
          <li className="flex items-center justify-between">
            <span>1. Floor Plan</span>
            <span className={blueprintImage ? 'text-emerald-700 font-medium inline-flex items-center gap-1' : 'text-slate-400'}>
              {blueprintImage ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Ready
                </>
              ) : (
                'Pending'
              )}
            </span>
          </li>
          <li className="flex items-center justify-between">
            <span>2. Site Photo</span>
            <span className={sitePhotoImage ? 'text-emerald-700 font-medium inline-flex items-center gap-1' : 'text-slate-400'}>
              {sitePhotoImage ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Ready
                </>
              ) : (
                'Pending'
              )}
            </span>
          </li>
          <li className="flex items-center justify-between">
            <span>3. BOQ Rates</span>
            <span className="font-mono tabular-nums text-slate-800 font-medium">
              {rateCard.length} items
            </span>
          </li>
        </ul>
      </div>
    </div>
  );

  return (
    <>
      {/* Screen Workspace Shell */}
      <div className="no-print min-h-screen flex bg-slate-50 text-slate-900">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/50"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-64 max-w-[82vw] h-full z-10">{sidebarContent}</div>
          </div>
        )}

        {/* Main Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Header Bar (SaaS Top Bar Contract: Breadcrumb left, 1 primary action right) */}
          <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 text-sm text-slate-500 min-w-0"
              >
                <span className="font-semibold text-slate-900 lg:hidden whitespace-nowrap">
                  SiteMeasure
                </span>
                <span className="lg:hidden text-slate-300" aria-hidden="true">
                  /
                </span>
                <span className="hidden sm:inline truncate max-w-[240px] text-slate-600">
                  {projectInfo.projectName || 'Civil Project'}
                </span>
                <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                  /
                </span>
                <span className="font-semibold text-slate-900 truncate">{activeNavLabel}</span>
              </nav>
            </div>

            <div className="shrink-0">
              {activeTab === 'report' && activeReport ? (
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleAnalyze()}
                  disabled={!canQuickAnalyze}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      Analyze &amp; Generate Bill
                    </>
                  )}
                </button>
              )}
            </div>
          </header>

          {/* Main Workspace Viewport */}
          <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-7">
            {activeTab === 'setup' && (
              <SiteSetupView
                projectInfo={projectInfo}
                onProjectInfoChange={setProjectInfo}
                blueprintImage={blueprintImage}
                sitePhotoImage={sitePhotoImage}
                onBlueprintChange={setBlueprintImage}
                onSitePhotoChange={setSitePhotoImage}
                rateCardCount={rateCard.length}
                isAnalyzing={isAnalyzing}
                analysisStage={analysisStage}
                errorMessage={errorMessage}
                onAnalyze={() => void handleAnalyze()}
                onOpenRateCard={() => setActiveTab('rates')}
              />
            )}

            {activeTab === 'rates' && (
              <RateCardView
                items={rateCard}
                onChange={setRateCard}
                onProceedToSetup={() => setActiveTab('setup')}
              />
            )}

            {activeTab === 'report' && (
              <BillingDashboardView
                report={activeReport}
                isAnalyzing={isAnalyzing}
                analysisStage={analysisStage}
                onUpdateReport={handleUpdateActiveReport}
                onBackToSetup={() => setActiveTab('setup')}
                onPrint={handlePrint}
              />
            )}

            {activeTab === 'history' && (
              <SavedBillsView
                history={billHistory}
                activeReportId={activeReport?.id ?? null}
                onSelectReport={(selected) => {
                  setActiveReport(selected);
                  setActiveTab('report');
                }}
                onDeleteReport={handleDeleteHistoryItem}
                onStartNew={() => setActiveTab('setup')}
              />
            )}
          </main>
        </div>
      </div>

      {/* Print-Only A4 Contractor RA Bill / Tax Invoice Layout */}
      <PrintInvoiceSheet report={activeReport} />
    </>
  );
}
