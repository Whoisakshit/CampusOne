import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import client from '../../api/client';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
    FileCheck,
    Send,
    Clock,
    CheckCircle2,
    XCircle,
    UserCheck,
    Building2,
    Calendar,
    AlertCircle,
    Plus
} from 'lucide-react';

const ApprovalWorkflow = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showModal, setShowModal] = useState(false);

    const [form, setForm] = useState({
        requestType: 'LEAVE',
        reason: '',
        details: ''
    });

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const res = await client.get('/approvals/my-requests');
            setRequests(res.data || []);
        } catch (err) {
            toast.error('Failed to load approval requests');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.reason.trim()) {
            toast.error('Please specify the reason');
            return;
        }

        try {
            setSubmitting(true);
            await client.post('/approvals', form);
            toast.success('Approval request submitted successfully!');
            setShowModal(false);
            setForm({ requestType: 'LEAVE', reason: '', details: '' });
            fetchRequests();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit request');
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'APPROVED':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                        <CheckCircle2 size={13} /> APPROVED
                    </span>
                );
            case 'PENDING_HOD':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-400">
                        <Clock size={13} /> PENDING HOD
                    </span>
                );
            case 'PENDING_ADVISOR':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
                        <Clock size={13} /> PENDING ADVISOR
                    </span>
                );
            case 'REJECTED':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
                        <XCircle size={13} /> REJECTED
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
                        {status}
                    </span>
                );
        }
    };

    return (
        <div className="space-y-8 pb-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                        <FileCheck className="text-primary-500" size={28} />
                        Leave & Approval Workflows
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
                        Student → Academic Advisor → Department HOD
                    </p>
                </div>
                <Button
                    onClick={() => setShowModal(true)}
                    className="bg-primary-600 hover:bg-primary-700 text-white flex items-center gap-2 rounded-2xl px-5 py-3 font-bold text-sm"
                >
                    <Plus size={16} />
                    <span>Apply for Approval</span>
                </Button>
            </div>

            {/* Workflow Architecture Explainer Card */}
            <Card className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-none shadow-xl">
                <div className="p-6 md:p-8 space-y-4">
                    <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-widest">
                        <AlertCircle size={16} /> Multi-Stage University Governance Pipeline
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                            <div className="flex items-center gap-2 text-primary-300 font-bold text-sm mb-1">
                                <span className="w-6 h-6 rounded-full bg-primary-500/20 text-primary-300 flex items-center justify-center text-xs">1</span>
                                Student Request
                            </div>
                            <p className="text-xs text-white/70">Submit Leave Application, Bonafide Certificate, or No-Dues Clearance request.</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm mb-1">
                                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-xs">2</span>
                                Advisor Review
                            </div>
                            <p className="text-xs text-white/70">Assigned Faculty Advisor validates attendance, grades, and reasons with comments.</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm mb-1">
                                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs">3</span>
                                Head of Department (HOD)
                            </div>
                            <p className="text-xs text-white/70">Final departmental review and official sanction/clearance certificate approval.</p>
                        </div>
                    </div>
                </div>
            </Card>

            {/* My Requests Table */}
            <Card title="Submitted Approval Requests" subtitle="Live tracking of your leave and clearance requests">
                {loading ? (
                    <div className="py-16 text-center text-gray-400 text-sm">Loading applications...</div>
                ) : requests.length === 0 ? (
                    <div className="py-16 text-center text-gray-400 space-y-2">
                        <FileCheck size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                        <p className="font-bold text-base text-gray-700 dark:text-gray-300">No Applications Submitted</p>
                        <p className="text-xs">Click "Apply for Approval" above to request Leave, Bonafide, or No-Dues clearance.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto mt-4">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50 dark:bg-gray-800/80 font-black text-gray-400 uppercase border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="p-4">Type</th>
                                    <th className="p-4">Reason & Details</th>
                                    <th className="p-4">Submitted Date</th>
                                    <th className="p-4 text-center">Status</th>
                                    <th className="p-4">Advisor Remarks</th>
                                    <th className="p-4">HOD Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 font-medium">
                                {requests.map((req) => (
                                    <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                        <td className="p-4 whitespace-nowrap">
                                            <span className="font-black text-gray-900 dark:text-white uppercase tracking-wider">
                                                {req.requestType.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="p-4 max-w-xs">
                                            <p className="font-bold text-gray-800 dark:text-gray-200">{req.reason}</p>
                                            {req.details && <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{req.details}</p>}
                                        </td>
                                        <td className="p-4 whitespace-nowrap text-gray-500">
                                            {new Date(req.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="p-4 text-center whitespace-nowrap">
                                            {getStatusBadge(req.status)}
                                        </td>
                                        <td className="p-4 text-xs text-gray-600 dark:text-gray-400">
                                            {req.advisorRemarks || <span className="text-gray-300 dark:text-gray-600 italic">Pending review</span>}
                                        </td>
                                        <td className="p-4 text-xs text-gray-600 dark:text-gray-400">
                                            {req.hodRemarks || <span className="text-gray-300 dark:text-gray-600 italic">Pending review</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Application Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-gray-100 dark:border-gray-700 space-y-6"
                    >
                        <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-black text-gray-900 dark:text-white">Submit Approval Request</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-lg font-bold">✕</button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                                    Request Category
                                </label>
                                <select
                                    value={form.requestType}
                                    onChange={(e) => setForm({ ...form, requestType: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500/20"
                                >
                                    <option value="LEAVE">Leave Application (Medical / Personal)</option>
                                    <option value="BONAFIDE">Bonafide Certificate Request</option>
                                    <option value="NO_DUES">Departmental No-Dues Clearance</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                                    Primary Reason / Subject
                                </label>
                                <Input
                                    value={form.reason}
                                    onChange={(e) => setForm({ ...form, reason: e.target.value })}
                                    placeholder="e.g. Leave for family function / Bonafide for education loan"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                                    Additional Specifics / Dates
                                </label>
                                <textarea
                                    value={form.details}
                                    onChange={(e) => setForm({ ...form, details: e.target.value })}
                                    rows={3}
                                    placeholder="e.g. Leave from 20 Nov 2026 to 23 Nov 2026. Attending sister wedding."
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500/20"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3">
                                <Button type="button" variant="secondary" onClick={() => setShowModal(false)} className="rounded-xl px-5">
                                    Cancel
                                </Button>
                                <Button type="submit" isLoading={submitting} className="bg-primary-600 hover:bg-primary-700 text-white rounded-xl px-6">
                                    Submit to Advisor
                                </Button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default ApprovalWorkflow;
