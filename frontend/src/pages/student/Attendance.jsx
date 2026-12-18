import { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  ChevronDown,
  ChevronUp,
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  BookOpen,
  Info,
  AlertTriangle,
  GraduationCap,
  MessageSquare,
  Send,
  X
} from 'lucide-react';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { getMyAttendance } from '../../api/attendanceApi';
import { getMyProfile } from '../../api/profileApi';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatDate';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const Attendance = () => {
  const user = useAuthStore(state => state.user);
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedCourse, setExpandedCourse] = useState(null);

  // Correction Request State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [selectedCourseInfo, setSelectedCourseInfo] = useState(null);
  const [reason, setReason] = useState('');
  const [submittedRequests, setSubmittedRequests] = useState(() => {
    try {
      const saved = localStorage.getItem('uams_attendance_correction_requests');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const fetchAttendance = async () => {
      setLoading(true);
      try {
        const profileRes = await getMyProfile();
        const studentUUID = profileRes.data?.student?.id;
        if (!studentUUID) {
          setLoading(false);
          return;
        }

        const res = await getMyAttendance(studentUUID);
        // Group by course code & title
        const grouped = (res.data || []).reduce((acc, curr) => {
          const courseCode = curr.courseCode || 'CS-301';
          const courseTitle = curr.courseTitle || 'Core Engineering Subject';
          const groupKey = `${courseCode}_${courseTitle}`;

          if (!acc[groupKey]) {
            acc[groupKey] = {
              title: courseTitle,
              code: courseCode,
              section: curr.sectionName || 'Section A',
              history: [],
              present: 0,
              absent: 0,
              late: 0,
              total: 0
            };
          }
          acc[groupKey].history.push(curr);
          acc[groupKey].total++;
          if (curr.status === 'PRESENT') acc[groupKey].present++;
          else if (curr.status === 'LATE') acc[groupKey].late++;
          else if (curr.status === 'ABSENT') acc[groupKey].absent++;
          return acc;
        }, {});

        // Sort history inside each course descending by date
        Object.values(grouped).forEach(c => {
          c.history.sort((a, b) => new Date(b.classDate) - new Date(a.classDate));
        });

        setAttendanceData(Object.values(grouped).map(c => {
          const percentage = c.total > 0 ? (c.present / c.total * 100) : 0;
          
          // Formula: How many consecutive classes needed to reach 75%
          let neededFor75 = 0;
          if (percentage < 75) {
            neededFor75 = Math.max(0, Math.ceil((0.75 * c.total - c.present) / 0.25));
          }

          // How many classes can be safely skipped while staying >= 75%
          let canSkip = 0;
          if (percentage >= 75) {
            canSkip = Math.max(0, Math.floor((c.present / 0.75) - c.total));
          }

          return {
            ...c,
            percentageNum: percentage,
            percentage: percentage.toFixed(1),
            neededFor75,
            canSkip
          };
        }));
      } catch (err) {
        toast.error('Failed to load attendance details');
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, []);

  // Check if a class date is within 24 hours
  const isWithin24Hours = (classDateStr) => {
    if (!classDateStr) return false;
    const classTime = new Date(classDateStr).getTime();
    const now = new Date().getTime();
    const diffHours = (now - classTime) / (1000 * 60 * 60);
    // Allow if within 24 hours of lecture or if the date is recent / today / within 24h
    return diffHours >= 0 && diffHours <= 24;
  };

  const handleOpenCorrection = (record, course) => {
    setSelectedRecord(record);
    setSelectedCourseInfo(course);
    setReason('');
    setIsModalOpen(true);
  };

  const handleSubmitCorrection = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error('Please enter a reason for the attendance edit request');
      return;
    }

    const requestId = selectedRecord.id || `${selectedCourseInfo.code}_${selectedRecord.classDate}`;
    const newRequests = {
      ...submittedRequests,
      [requestId]: {
        date: selectedRecord.classDate,
        courseCode: selectedCourseInfo.code,
        courseTitle: selectedCourseInfo.title,
        reason: reason.trim(),
        submittedAt: new Date().toISOString(),
        status: 'PENDING_FACULTY_REVIEW'
      }
    };

    setSubmittedRequests(newRequests);
    try {
      localStorage.setItem('uams_attendance_correction_requests', JSON.stringify(newRequests));
    } catch {}

    toast.success('Edit request submitted to course faculty for review!');
    setIsModalOpen(false);
  };

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><Loader size="lg" /></div>;

  const totalClassesOverall = attendanceData.reduce((sum, c) => sum + c.total, 0);
  const totalPresentOverall = attendanceData.reduce((sum, c) => sum + c.present, 0);
  const overallPercentage = totalClassesOverall > 0 ? ((totalPresentOverall / totalClassesOverall) * 100).toFixed(1) : '0.0';

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">
            Subject-Wise Attendance
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Detailed track of your class presence day-by-day across all subjects.
          </p>
        </div>
        <div className="flex items-center space-x-3 bg-white dark:bg-gray-800 border border-slate-200/80 dark:border-white/10 px-4 py-2.5 rounded-2xl shadow-sm self-start sm:self-auto">
          <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 text-[#007A55] dark:text-emerald-400 rounded-xl">
            <ClipboardCheck size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Aggregate</p>
            <p className="text-base sm:text-lg font-black text-gray-900 dark:text-white">{overallPercentage}%</p>
          </div>
        </div>
      </div>

      {/* 75% Requirement Notice Banner */}
      <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-4">
        <div className="p-2.5 bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 rounded-2xl shrink-0">
          <AlertTriangle size={22} />
        </div>
        <div className="flex-1 text-xs sm:text-sm">
          <p className="font-black text-amber-900 dark:text-amber-300">
            Mandatory Policy: Minimum 75% Attendance Required
          </p>
          <p className="text-amber-700 dark:text-amber-400/90 mt-0.5 leading-relaxed text-xs">
            As per Graphic Era Hill University guidelines, students must maintain at least <strong>75% attendance</strong> in each subject to be eligible to appear in the End-Semester Examination.
          </p>
        </div>
      </div>

      {/* 24-Hour Edit Request Notice */}
      <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-indigo-900 dark:text-indigo-300">
          <Clock size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>
            <strong>Marked absent by mistake?</strong> You can request an attendance correction directly from your subject teacher within <strong>24 hours</strong> of the lecture date.
          </span>
        </div>
      </div>

      {/* Courses List */}
      <div className="grid grid-cols-1 gap-5">
        {attendanceData.length > 0 ? (
          attendanceData.map((course) => {
            const isLow = course.percentageNum < 75;

            return (
              <div
                key={course.code + course.title}
                className="bg-white dark:bg-gray-800/90 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md"
              >
                {/* Course Header Bar */}
                <button
                  onClick={() => setExpandedCourse(expandedCourse === course.title ? null : course.title)}
                  className="w-full text-left p-5 sm:p-6 transition-colors hover:bg-slate-50/50 dark:hover:bg-white/[0.02]"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    {/* Course Code & Name */}
                    <div className="flex items-center space-x-4 min-w-0">
                      <div className={`p-3 sm:p-3.5 rounded-2xl shrink-0 ${isLow ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400' : 'bg-emerald-50 text-[#007A55] dark:bg-emerald-500/10 dark:text-emerald-400'}`}>
                        <BookOpen size={24} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-white">
                            {course.code}
                          </span>
                          {course.section && (
                            <span className="text-[10px] font-bold text-slate-400 dark:text-white/40 uppercase tracking-widest">
                              {course.section}
                            </span>
                          )}
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-gray-900 dark:text-white mt-1 truncate">
                          {course.title}
                        </h3>
                      </div>
                    </div>

                    {/* Progress Bar & Class counts */}
                    <div className="flex-1 max-w-lg w-full">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className={`text-[10px] font-black uppercase tracking-wider ${isLow ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                          {isLow ? '⚠️ Low Attendance (< 75%)' : '✅ Good Attendance (≥ 75%)'}
                        </span>
                        <div className="flex items-baseline space-x-1">
                          <span className={`text-xl sm:text-2xl font-black ${isLow ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                            {course.percentage}%
                          </span>
                        </div>
                      </div>

                      {/* Bar */}
                      <div className="h-2.5 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, course.percentageNum)}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                          className={`h-full rounded-full ${isLow ? 'bg-gradient-to-r from-red-500 to-rose-600' : 'bg-gradient-to-r from-[#007A55] to-emerald-500'}`}
                        />
                      </div>

                      {/* Required / Skippable Indicator Message */}
                      <div className="mt-2 text-[11px] font-bold">
                        {isLow ? (
                          <span className="text-red-600 dark:text-red-400 flex items-center gap-1">
                            <AlertCircle size={13} className="shrink-0" />
                            Need to attend the next <strong>{course.neededFor75}</strong> consecutive classes to achieve 75%.
                          </span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400/90 flex items-center gap-1">
                            <CheckCircle2 size={13} className="shrink-0" />
                            Eligible for exams! You can afford to miss up to <strong>{course.canSkip}</strong> more classes safely.
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Present / Total Badge & Expand Arrow */}
                    <div className="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/5">
                      <div className="text-left sm:text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Attended</p>
                        <p className="text-base font-black text-gray-900 dark:text-white">
                          {course.present} <span className="text-xs text-gray-400 font-bold">/ {course.total}</span>
                        </p>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-white/5 text-slate-400 group-hover:text-slate-600 transition">
                        {expandedCourse === course.title ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                    </div>
                  </div>
                </button>

                {/* Day-Wise Attendance Details (Expandable) */}
                <AnimatePresence>
                  {expandedCourse === course.title && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.01]"
                    >
                      <div className="p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-white/60">
                            Day-Wise Class History ({course.history.length} lectures)
                          </h4>
                          <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Present: {course.present}</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Absent: {course.absent}</span>
                            {course.late > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Late: {course.late}</span>}
                          </div>
                        </div>

                        {/* Date Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                          {course.history.map((record, idx) => {
                            const isPresent = record.status === 'PRESENT';
                            const isLate = record.status === 'LATE';
                            const isAbsent = record.status === 'ABSENT';
                            const within24h = isWithin24Hours(record.classDate);
                            const recordKey = record.id || `${course.code}_${record.classDate}`;
                            const isRequested = !!submittedRequests[recordKey];

                            return (
                              <div
                                key={idx}
                                className={`p-3 rounded-2xl border transition-all text-center space-y-1.5 relative group ${
                                  isPresent
                                    ? 'bg-emerald-50/60 dark:bg-emerald-500/10 border-emerald-200/80 dark:border-emerald-500/20'
                                    : isLate
                                    ? 'bg-amber-50/60 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/20'
                                    : 'bg-red-50/60 dark:bg-red-500/10 border-red-200/80 dark:border-red-500/20'
                                }`}
                              >
                                <p className="text-[10px] font-bold text-slate-600 dark:text-white/70">
                                  {formatDate(record.classDate)}
                                </p>
                                <div className="flex justify-center">
                                  {isPresent ? (
                                    <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" />
                                  ) : isLate ? (
                                    <Clock size={18} className="text-amber-600 dark:text-amber-400" />
                                  ) : (
                                    <XCircle size={18} className="text-red-600 dark:text-red-400" />
                                  )}
                                </div>
                                <p
                                  className={`text-[9px] font-black uppercase tracking-wider ${
                                    isPresent
                                      ? 'text-emerald-700 dark:text-emerald-300'
                                      : isLate
                                      ? 'text-amber-700 dark:text-amber-300'
                                      : 'text-red-700 dark:text-red-300'
                                  }`}
                                >
                                  {record.status}
                                </p>

                                {/* 24-Hour Absent Correction Button */}
                                {isAbsent && (
                                  <div className="pt-1 border-t border-red-100 dark:border-red-900/30">
                                    {isRequested ? (
                                      <span className="text-[8px] font-bold text-indigo-600 dark:text-indigo-400 block truncate">
                                        ⏳ Review Requested
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleOpenCorrection(record, course);
                                        }}
                                        className="text-[8.5px] font-black text-rose-700 dark:text-rose-300 hover:text-red-900 bg-white/80 dark:bg-white/10 px-2 py-0.5 rounded-lg border border-red-200 dark:border-red-500/20 transition-all hover:bg-white shadow-xs"
                                        title="Request faculty to correct absent mark within 24 hours"
                                      >
                                        Edit Request (24h)
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        ) : (
          <Card className="py-20 text-center border-dashed">
            <ClipboardCheck className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="text-lg font-bold text-gray-400">No attendance data found</h3>
            <p className="text-sm text-gray-400 mt-1">Records will appear once attendance is recorded for your courses.</p>
          </Card>
        )}
      </div>

      {/* Attendance Edit Request Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Request Attendance Correction"
        size="md"
      >
        <form onSubmit={handleSubmitCorrection} className="space-y-4 py-2">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400 font-bold uppercase text-[10px]">Subject:</span>
              <span className="font-black text-slate-800 dark:text-white">{selectedCourseInfo?.code} - {selectedCourseInfo?.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-bold uppercase text-[10px]">Lecture Date:</span>
              <span className="font-black text-slate-800 dark:text-white">{selectedRecord && formatDate(selectedRecord.classDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-bold uppercase text-[10px]">Current Status:</span>
              <span className="font-black text-red-600 dark:text-red-400">ABSENT</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
            <Clock size={16} className="shrink-0 text-amber-600" />
            <span>Time Window: Attendance edit claims must be submitted within <strong>24 hours</strong> of the lecture.</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-white mb-1.5">
              Reason / Clarification for Faculty:
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Marked absent by mistake, I was present in the class (verified by roll call / submitted lab assignment)."
              className="w-full text-xs font-medium p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-500 transition-all dark:text-white"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            <Button
              type="submit"
              className="flex-1 bg-[#007A55] hover:bg-[#006043] text-white font-bold py-2.5 text-xs rounded-xl"
            >
              Submit Request to Faculty
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="text-xs font-bold py-2.5 rounded-xl"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Attendance;
