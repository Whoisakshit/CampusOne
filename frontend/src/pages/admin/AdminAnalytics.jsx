import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import client from '../../api/client';
import toast from 'react-hot-toast';
import {
    TrendingUp,
    Users,
    Wallet,
    AlertTriangle,
    BarChart3,
    CheckCircle2,
    BookOpen,
    Mail,
    RefreshCw
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';

const AdminAnalytics = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const res = await client.get('/analytics/dashboard');
            setData(res.data);
        } catch (err) {
            toast.error('Failed to load analytics dashboard data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const handleSendAlerts = async () => {
        if (!window.confirm('Broadcast attendance shortage warning notifications to all eligible students?')) return;
        try {
            setSending(true);
            const res = await client.post('/analytics/send-attendance-alerts');
            toast.success(res.data?.message || 'Warning notices sent!');
        } catch (err) {
            toast.error('Failed to send alerts');
        } finally {
            setSending(false);
        }
    };

    const passChartData = (data?.coursePassRates || []).slice(0, 8).map(c => ({
        name: c.courseCode,
        passPct: c.passPercentage,
        students: c.totalStudents
    }));

    return (
        <div className="space-y-8 pb-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                        <TrendingUp className="text-primary-500" size={28} />
                        Academic & Institutional Analytics
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
                        Executive Dashboard for Admin & HOD • Real-Time SQL Views Integration
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button onClick={fetchAnalytics} variant="secondary" className="rounded-xl p-2.5">
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    </Button>
                    <Button
                        onClick={handleSendAlerts}
                        isLoading={sending}
                        className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold px-4 py-2.5 flex items-center gap-2"
                    >
                        <Mail size={15} />
                        <span>Attendance Warnings Alert</span>
                    </Button>
                </div>
            </div>

            {/* KPI Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="flex items-center space-x-4 border-l-4 border-l-emerald-500">
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl text-emerald-600 dark:text-emerald-400">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Overall Pass Rate</p>
                        <p className="text-2xl font-black text-gray-900 dark:text-white">{data?.overallPassRate || 0}%</p>
                    </div>
                </Card>

                <Card className="flex items-center space-x-4 border-l-4 border-l-rose-500">
                    <div className="p-3 bg-rose-50 dark:bg-rose-950/50 rounded-2xl text-rose-600 dark:text-rose-400">
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Attendance Shortages</p>
                        <p className="text-2xl font-black text-rose-600 dark:text-rose-400">{data?.totalShortageStudents || 0}</p>
                    </div>
                </Card>

                <Card className="flex items-center space-x-4 border-l-4 border-l-indigo-500">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 rounded-2xl text-indigo-600 dark:text-indigo-400">
                        <BookOpen size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Courses Analyzed</p>
                        <p className="text-2xl font-black text-gray-900 dark:text-white">{data?.coursePassRates?.length || 0}</p>
                    </div>
                </Card>

                <Card className="flex items-center space-x-4 border-l-4 border-l-amber-500">
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/50 rounded-2xl text-amber-600 dark:text-amber-400">
                        <Wallet size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Fee Semesters Tracked</p>
                        <p className="text-2xl font-black text-gray-900 dark:text-white">{data?.feeSummaries?.length || 0}</p>
                    </div>
                </Card>
            </div>

            {/* Pass Percentage Visual Bar Chart */}
            <Card title="Course Pass Percentage Breakdown" subtitle="Computed from v_course_pass_percentage SQL view">
                {passChartData.length > 0 ? (
                    <div className="h-80 w-full mt-6">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={passChartData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(156, 163, 175, 0.15)" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 11, fontWeight: 600 }} />
                                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                                <Tooltip
                                    formatter={(value) => [`${value}%`, 'Pass Rate']}
                                    contentStyle={{ borderRadius: '16px', backgroundColor: '#0f172a', color: '#fff', border: 'none' }}
                                />
                                <Bar dataKey="passPct" radius={[6, 6, 0, 0]} barSize={36}>
                                    {passChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={['#10b981', '#6366f1', '#06b6d4', '#f59e0b', '#ec4899', '#8b5cf6'][index % 6]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <div className="py-12 text-center text-gray-400 text-xs">No exam result batches finalized yet.</div>
                )}
            </Card>

            {/* Fee Collection Summary Table */}
            <Card title="Fee Collection Summary by Semester" subtitle="Computed from v_fee_collection_summary SQL view">
                <div className="overflow-x-auto mt-4">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 dark:bg-gray-800/80 font-black text-gray-400 uppercase border-b border-gray-100 dark:border-gray-700">
                            <tr>
                                <th className="p-4">Semester</th>
                                <th className="p-4 text-center">Students Billed</th>
                                <th className="p-4 text-right">Total Billed</th>
                                <th className="p-4 text-right">Total Collected</th>
                                <th className="p-4 text-right">Outstanding</th>
                                <th className="p-4 text-center">Paid / Unpaid</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 font-medium">
                            {(data?.feeSummaries || []).map((fee, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                                    <td className="p-4 font-black text-gray-900 dark:text-white">{fee.semesterName}</td>
                                    <td className="p-4 text-center font-mono">{fee.totalRecords}</td>
                                    <td className="p-4 text-right font-mono font-bold">₹{Number(fee.totalBilled || 0).toLocaleString()}</td>
                                    <td className="p-4 text-right font-mono font-bold text-emerald-600">₹{Number(fee.totalCollected || 0).toLocaleString()}</td>
                                    <td className="p-4 text-right font-mono font-bold text-rose-600">₹{Number(fee.totalOutstanding || 0).toLocaleString()}</td>
                                    <td className="p-4 text-center">
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 mr-1.5">
                                            {fee.paidCount} Paid
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800">
                                            {fee.unpaidCount} Due
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default AdminAnalytics;
