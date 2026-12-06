import React from 'react';
import { Building2, ShieldCheck, GitCompare, FileSpreadsheet, CheckCircle, ArrowRight, Lock } from 'lucide-react';

interface LandingScreenProps {
  onOpenAuth: () => void;
}

export function LandingScreen({ onOpenAuth }: LandingScreenProps) {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      {/* Top Bar */}
      <header className="max-w-7xl w-full mx-auto p-6 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-600/30">
            AI
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">SiteMeasure AI</h1>
            <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">Aivanta Technologies</p>
          </div>
        </div>
        <button
          onClick={onOpenAuth}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 cursor-pointer"
        >
          <Lock className="w-4 h-4" />
          <span>Client Sign In / Register</span>
        </button>
      </header>

      {/* Hero Content */}
      <main className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950 border border-indigo-800 text-indigo-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>Secure Multi-Tenant Civil SaaS & AI Quantity Surveying</span>
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Autonomous Construction Measurement & <span className="text-indigo-400">RA Bill Billing SaaS</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
            Compare architectural blueprints, evaluate site progress snapshots with multimodal Gemini AI, generate Difference & Full Revised Bills, and verify subscriptions securely.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <button
              onClick={onOpenAuth}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base px-8 py-3.5 rounded-xl shadow-xl shadow-indigo-600/40 transition flex items-center gap-2.5 cursor-pointer"
            >
              <span>Get Started / Access Portal</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-800 text-slate-400 text-xs">
            <div>
              <div className="text-white font-bold text-lg">100%</div>
              <div>Tenant Data Isolation</div>
            </div>
            <div>
              <div className="text-white font-bold text-lg">Gemini 3.5</div>
              <div>Multimodal AI Engine</div>
            </div>
            <div>
              <div className="text-white font-bold text-lg">IS 1200</div>
              <div>Standard QS Compliance</div>
            </div>
          </div>
        </div>

        {/* Right Preview Card */}
        <div className="lg:col-span-5 bg-slate-800/80 border border-slate-700/80 rounded-3xl p-8 shadow-2xl space-y-6 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-slate-700 pb-4">
            <span className="text-sm font-bold text-slate-200">Secure Client Access Portal</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>

          <div className="space-y-4 text-sm text-slate-300">
            <div className="flex items-start gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-700/50">
              <GitCompare className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Old vs New Drawing Comparison</p>
                <p className="text-xs text-slate-400">Extract quantity differences & generate additional work bills.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-700/50">
              <FileSpreadsheet className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Interim RA Bill Generator</p>
                <p className="text-xs text-slate-400">Retention deductions, GST breakdown, and print-ready invoices.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-700/50">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Verified UPI & Engineer Review</p>
                <p className="text-xs text-slate-400">Dual security gating ensures trusted enterprise access.</p>
              </div>
            </div>
          </div>

          <button
            onClick={onOpenAuth}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl shadow-lg transition text-center block cursor-pointer"
          >
            Sign In to Workspace ↗
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto p-6 border-t border-slate-800 text-center text-xs text-slate-500">
        © 2026 Aivanta Technologies. All rights reserved. SiteMeasure AI Autonomous Quantity Surveying SaaS.
      </footer>
    </div>
  );
}
