import React, { useState } from 'react';
import { Building2, Plus, Search, Trash2, Edit3, CheckCircle, FolderKanban, Calendar, DollarSign, ArrowRight } from 'lucide-react';
import type { ProjectEntity, ProjectInfo } from '../types';

interface ProjectManagerViewProps {
  projects: ProjectEntity[];
  currentProjectId: string;
  onSelectProject: (id: string) => void;
  onCreateProject: (proj: Omit<ProjectEntity, 'id' | 'createdAt'>) => void;
  onUpdateProject: (proj: ProjectEntity) => void;
  onDeleteProject: (id: string) => void;
  onNavigateToSetup: () => void;
}

export function ProjectManagerView({
  projects,
  currentProjectId,
  onSelectProject,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onNavigateToSetup,
}: ProjectManagerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [projectName, setProjectName] = useState('');
  const [clientName, setClientName] = useState('');
  const [siteLocation, setSiteLocation] = useState('');
  const [contractorName, setContractorName] = useState('');
  const [workOrderNo, setWorkOrderNo] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [completionDate, setCompletionDate] = useState(new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString().slice(0, 10));
  const [contractAmount, setContractAmount] = useState('1500000');
  const [status, setStatus] = useState<'ACTIVE' | 'ARCHIVED' | 'COMPLETED'>('ACTIVE');

  const resetForm = () => {
    setProjectName('');
    setClientName('');
    setSiteLocation('');
    setContractorName('');
    setWorkOrderNo('');
    setStartDate(new Date().toISOString().slice(0, 10));
    setCompletionDate(new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString().slice(0, 10));
    setContractAmount('1500000');
    setStatus('ACTIVE');
    setIsCreating(false);
    setEditingId(null);
  };

  const handleStartEdit = (p: ProjectEntity) => {
    setEditingId(p.id);
    setProjectName(p.projectName);
    setClientName(p.clientName);
    setSiteLocation(p.siteLocation);
    setContractorName(p.contractorName);
    setWorkOrderNo(p.workOrderNo || '');
    setStartDate(p.startDate || new Date().toISOString().slice(0, 10));
    setCompletionDate(p.completionDate || new Date().toISOString().slice(0, 10));
    setContractAmount(String(p.contractAmount || 0));
    setStatus(p.status || 'ACTIVE');
    setIsCreating(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim()) {
      alert('Project Name is required.');
      return;
    }

    if (editingId) {
      const existing = projects.find(p => p.id === editingId);
      if (existing) {
        onUpdateProject({
          ...existing,
          projectName: projectName.trim(),
          clientName: clientName.trim(),
          siteLocation: siteLocation.trim(),
          contractorName: contractorName.trim(),
          workOrderNo: workOrderNo.trim(),
          startDate,
          completionDate,
          contractAmount: parseFloat(contractAmount) || 0,
          status,
        });
      }
    } else {
      onCreateProject({
        projectName: projectName.trim(),
        clientName: clientName.trim(),
        siteLocation: siteLocation.trim(),
        contractorName: contractorName.trim(),
        workOrderNo: workOrderNo.trim(),
        startDate,
        completionDate,
        contractAmount: parseFloat(contractAmount) || 0,
        status,
      });
    }
    resetForm();
  };

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.siteLocation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 backdrop-blur-md">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-indigo-400" />
            Multi-Project Management (પ્રોજેક્ટ મેનેજમેન્ટ)
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Create, switch, and manage independent construction projects with isolated drawings, BOQ, measurements, and RA bills.
          </p>
        </div>
        <button
          onClick={() => { resetForm(); setIsCreating(true); }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 cursor-pointer shrink-0 transition"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create New Project (નવો પ્રોજેક્ટ)</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-800/60 border border-slate-700/60 p-4 rounded-xl">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects, clients, locations..."
            className="w-full bg-slate-900/80 border border-slate-700 text-white text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-300 font-medium">Status:</span>
          {['ALL', 'ACTIVE', 'COMPLETED', 'ARCHIVED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                statusFilter === st ? 'bg-indigo-600 text-white shadow' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Project Form Modal / Drawer */}
      {isCreating && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto text-white">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-400" />
                {editingId ? 'Edit Project Details' : 'Create New Construction Project'}
              </h3>
              <button onClick={resetForm} className="text-slate-400 hover:text-white font-bold text-xl cursor-pointer">×</button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Project Name *</label>
                  <input
                    type="text"
                    required
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="e.g. Shreeji Heights Residential"
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Client Name</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Patel Infra Developers"
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Site Location</label>
                  <input
                    type="text"
                    value={siteLocation}
                    onChange={(e) => setSiteLocation(e.target.value)}
                    placeholder="e.g. Sindhu Bhavan Road, Ahmedabad"
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Contractor / Agency</label>
                  <input
                    type="text"
                    value={contractorName}
                    onChange={(e) => setContractorName(e.target.value)}
                    placeholder="e.g. Narmada Civil Engineers"
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Work Order No.</label>
                  <input
                    type="text"
                    value={workOrderNo}
                    onChange={(e) => setWorkOrderNo(e.target.value)}
                    placeholder="WO/2026/041"
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Completion Date</label>
                  <input
                    type="date"
                    value={completionDate}
                    onChange={(e) => setCompletionDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Contract Amount (₹)</label>
                  <input
                    type="number"
                    value={contractAmount}
                    onChange={(e) => setContractAmount(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Project Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-lg"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold shadow cursor-pointer"
                >
                  {editingId ? 'Update Project' : 'Save & Initialize Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((p) => {
          const isCurrent = p.id === currentProjectId;
          return (
            <div
              key={p.id}
              className={`bg-slate-800/80 border rounded-2xl p-6 shadow-xl space-y-4 backdrop-blur-md transition-all ${
                isCurrent ? 'border-indigo-500 ring-2 ring-indigo-500/30 bg-slate-800' : 'border-slate-700/80 hover:border-slate-600'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    p.status === 'ACTIVE' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                    p.status === 'COMPLETED' ? 'bg-blue-950 text-blue-400 border border-blue-800' : 'bg-slate-700 text-slate-300'
                  }`}>
                    {p.status}
                  </span>
                  <h3 className="text-base font-bold text-white mt-2">{p.projectName}</h3>
                  <p className="text-xs text-indigo-300 font-medium">{p.clientName || 'Independent Client'}</p>
                </div>
                {isCurrent && (
                  <span className="flex items-center gap-1 bg-indigo-950 border border-indigo-700 text-indigo-300 text-[10px] font-bold px-2 py-1 rounded-lg">
                    <CheckCircle className="w-3 h-3 text-indigo-400" /> Active
                  </span>
                )}
              </div>

              <div className="space-y-1.5 text-xs text-slate-300 border-t border-slate-700/60 pt-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Site Location:</span>
                  <span className="font-medium text-white truncate max-w-[180px]">{p.siteLocation || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Contractor:</span>
                  <span className="font-medium text-white truncate max-w-[180px]">{p.contractorName || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Contract Value:</span>
                  <span className="font-mono font-bold text-emerald-400">₹{p.contractAmount?.toLocaleString('en-IN') || '0'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Timeline:</span>
                  <span className="font-mono text-slate-300">{p.startDate} → {p.completionDate}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-700/60 gap-2">
                {!isCurrent ? (
                  <button
                    onClick={() => { onSelectProject(p.id); onNavigateToSetup(); }}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2 rounded-xl shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Switch &amp; Open</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={onNavigateToSetup}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 rounded-xl shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Open Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  onClick={() => handleStartEdit(p)}
                  className="p-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl transition cursor-pointer"
                  title="Edit Project"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    if (projects.length <= 1) {
                      alert('You must keep at least one project.');
                      return;
                    }
                    if (confirm(`Are you sure you want to delete project "${p.projectName}"?`)) {
                      onDeleteProject(p.id);
                    }
                  }}
                  className="p-2 bg-red-950/60 hover:bg-red-900 text-red-400 rounded-xl transition cursor-pointer"
                  title="Delete Project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {filteredProjects.length === 0 && (
          <div className="col-span-full bg-slate-800/40 border border-slate-700/60 rounded-2xl p-12 text-center space-y-3">
            <FolderKanban className="w-10 h-10 text-slate-500 mx-auto" />
            <h3 className="text-base font-bold text-white">No projects found</h3>
            <p className="text-xs text-slate-400">Create a new construction project to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
