import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import client from '../../api/client';
import toast from 'react-hot-toast';
import {
    FileCheck,
    CheckCircle2,
    XCircle,
    Clock,
    UserCheck,
    Building2,
    AlertCircle,
    Filter
} from 'lucide-react';

const FacultyApprovals = () => {
    const [advisorPending, setAdvisorPending] = useState([]);
    const [hodPending, setHodPending] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('advisor'); // 'advisor' | 'hod'
    const [actionModal, setActionModal] = useState({ open: false, request: null, stage: 'advisor', action: 'APPROVE' });
    const [remarks, setRemarks] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    const fetchPending = async () => {
        try {
            setLoading(true);
            const [advRes, hodRes] = await Promise.all([
                client.get('/approvals/pending-advisor').catch(() => ({ data: [] })),
                client.get('/approvals/pending-hod').catch(() => ({ data: [] }))
            ]);
            setAdvisorPending(advRes.data || []);
            setHodPending(hodRes.data || []);
        } catch (err) {
            toast.error('Failed to load pending approval requests');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPending();
    }, []);

    const handleActionSubmit = async () => {
        if (!actionModal.request) return;
        try {
            setActionLoading(true);
            const endpoint = actionModal.stage === 'advisor'
                ? `/approvals/${actionModal.request.id}/advisor-action`
                : `/approvals/${actionModal.request.id}/hod-action`;

            await client.put(endpoint, {
                action: actionModal.action,
                remarks: remarks || (actionModal.action === 'APPROVE' ? 'Approved by authority' : 'Rejected after review')
            });

            toast.success(`Request successfully ${actionModal.action.toLowerCase()}d!`);
            setActionModal({ open: false, request: null, stage: 'advisor', action: 'APPROVE' });
            setRemarks('');
            fetchPending();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to process action');
        } finally {
            setActionLoading(false);
        }
    };

    const currentList = activeTab === 'advisor' ? advisorPending : hodPending;

    return (
        <div className="space-y-8 pb-16">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                    <FileCheck className="text-emerald-500" size={28} />
                    Approval & Sanction Console
                </h1>
                <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
                    Multi-Tier Academic Governance: Advisor Review & Departmental HOD Clearance
                </p>
            </div>

            {/* Stage Selector Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-700 space-x-6">
                <button
                    onClick={() => setActiveTab('advisor')}
                    className={`pb-3 font-bold text-sm transition-colors relative flex items-center gap-2 ${
                        activeTab === 'advisor'
                            ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600'
                            : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
                    }`}
                >
                    <UserCheck size={16} />
                    <span>Advisor Queue</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                        {advisorPending.length}
                    </span>
                </button>
                <button
                    onClick={() => setActiveTab('hod')}
                    className={`pb-3 font-bold text-sm transition-colors relative flex items-center gap-2 ${
                        activeTab === 'hod'
                            ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600'
                            : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
                    }`}
                >
                    <Building2 size={16} />
                    <span>HOD Final Approval Queue</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
                        {hodPending.length}
                    </span>
                </button>
            </div>

            {/* List Table */}
            <Card title={`${activeTab === 'advisor' ? 'Advisor Review' : 'HOD Approval'} Requests`}>
                {loading ? (
                    <div className="py-16 text-center text-gray-400 text-sm">Loading requests...</div>
                ) : currentList.length === 0 ? (
                    <div className="py-16 text-center text-gray-400 space-y-2">
                        <CheckCircle2 size={40} className="mx-auto text-emerald-400 mb-2" />
                        <p className="font-bold text-base text-gray-700 dark:text-gray-300">All Caught Up!</p>
                        <p className="text-xs">No pending requests awaiting your sign-off in this stage.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto mt-4">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50 dark:bg-gray-800/80 font-black text-gray-400 uppercase border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="p-4">Student</th>
                                    <th className="p-4">Type</th>
                                    <th className="p-4">Reason & Details</th>
                                    <th className="p-4">Submitted Date</th>
                                    {activeTab === 'hod' && <th className="p-4">Advisor Remarks</th>}
                                    <th className="p-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 font-medium">
                                {currentList.map((req) => (
                                    <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                        <td className="p-4 whitespace-nowrap">
                                            <p className="font-bold text-gray-900 dark:text-white">{req.studentName}</p>
                                            <p className="text-[10px] text-gray-400 uppercase tracking-wider">{req.studentRegNo} • {req.departmentName}</p>
                                        </td>
                                        <td className="p-4 whitespace-nowrap">
                                            <span className="font-black text-xs px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
                                                {req.requestType.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="p-4 max-w-sm">
                                            <p className="font-bold text-gray-800 dark:text-gray-200">{req.reason}</p>
                                            {req.details && <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{req.details}</p>}
                                        </td>
                                        <td className="p-4 whitespace-nowrap text-gray-500">
                                            {new Date(req.createdAt).toLocaleDateString()}
                                        </td>
                                        {activeTab === 'hod' && (
                                            <td className="p-4 text-xs text-gray-600 dark:text-gray-400 max-w-xs">
                                                {req.advisorRemarks || 'Endorsed by advisor'}
                                            </td>
                                        )}
                                        <td className="p-4 text-right whitespace-nowrap">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    size="sm"
                                                    onClick={() => setActionModal({ open: true, request: req, stage: activeTab, action: 'APPROVE' })}
                                                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold px-3 py-1.5"
                                                >
                                                    {activeTab === 'advisor' ? 'Approve & Forward' : 'Approve'}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={() => setActionModal({ open: true, request: req, stage: activeTab, action: 'REJECT' })}
                                                    className="hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 rounded-xl text-xs font-bold px-3 py-1.5"
                                                >
                                                    Reject
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Action Confirmation Modal */}
            {actionModal.open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-gray-100 dark:border-gray-700 space-y-4">
                        <h3 className="text-lg font-black text-gray-900 dark:text-white">
                            {actionModal.action === 'APPROVE' ? 'Approve Request' : 'Reject Request'}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Student: <strong>{actionModal.request?.studentName}</strong> ({actionModal.request?.studentRegNo})
                            <br />
                            Type: <strong>{actionModal.request?.requestType}</strong>
                        </p>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                                {actionModal.stage === 'advisor' ? 'Advisor Remarks' : 'HOD Remarks'}
                            </label>
                            <textarea
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                rows={3}
                                placeholder={actionModal.action === 'APPROVE' ? 'Enter approval comments or endorsement...' : 'Specify reason for rejection...'}
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500/20"
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <Button
                                variant="secondary"
                                onClick={() => setActionModal({ open: false, request: null, stage: 'advisor', action: 'APPROVE' })}
                                className="rounded-xl px-4 text-xs font-bold"
                            >
                                Cancel
                            </Button>
                            <Button
                                isLoading={actionLoading}
                                onClick={handleActionSubmit}
                                className={`rounded-xl px-5 text-xs font-bold text-white ${
                                    actionModal.action === 'APPROVE' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                                }`}
                            >
                                Confirm {actionModal.action === 'APPROVE' ? 'Approval' : 'Rejection'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FacultyApprovals;
