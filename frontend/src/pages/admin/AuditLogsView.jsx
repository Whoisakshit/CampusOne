import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import client from '../../api/client';
import toast from 'react-hot-toast';
import {
    ShieldCheck,
    History,
    RefreshCw,
    Database,
    Clock,
    User,
    ArrowRight
} from 'lucide-react';

const AuditLogsView = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const res = await client.get('/audit-logs/recent');
            setLogs(res.data || []);
        } catch (err) {
            toast.error('Failed to load audit logs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const getActionBadge = (action) => {
        switch (action) {
            case 'UPDATE':
                return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">UPDATE</span>;
            case 'INSERT':
                return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">INSERT</span>;
            case 'DELETE':
                return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300">DELETE</span>;
            default:
                return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-800">{action}</span>;
        }
    };

    return (
        <div className="space-y-8 pb-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                        <History className="text-primary-500" size={28} />
                        DBMS Audit Trail & Change Log
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
                        Automated MySQL Database Triggers Tracking Table Mutations (Old vs New Values)
                    </p>
                </div>
                <Button onClick={fetchLogs} variant="secondary" className="rounded-xl p-2.5 flex items-center gap-2">
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    <span className="text-xs font-bold">Refresh Trail</span>
                </Button>
            </div>

            {/* Explainer Card */}
            <Card className="bg-slate-900 text-white border-none shadow-xl">
                <div className="p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-white/10 rounded-2xl text-emerald-400">
                            <Database size={24} />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-white">Database Triggers Activated</h3>
                            <p className="text-xs text-white/60 mt-0.5">
                                Triggers <code className="text-emerald-300">trg_audit_results_update</code>, <code className="text-emerald-300">trg_audit_fees_update</code>, and <code className="text-emerald-300">trg_audit_students_update</code> continuously persist change records into <code className="text-indigo-300">audit_logs</code> table.
                            </p>
                        </div>
                    </div>
                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-500/30 shrink-0">
                        Active Auditing
                    </span>
                </div>
            </Card>

            {/* Audit Logs Table */}
            <Card title="Recent Mutation Logs" subtitle="Querying MySQL v_audit_trail view">
                {loading ? (
                    <div className="py-16 text-center text-gray-400 text-sm">Fetching audit entries...</div>
                ) : logs.length === 0 ? (
                    <div className="py-16 text-center text-gray-400 space-y-2">
                        <History size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                        <p className="font-bold text-base text-gray-700 dark:text-gray-300">No Mutations Recorded Yet</p>
                        <p className="text-xs">Database updates on marks, fees, or students will automatically appear here.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto mt-4">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50 dark:bg-gray-800/80 font-black text-gray-400 uppercase border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="p-4">Timestamp</th>
                                    <th className="p-4">Table</th>
                                    <th className="p-4 text-center">Action</th>
                                    <th className="p-4">Changed By</th>
                                    <th className="p-4">Previous Value (OLD)</th>
                                    <th className="p-4">New Value (NEW)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 font-mono">
                                {logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                                        <td className="p-4 whitespace-nowrap text-gray-500 text-[11px]">
                                            {new Date(log.createdAt).toLocaleString()}
                                        </td>
                                        <td className="p-4 whitespace-nowrap font-bold text-gray-900 dark:text-white">
                                            {log.tableName}
                                        </td>
                                        <td className="p-4 text-center whitespace-nowrap">
                                            {getActionBadge(log.action)}
                                        </td>
                                        <td className="p-4 whitespace-nowrap text-gray-600 dark:text-gray-300 font-sans">
                                            {log.changedBy || 'System Trigger'}
                                        </td>
                                        <td className="p-4 max-w-xs text-rose-600 dark:text-rose-400 break-all text-[11px]">
                                            {log.oldValues || '---'}
                                        </td>
                                        <td className="p-4 max-w-xs text-emerald-600 dark:text-emerald-400 break-all text-[11px]">
                                            {log.newValues || '---'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default AuditLogsView;
