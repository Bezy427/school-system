import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    CalendarCheck,
    RefreshCw,
    GraduationCap,
    CheckCircle2,
    XCircle,
    Clock3,
    FileCheck2,
    Filter,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const STATUS_STYLES = {
    PRESENT: "bg-green-50 text-green-700 ring-green-200",
    ABSENT: "bg-red-50 text-red-700 ring-red-200",
    LATE: "bg-amber-50 text-amber-700 ring-amber-200",
    EXCUSED: "bg-blue-50 text-blue-700 ring-blue-200",
};

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

async function fetchStudentData(endpoint) {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Your session has expired. Please log in again.");

    const response = await fetch(`${API_URL}${endpoint}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) throw new Error("Your session has expired. Please log in again.");
        if (response.status === 403) throw new Error("You are not authorised to view this attendance information.");
        throw new Error(`Unable to load attendance (HTTP ${response.status}).`);
    }
    return response.json();
}

function SummaryCard({ title, value, icon: Icon, tone, helper }) {
    return (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="mt-2 text-3xl font-extrabold text-gray-800">{value}</p>
                    <p className="mt-1 text-xs text-gray-400">{helper}</p>
                </div>
                <div className={`rounded-xl p-3 ${tone}`}><Icon size={22} /></div>
            </div>
        </div>
    );
}

export default function StudentAttendance() {
    const navigate = useNavigate();
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [academicYear, setAcademicYear] = useState("ALL");
    const [subject, setSubject] = useState("ALL");
    const [status, setStatus] = useState("ALL");

    const loadAttendance = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError("");
        try {
            const data = await fetchStudentData("/attendance/student/my-attendance");
            if (!Array.isArray(data)) throw new Error("The server returned an unexpected attendance response.");
            setRecords(data);
        } catch (err) {
            setError(err.message || "Failed to load your attendance records.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadAttendance();
    }, []);

    const years = useMemo(() => [...new Set(records.map((r) => String(r.academicYear || "")).filter(Boolean))].sort((a, b) => Number(b) - Number(a)), [records]);
    const subjects = useMemo(() => [...new Set(records.map((r) => r.subjectName).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [records]);

    const filteredRecords = useMemo(() => records.filter((record) =>
        (academicYear === "ALL" || String(record.academicYear) === academicYear) &&
        (subject === "ALL" || record.subjectName === subject) &&
        (status === "ALL" || String(record.status).toUpperCase() === status)
    ).sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))), [records, academicYear, subject, status]);

    const summary = useMemo(() => {
        const total = filteredRecords.length;
        const count = (value) => filteredRecords.filter((r) => String(r.status || "").toUpperCase() === value).length;
        const present = count("PRESENT");
        const late = count("LATE");
        return {
            total,
            present,
            absent: count("ABSENT"),
            late,
            excused: count("EXCUSED"),
            percentage: total ? ((present + late) / total) * 100 : 0,
        };
    }, [filteredRecords]);

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#650d27] p-3 text-yellow-300"><GraduationCap size={25} /></div>
                        <div>
                            <p className="font-extrabold tracking-wide text-[#650d27]">DOMBOTOMBO</p>
                            <p className="text-[10px] font-semibold tracking-widest text-gray-500">GOVERNMENT PRIMARY SCHOOL</p>
                        </div>
                    </div>
                    <button onClick={logout} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50">Log out</button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Link to="/students" className="inline-flex items-center gap-2 text-sm font-semibold text-[#790d29] hover:underline">
                    <ArrowLeft size={17} /> Back to student dashboard
                </Link>

                <section className="mt-5 rounded-2xl bg-gradient-to-r from-[#650d27] to-[#8b1738] p-6 text-white shadow-sm sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 text-yellow-300"><CalendarCheck size={20} /><span className="text-xs font-bold uppercase tracking-[0.18em]">Student portal</span></div>
                            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">My Attendance</h1>
                            <p className="mt-2 max-w-2xl text-sm text-white/80">Review your attendance record, monitor your attendance rate and filter your history by year or subject.</p>
                        </div>
                        <button onClick={() => loadAttendance(true)} disabled={refreshing || loading} className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-bold text-[#650d27] transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60">
                            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} /> Refresh records
                        </button>
                    </div>
                </section>

                {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

                <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    <SummaryCard title="Attendance rate" value={`${summary.percentage.toFixed(1)}%`} icon={CalendarCheck} tone="bg-[#790d29]/10 text-[#790d29]" helper="Present and late records" />
                    <SummaryCard title="Present" value={summary.present} icon={CheckCircle2} tone="bg-green-50 text-green-700" helper="Days marked present" />
                    <SummaryCard title="Absent" value={summary.absent} icon={XCircle} tone="bg-red-50 text-red-700" helper="Days marked absent" />
                    <SummaryCard title="Late" value={summary.late} icon={Clock3} tone="bg-amber-50 text-amber-700" helper="Days marked late" />
                    <SummaryCard title="Excused" value={summary.excused} icon={FileCheck2} tone="bg-blue-50 text-blue-700" helper={`${summary.total} filtered records`} />
                </section>

                <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex items-center gap-2"><Filter size={19} className="text-[#790d29]" /><h2 className="font-bold text-gray-800">Filter attendance history</h2></div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <label className="text-sm font-semibold text-gray-600">Academic year
                            <select value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 font-normal text-gray-700 outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10">
                                <option value="ALL">All academic years</option>
                                {years.map((year) => <option key={year} value={year}>{year}</option>)}
                            </select>
                        </label>
                        <label className="text-sm font-semibold text-gray-600">Subject
                            <select value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 font-normal text-gray-700 outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10">
                                <option value="ALL">All subjects</option>
                                {subjects.map((name) => <option key={name} value={name}>{name}</option>)}
                            </select>
                        </label>
                        <label className="text-sm font-semibold text-gray-600">Attendance status
                            <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 font-normal text-gray-700 outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10">
                                <option value="ALL">All statuses</option>
                                <option value="PRESENT">Present</option>
                                <option value="ABSENT">Absent</option>
                                <option value="LATE">Late</option>
                                <option value="EXCUSED">Excused</option>
                            </select>
                        </label>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                        <p className="text-sm text-gray-500">Showing <span className="font-bold text-gray-800">{filteredRecords.length}</span> of {records.length} records</p>
                        <button onClick={() => { setAcademicYear("ALL"); setSubject("ALL"); setStatus("ALL"); }} className="text-sm font-semibold text-[#790d29] hover:underline">Clear filters</button>
                    </div>
                </section>

                <section className="mt-8 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
                        <div><h2 className="font-bold text-gray-800">Attendance history</h2><p className="mt-1 text-sm text-gray-500">Your recorded attendance by date and subject.</p></div>
                        <span className="rounded-full bg-[#790d29]/5 px-3 py-1.5 text-xs font-bold text-[#790d29]">{summary.total} records</span>
                    </div>
                    {loading ? <div className="p-10 text-center text-sm text-gray-500">Loading attendance history...</div> : filteredRecords.length === 0 ? <div className="p-10 text-center"><CalendarCheck className="mx-auto text-gray-300" size={35} /><p className="mt-3 font-semibold text-gray-700">No attendance records found</p><p className="mt-1 text-sm text-gray-500">Try changing the filters or check again later.</p></div> : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[680px] text-left text-sm">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                                    <tr><th className="px-6 py-4">Date</th><th className="px-6 py-4">Subject</th><th className="px-6 py-4">Academic year</th><th className="px-6 py-4">Status</th></tr>
                                </thead>
                                <tbody>
                                    {filteredRecords.map((record) => {
                                        const recordStatus = String(record.status || "UNKNOWN").toUpperCase();
                                        return <tr key={record.id} className="border-t border-gray-100 hover:bg-gray-50/70">
                                            <td className="whitespace-nowrap px-6 py-4 font-semibold text-gray-700">{formatDate(record.date)}</td>
                                            <td className="px-6 py-4 text-gray-600">{record.subjectName || "—"}</td>
                                            <td className="px-6 py-4 text-gray-600">{record.academicYear || "—"}</td>
                                            <td className="px-6 py-4"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${STATUS_STYLES[recordStatus] || "bg-gray-100 text-gray-600 ring-gray-200"}`}>{recordStatus}</span></td>
                                        </tr>;
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}