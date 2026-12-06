import React, { useEffect, useState } from 'react';
import { Shield, Users, Activity, CheckCircle2, RefreshCw, CreditCard, Check, X } from 'lucide-react';
import { apiFetch } from '../utils/api';

interface AdminDashboardProps {
  token: string | null;
}

export function AdminDashboard({ token }: AdminDashboardProps) {
  const [clients, setClients] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [securityTest, setSecurityTest] = useState<any | null>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [cRes, aRes, sRes, pRes] = await Promise.all([
        apiFetch('/api/admin/clients', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/admin/audit', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/security-test', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/admin/payments', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (cRes.ok) {
        const cData = await cRes.json();
        setClients(cData.clients || []);
      }
      if (aRes.ok) {
        const aData = await aRes.json();
        setAuditLogs(aData.auditLogs || []);
      }
      if (sRes.ok) {
        const sData = await sRes.json();
        setSecurityTest(sData.securityTestResult || null);
      }
      if (pRes.ok) {
        const pData = await pRes.json();
        setPayments(pData.payments || []);
      }
    } catch (err) {
      console.error('Admin fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleApprovePayment = async (paymentId: string) => {
    if (!token) return;
    try {
      const res = await apiFetch(`/api/admin/payments/${paymentId}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        alert('Payment approved successfully! Client subscription activated.');
        fetchData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to approve payment.');
      }
    } catch (err: any) {
      alert(err.message || 'Error approving payment.');
    }
  };

  const handleRejectPayment = async (paymentId: string) => {
    if (!token) return;
    const note = prompt('Enter rejection reason for client:', 'Invalid UTR reference or amount mismatch.');
    if (!note) return;

    try {
      const res = await apiFetch(`/api/admin/payments/${paymentId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rejectionNote: note }),
      });
      if (res.ok) {
        alert('Payment rejected.');
        fetchData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to reject payment.');
      }
    } catch (err: any) {
      alert(err.message || 'Error rejecting payment.');
    }
  };

  const handleEngineerApprove = async (uid: string) => {
    if (!token) return;
    const notes = prompt('Enter engineer approval notes/comments:', 'Site measurements and architectural drawings verified.');
    try {
      const res = await apiFetch(`/api/admin/engineer-approve/${uid}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ notes })
      });
      if (res.ok) {
        alert('Engineer approval granted successfully!');
        fetchData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to approve engineer review.');
      }
    } catch (err: any) {
      alert(err.message || 'Error approving engineer review.');
    }
  };

  const handleEngineerReject = async (uid: string) => {
    if (!token) return;
    const notes = prompt('Enter engineer rejection reason:', 'Blueprint measurements exceed permissible limits.');
    if (!notes) return;
    try {
      const res = await apiFetch(`/api/admin/engineer-reject/${uid}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ notes })
      });
      if (res.ok) {
        alert('Engineer review rejected.');
        fetchData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to reject engineer review.');
      }
    } catch (err: any) {
      alert(err.message || 'Error rejecting engineer review.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-600" />
            Admin & Tenant Governance Dashboard
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Verify client UPI payments, manage accounts, and review audit logs.
          </p>
        </div>
        <button
          onClick={fetchData}
          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs px-3 py-2 rounded-lg border border-indigo-200 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Payment Verification Queue */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-indigo-600" />
          UPI Payment Verification Queue ({payments.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-slate-100 text-slate-700 text-xs uppercase font-semibold">
              <tr>
                <th className="p-3 border">Client Email</th>
                <th className="p-3 border">Plan</th>
                <th className="p-3 border">Amount</th>
                <th className="p-3 border">UTR Reference</th>
                <th className="p-3 border">Date</th>
                <th className="p-3 border">Status</th>
                <th className="p-3 border text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700 text-xs">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-3 border font-medium text-slate-900">{p.email}</td>
                  <td className="p-3 border">{p.planName}</td>
                  <td className="p-3 border font-bold text-indigo-700">₹{p.amount?.toLocaleString('en-IN')}</td>
                  <td className="p-3 border font-mono font-bold text-slate-800">{p.utr}</td>
                  <td className="p-3 border text-slate-500">{p.paymentDate}</td>
                  <td className="p-3 border">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      p.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                      p.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3 border text-center">
                    {p.status === 'PAYMENT_SUBMITTED' ? (
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleApprovePayment(p.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 shadow cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleRejectPayment(p.id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 shadow cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-400 font-medium">Processed</span>
                    )}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400">No payment submissions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Test Verification Box */}
      {securityTest && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Multi-Tenant Data Isolation & Security Test Results (Passed)
            </h3>
            <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-1 rounded">
              Tested by: {securityTest.testedBy} ({securityTest.role})
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {securityTest.checks.map((check: any, i: number) => (
              <div key={i} className="bg-white p-3 rounded-lg border border-emerald-200 text-xs flex justify-between items-center">
                <span className="font-medium text-slate-800">{check.name}</span>
                <span className="font-mono text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-[10px]">
                  {check.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clients Management */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" />
          Registered Client Workspaces ({clients.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-slate-100 text-slate-700 text-xs uppercase font-semibold">
              <tr>
                <th className="p-3 border">User UID</th>
                <th className="p-3 border">Email</th>
                <th className="p-3 border">Role</th>
                <th className="p-3 border">Engineer Review</th>
                <th className="p-3 border text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700 text-xs">
              {clients.map((c) => (
                <tr key={c.uid} className="hover:bg-slate-50">
                  <td className="p-3 border font-mono text-slate-500">{c.uid}</td>
                  <td className="p-3 border font-medium text-slate-900">{c.email}</td>
                  <td className="p-3 border">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-700'}`}>
                      {c.role}
                    </span>
                  </td>
                  <td className="p-3 border">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                      Pending Review
                    </span>
                  </td>
                  <td className="p-3 border text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEngineerApprove(c.uid)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 shadow cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve Eng.
                      </button>
                      <button
                        onClick={() => handleEngineerReject(c.uid)}
                        className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 shadow cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit History */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-600" />
          Tenant Isolation & Access Audit Trail
        </h3>
        <div className="space-y-2">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-3 bg-slate-50 border rounded-lg flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className="text-indigo-600 font-bold">[{log.action}]</span>
                <span className="text-slate-700">{log.details}</span>
              </div>
              <span className="text-slate-400">{new Date(log.timestamp).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
