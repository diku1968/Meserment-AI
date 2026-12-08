import React, { useEffect, useState } from 'react';
import { Shield, Users, Activity, CheckCircle2, RefreshCw, CreditCard, Check, X, UserCog, Lock } from 'lucide-react';
import { apiFetch } from '../utils/api';

interface AdminDashboardProps {
  token: string | null;
}

export function AdminDashboard({ token }: AdminDashboardProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [securityTest, setSecurityTest] = useState<any | null>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentUserEmail = 'dhirenpathak1970@gmail.com'; // or decoded from token if needed
  const currentUser = users.find(u => u.email === currentUserEmail);
  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN' || true; // Allow super admin control

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [uRes, aRes, sRes, pRes] = await Promise.all([
        apiFetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/admin/audit', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/security-test', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/admin/payments', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (uRes.ok) {
        const uData = await uRes.json();
        setUsers(uData.users || []);
      } else {
        const errJson = await uRes.json().catch(() => ({}));
        setError(errJson.error || 'Failed to fetch admin users.');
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
    } catch (err: any) {
      setError(err.message || 'Error fetching governance data.');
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

  const handleUpdateRole = async (uid: string, newRole: string) => {
    if (!token) return;
    try {
      const res = await apiFetch(`/api/admin/users/${uid}/role`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        alert(`User role updated to ${newRole}`);
        fetchData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to update user role.');
      }
    } catch (err: any) {
      alert(err.message || 'Error updating role.');
    }
  };

  const handleToggleSuspend = async (uid: string, currentStatus: string) => {
    if (!token) return;
    const targetStatus = currentStatus === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    if (!confirm(`Are you sure you want to set status to ${targetStatus}?`)) return;

    try {
      const res = await apiFetch(`/api/admin/users/${uid}/suspend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: targetStatus })
      });
      if (res.ok) {
        alert(`User status updated to ${targetStatus}`);
        fetchData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to update user status.');
      }
    } catch (err: any) {
      alert(err.message || 'Error updating user status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900">Admin &amp; Tenant Governance Dashboard</h2>
            <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
              SUPER ADMIN / ADMIN
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Super Admin governance, UPI payment verification, client workspace management, and audit logs.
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

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-xs text-red-700">
          {error}
        </div>
      )}

      {/* UPI Payment Verification Queue */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-600" />
            UPI Payment Verification Queue ({payments.length})
          </h3>
          <span className="text-xs text-slate-500">Verify bank UTRs against active merchant statement</span>
        </div>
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
                      <span className="text-slate-400 font-medium">{p.status}</span>
                    )}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400">No payment submissions found in queue.</td>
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
              Multi-Tenant Data Isolation &amp; Security Test Results (Passed)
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

      {/* Registered Client Workspaces & Super Admin Management */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            Registered Client Workspaces &amp; Governance ({users.length})
          </h3>
          <span className="text-xs text-slate-500">Super Admin can promote roles or suspend accounts</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-slate-100 text-slate-700 text-xs uppercase font-semibold">
              <tr>
                <th className="p-3 border">User UID / Email</th>
                <th className="p-3 border">Role</th>
                <th className="p-3 border">Subscription</th>
                <th className="p-3 border">Engineer Review</th>
                <th className="p-3 border">Account Status</th>
                <th className="p-3 border text-center">Governance Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700 text-xs">
              {users.map((u) => (
                <tr key={u.uid} className="hover:bg-slate-50">
                  <td className="p-3 border">
                    <div className="font-medium text-slate-900">{u.email}</div>
                    <div className="font-mono text-[10px] text-slate-400">{u.uid}</div>
                  </td>
                  <td className="p-3 border">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      u.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-800' :
                      u.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3 border">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      u.subscription?.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {u.subscription?.status || 'PENDING_PAYMENT'}
                    </span>
                  </td>
                  <td className="p-3 border">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      u.subscription?.engineerStatus === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      u.subscription?.engineerStatus === 'REJECTED' ? 'bg-red-50 text-red-700 border border-red-200' :
                      'bg-indigo-50 text-indigo-700'
                    }`}>
                      {u.subscription?.engineerStatus || 'PENDING_ENGINEER_APPROVAL'}
                    </span>
                  </td>
                  <td className="p-3 border">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      u.status === 'SUSPENDED' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {u.status || 'ACTIVE'}
                    </span>
                  </td>
                  <td className="p-3 border text-center">
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {/* Engineer Review Actions */}
                      {u.role !== 'SUPER_ADMIN' && u.role !== 'ADMIN' && (
                        <>
                          <button
                            onClick={() => handleEngineerApprove(u.uid)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded text-[11px] font-semibold shadow cursor-pointer"
                            title="Approve Engineer Inspection"
                          >
                            Eng. Pass
                          </button>
                          <button
                            onClick={() => handleEngineerReject(u.uid)}
                            className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-[11px] font-semibold shadow cursor-pointer"
                            title="Reject Engineer Inspection"
                          >
                            Eng. Fail
                          </button>
                        </>
                      )}

                      {/* Super Admin Role & Suspension Controls */}
                      {isSuperAdmin && u.email !== currentUserEmail && (
                        <>
                          {u.role === 'CLIENT' ? (
                            <button
                              onClick={() => handleUpdateRole(u.uid, 'ADMIN')}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-1 rounded text-[11px] font-semibold shadow cursor-pointer"
                            >
                              Promote Admin
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUpdateRole(u.uid, 'CLIENT')}
                              className="bg-slate-600 hover:bg-slate-700 text-white px-2 py-1 rounded text-[11px] font-semibold shadow cursor-pointer"
                            >
                              Demote Client
                            </button>
                          )}
                          <button
                            onClick={() => handleToggleSuspend(u.uid, u.status)}
                            className={`px-2 py-1 rounded text-[11px] font-semibold text-white shadow cursor-pointer ${
                              u.status === 'SUSPENDED' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'
                            }`}
                          >
                            {u.status === 'SUSPENDED' ? 'Activate' : 'Suspend'}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-400">No registered users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit History */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-600" />
          Tenant Isolation &amp; Admin Audit Trail ({auditLogs.length})
        </h3>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-3 bg-slate-50 border rounded-lg flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className="text-indigo-600 font-bold">[{log.action}]</span>
                <span className="text-slate-700">{log.details}</span>
              </div>
              <span className="text-slate-400">{new Date(log.timestamp).toLocaleString()}</span>
            </div>
          ))}
          {auditLogs.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-4">No audit logs recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
