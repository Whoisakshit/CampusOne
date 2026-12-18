import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import client from '../../api/client';
import toast from 'react-hot-toast';
import {
    AlertTriangle,
    Mail,
    Send,
    CheckCircle2,
    Users,
    BookOpen,
    TrendingDown,
    Search,
    ShieldAlert
} from 'lucide-react';

const AttendanceShortageReport = () => {
    const [shortages, setShortages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [search, setSearch] = useState('');

    const fetchShortages = async () => {
        try {
            setLoading(true);
            const res = await client.get('/analytics/attendance-shortage');
            setShortages(res.data || []);
        } catch (err) {
            toast.error('Failed to load attendance shortage report');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchShortages();
    }, []);

    const handleBroadcastAlerts = async () => {
        if (!window.confirm('Send automated attendance shortage warning notifications (email + in-app notice) to all students with < 75% attendance?')) {
            return;
        }

        try {
            setSending(true);
            const res = await client.post('/analytics/send-attendance-alerts');
            toast.success(res.data?.message || 'Warning alerts dispatched successfully!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send alerts');
        } finally {
            setSending(false);
        }
    };

    const handleSingleAlert = async (item) => {
        try {
            toast.loading(`Sending notice to ${item.studentName}...`, { id: 'single-alert' });
            await client.post('/analytics/send-attendance-alerts');
            toast.success(`Warning notice dispatched to ${item.studentName} (${item.studentEmail})!`, { id: 'single-alert' });
        } catch (err) {
            toast.error('Failed to send warning', { id: 'single-alert' });
        }
    };

    const filtered = shortages.filter(s =>
        (s.studentName || '').toLowerCase().includes(search.toLowerCase()) ||
        (s.studentRegNo || '').toLowerCase().includes(search.toLowerCase()) ||
        (s.courseCode || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8 pb-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                        <ShieldAlert className="text-rose-500" size={28} />
                        Attendance Shortage & Warning Console
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
                        GEHU Bhimtal Policy: Minimum 75% Attendance Mandatory for Examination
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        onClick={handleBroadcastAlerts}
                        isLoading={sending}
                        className="bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-2 rounded-2xl px-5 py-3 font-bold text-xs shadow-lg shadow-rose-600/20"
                    >
                        <Mail size={16} />
                        <span>Broadcast Shortage Warnings</span>
                    </Button>
                </div>
            </div>

            {/* Metric Banner Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="flex items-center space-x-4 border-l-4 border-l-rose-500">
                    <div className="p-3 bg-rose-50 dark:bg-rose-950/50 rounded-2xl text-rose-600 dark:text-rose-400">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Students in Shortage</p>
                        <p className="text-2xl font-black text-rose-600 dark:text-rose-400">{shortages.length}</p>
                    </div>
                </Card>

                <Card className="flex items-center space-x-4 border-l-4 border-l-amber-500">
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/50 rounded-2xl text-amber-600 dark:text-amber-400">
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Eligibility Rule</p>
                        <p className="text-2xl font-black text-gray-900 dark:text-white">&lt; 75.0%</p>
                    </div>
                </Card>

                <Card className="flex items-center space-x-4 border-l-4 border-l-indigo-500">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 rounded-2xl text-indigo-600 dark:text-indigo-400">
                        <Mail size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Alert Channels</p>
                        <p className="text-lg font-black text-gray-900 dark:text-white">Email & In-App Portal</p>
                    </div>
                </Card>
            </div>

            {/* Table Card */}
            <Card title="Students With Attendance Shortage" subtitle="Computed real-time from MySQL v_attendance_shortage_list view">
                <div className="flex justify-between items-center mb-4">
                    <div className="relative w-72">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Filter by student, roll no, course..."
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary-500/20"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="py-16 text-center text-gray-400 text-sm">Computing attendance percentages...</div>
                ) : filtered.length === 0 ? (
                    <div className="py-16 text-center text-gray-400 space-y-2">
                        <CheckCircle2 size={40} className="mx-auto text-emerald-400 mb-2" />
                        <p className="font-bold text-base text-gray-700 dark:text-gray-300">All Students Compliant!</p>
                        <p className="text-xs">No students currently fall below the 75% attendance threshold.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50 dark:bg-gray-800/80 font-black text-gray-400 uppercase border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="p-4">Student</th>
                                    <th className="p-4">Contact</th>
                                    <th className="p-4">Course</th>
                                    <th className="p-4 text-center">Attended / Total</th>
                                    <th className="p-4 text-center">Attendance %</th>
                                    <th className="p-4 text-center">Classes to 75%</th>
                                    <th className="p-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 font-medium">
                                {filtered.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                        <td className="p-4 whitespace-nowrap">
                                            <p className="font-bold text-gray-900 dark:text-white">{item.studentName}</p>
                                            <p className="text-[10px] text-gray-400 font-mono">{item.studentRegNo}</p>
                                        </td>
                                        <td className="p-4 whitespace-nowrap text-gray-500">
                                            <p>{item.studentEmail}</p>
                                            <p className="text-[10px] text-gray-400">{item.studentPhone || '---'}</p>
                                        </td>
                                        <td className="p-4 whitespace-nowrap">
                                            <span className="font-bold text-gray-800 dark:text-gray-200">{item.courseCode}</span>
                                            <p className="text-[10px] text-gray-400">{item.courseTitle}</p>
                                        </td>
                                        <td className="p-4 text-center font-mono font-bold whitespace-nowrap">
                                            {item.attendedClasses} / {item.totalClasses}
                                        </td>
                                        <td className="p-4 text-center whitespace-nowrap">
                                            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-900/30">
                                                {item.attendancePercentage?.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="p-4 text-center whitespace-nowrap">
                                            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
                                                +{item.classesNeededFor75} classes
                                            </span>
                                        </td>
                                        <td className="p-4 text-right whitespace-nowrap">
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={() => handleSingleAlert(item)}
                                                className="hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-bold px-3 py-1.5 rounded-xl"
                                            >
                                                <Mail size={12} className="mr-1 inline" /> Send Alert
                                            </Button>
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

export default AttendanceShortageReport;
