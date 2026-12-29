
import { useCallback, useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
    School,
    LayoutDashboard,
    Users,
    GraduationCap,
    BookOpen,
    CalendarCheck,
    ClipboardList,
    Wallet,
    Bell,
    Settings,
    Menu,
    X,
    ChevronRight,
    LogOut,
    Search,
    CalendarDays,
    RefreshCw,
    Filter,
    CheckCircle2,
    AlertCircle,
    Clock,
    UserRound,
    BookOpenCheck,
    ClipboardCheck,
} from "lucide-react";

import {
    getAllAttendance,
    getAttendanceByAcademicYear,
    getAttendanceByDate,
} from "../../services/attendanceService";

const navigation = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Students", path: "/admin/students", icon: Users },
    { name: "Enrollments", path: "/admin/enrollments", icon: GraduationCap },
    { name: "Teachers", path: "/admin/teachers", icon: Users },
    { name: "Classes", path: "/admin/lectures", icon: BookOpen },
    { name: "Attendance", path: "/admin/attendance", icon: CalendarCheck },
    { name: "Examinations", path: "/admin/exams", icon: ClipboardList },
    { name: "Fees & Payments", path: "/admin/fees", icon: Wallet },
    { name: "Events", path: "/admin/events", icon: CalendarDays },
    { name: "Announcements", path: "/admin/announcements", icon: Bell },
];

const statusStyles = {
    PRESENT: "bg-green-100 text-green-700",
    ABSENT: "bg-red-100 text-red-700",
    LATE: "bg-amber-100 text-amber-700",
    EXCUSED: "bg-blue-100 text-blue-700",
};

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const StatCard = ({ title, value, description, icon: Icon, color }) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm text-gray-500 font-medium">{title}</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-2">
                    {value}
                </h3>
                <p className="text-xs text-gray-400 mt-1">{description}</p>
            </div>

            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={23} />
            </div>
        </div>
    </div>
);

export default function AdminAttendance() {
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [academicYear, setAcademicYear] = useState("");
    const [dateFilter, setDateFilter] = useState("");

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const loadAttendance = useCallback(async () => {
        try {
            setError("");
            setRefreshing(true);

            let data;

            if (dateFilter) {
                data = await getAttendanceByDate(dateFilter);
            } else if (academicYear.trim()) {
                data = await getAttendanceByAcademicYear(
                    academicYear.trim()
                );
            } else {
                data = await getAllAttendance();
            }

            setAttendance(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to load attendance:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Unable to load attendance records. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [academicYear, dateFilter]);

    useEffect(() => {
        loadAttendance();
    }, [loadAttendance]);

    const filteredAttendance = useMemo(() => {
        const query = search.trim().toLowerCase();

        return attendance.filter((record) => {
            const matchesSearch =
                !query ||
                record.studentName?.toLowerCase().includes(query) ||
                record.registrationNumber?.toLowerCase().includes(query) ||
                record.subjectName?.toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === "ALL" ||
                record.status?.toUpperCase() === statusFilter;

            const matchesYear =
                !academicYear.trim() ||
                String(record.academicYear || "") === academicYear.trim();

            return matchesSearch && matchesStatus && matchesYear;
        });
    }, [attendance, search, statusFilter, academicYear]);

    const statistics = useMemo(() => {
        const total = filteredAttendance.length;

        const present = filteredAttendance.filter(
            (record) => record.status?.toUpperCase() === "PRESENT"
        ).length;

        const absent = filteredAttendance.filter(
            (record) => record.status?.toUpperCase() === "ABSENT"
        ).length;

        const late = filteredAttendance.filter(
            (record) => record.status?.toUpperCase() === "LATE"
        ).length;

        const excused = filteredAttendance.filter(
            (record) => record.status?.toUpperCase() === "EXCUSED"
        ).length;

        const percentage = total
            ? Math.round(((present + late) / total) * 100)
            : 0;

        return { total, present, absent, late, excused, percentage };
    }, [filteredAttendance]);

    const clearFilters = () => {
        setSearch("");
        setStatusFilter("ALL");
        setAcademicYear("");
        setDateFilter("");
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#650d27] text-white flex flex-col transform transition-transform duration-300 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                }`}
            >
                <div className="h-20 px-6 flex items-center justify-between border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#d5ad55] flex items-center justify-center text-[#650d27]">
                            <School size={23} />
                        </div>

                        <div>
                            <h1 className="font-bold text-sm tracking-wide">
                                DOMBOTOMBO
                            </h1>
                            <p className="text-[10px] text-white/60 tracking-widest">
                                SCHOOL PORTAL
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden text-white/70"
                        aria-label="Close sidebar"
                    >
                        <X size={21} />
                    </button>
                </div>

                <div className="px-5 py-6">
                    <p className="text-[10px] uppercase tracking-widest text-white/40 font-semibold mb-4">
                        Main Menu
                    </p>

                    <nav className="space-y-1">
                        {navigation.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.path === "/admin"}
                                    onClick={() => setSidebarOpen(false)}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
                                            isActive
                                                ? "bg-[#d5ad55] text-[#650d27] font-semibold shadow-sm"
                                                : "text-white/75 hover:bg-white/10 hover:text-white"
                                        }`
                                    }
                                >
                                    <Icon size={18} />
                                    <span>{item.name}</span>
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                <div className="mt-auto p-5 border-t border-white/10">
                    <NavLink
                        to="/admin/settings"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-white/70 hover:text-white"
                    >
                        <Settings size={18} />
                        Settings
                    </NavLink>

                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/70 hover:text-white"
                    >
                        <LogOut size={18} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 min-w-0">

                {/* Topbar */}
                <header className="h-20 bg-white border-b border-gray-100 px-5 md:px-8 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-gray-600"
                            aria-label="Open sidebar"
                        >
                            <Menu size={24} />
                        </button>

                        <div>
                            <h2 className="font-bold text-gray-800">
                                Attendance Management
                            </h2>
                            <p className="text-xs text-gray-400">
                                School administration
                            </p>
                        </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-sm font-semibold text-gray-800">
                                Principal
                            </p>
                            <p className="text-xs text-gray-400">
                                Administrator
                            </p>
                        </div>

                        <div className="w-10 h-10 rounded-full bg-[#650d27] text-white flex items-center justify-center">
                            <UserRound size={19} />
                        </div>
                    </div>
                </header>

                <div className="p-5 md:p-8 max-w-[1600px] mx-auto">

                    {/* Page heading */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-7">
                        <div>
                            <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                                <span>Administration</span>
                                <ChevronRight size={13} />
                                <span className="text-[#650d27] font-semibold">
                                    Attendance
                                </span>
                            </div>

                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                                Attendance Overview
                            </h1>

                            <p className="text-sm text-gray-500 mt-2">
                                Monitor student attendance across the school.
                            </p>
                        </div>

                        <button
                            onClick={loadAttendance}
                            disabled={refreshing}
                            className="flex items-center justify-center gap-2 bg-[#650d27] hover:bg-[#790d29] disabled:opacity-60 text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
                        >
                            <RefreshCw
                                size={17}
                                className={refreshing ? "animate-spin" : ""}
                            />
                            Refresh Records
                        </button>
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3">
                            <AlertCircle size={20} className="shrink-0 mt-0.5" />
                            <div>
                                <p className="font-semibold text-sm">
                                    Attendance loading failed
                                </p>
                                <p className="text-sm mt-1">{String(error)}</p>
                            </div>
                        </div>
                    )}

                    {/* Statistics */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
                        <StatCard
                            title="Total Records"
                            value={statistics.total}
                            description="Records matching current filters"
                            icon={ClipboardCheck}
                            color="bg-purple-100 text-purple-700"
                        />

                        <StatCard
                            title="Present"
                            value={statistics.present}
                            description="Students marked present"
                            icon={CheckCircle2}
                            color="bg-green-100 text-green-700"
                        />

                        <StatCard
                            title="Absent"
                            value={statistics.absent}
                            description="Students marked absent"
                            icon={AlertCircle}
                            color="bg-red-100 text-red-700"
                        />

                        <StatCard
                            title="Late"
                            value={statistics.late}
                            description="Students marked late"
                            icon={Clock}
                            color="bg-amber-100 text-amber-700"
                        />
                    </div>

                    {/* Attendance summary */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-7">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                            <div>
                                <h3 className="font-bold text-gray-800">
                                    Attendance Summary
                                </h3>
                                <p className="text-xs text-gray-400 mt-1">
                                    Based on the currently displayed records
                                </p>
                            </div>

                            <div className="text-right">
                                <p className="text-2xl font-bold text-[#650d27]">
                                    {statistics.percentage}%
                                </p>
                                <p className="text-xs text-gray-400">
                                    Attendance rate
                                </p>
                            </div>
                        </div>

                        <div className="h-3 rounded-full bg-gray-100 overflow-hidden flex">
                            {statistics.total > 0 && (
                                <>
                                    <div
                                        className="bg-green-500"
                                        style={{
                                            width: `${(statistics.present / statistics.total) * 100}%`,
                                        }}
                                    />
                                    <div
                                        className="bg-amber-400"
                                        style={{
                                            width: `${(statistics.late / statistics.total) * 100}%`,
                                        }}
                                    />
                                    <div
                                        className="bg-red-500"
                                        style={{
                                            width: `${(statistics.absent / statistics.total) * 100}%`,
                                        }}
                                    />
                                    <div
                                        className="bg-blue-500"
                                        style={{
                                            width: `${(statistics.excused / statistics.total) * 100}%`,
                                        }}
                                    />
                                </>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-xs text-gray-500">
                            <span>
                                <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-2" />
                                Present: {statistics.present}
                            </span>
                            <span>
                                <span className="inline-block w-2 h-2 rounded-full bg-amber-400 mr-2" />
                                Late: {statistics.late}
                            </span>
                            <span>
                                <span className="inline-block w-2 h-2 rounded-full bg-red-500 mr-2" />
                                Absent: {statistics.absent}
                            </span>
                            <span>
                                <span className="inline-block w-2 h-2 rounded-full bg-blue-500 mr-2" />
                                Excused: {statistics.excused}
                            </span>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
                        <div className="flex items-center gap-2 mb-5">
                            <Filter size={18} className="text-[#650d27]" />
                            <h3 className="font-bold text-gray-800">
                                Filter Attendance Records
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 mb-2">
                                    Search records
                                </label>

                                <div className="relative">
                                    <Search
                                        size={17}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Student, registration or subject"
                                        className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#650d27]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-500 mb-2">
                                    Academic year
                                </label>

                                <input
                                    type="number"
                                    min="2000"
                                    max="2100"
                                    value={academicYear}
                                    onChange={(e) => {
                                        setAcademicYear(e.target.value);
                                        setDateFilter("");
                                    }}
                                    placeholder="e.g. 2026"
                                    className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#650d27]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-500 mb-2">
                                    Attendance date
                                </label>

                                <input
                                    type="date"
                                    value={dateFilter}
                                    onChange={(e) => {
                                        setDateFilter(e.target.value);
                                        if (e.target.value) setAcademicYear("");
                                    }}
                                    className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#650d27]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-500 mb-2">
                                    Attendance status
                                </label>

                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#650d27] bg-white"
                                >
                                    <option value="ALL">All statuses</option>
                                    <option value="PRESENT">Present</option>
                                    <option value="ABSENT">Absent</option>
                                    <option value="LATE">Late</option>
                                    <option value="EXCUSED">Excused</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex flex-wrap justify-end gap-3 mt-5">
                            <button
                                onClick={clearFilters}
                                className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50"
                            >
                                Clear Filters
                            </button>

                            <button
                                onClick={loadAttendance}
                                disabled={refreshing}
                                className="px-5 py-2.5 rounded-xl bg-[#650d27] text-white text-sm font-semibold hover:bg-[#790d29] disabled:opacity-60"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </div>

                    {/* Attendance table */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                                <h3 className="font-bold text-gray-800">
                                    Attendance Records
                                </h3>
                                <p className="text-xs text-gray-400 mt-1">
                                    {filteredAttendance.length} record(s) displayed
                                </p>
                            </div>

                            <div className="text-xs text-gray-400">
                                Academic Year {academicYear || "All Years"}
                            </div>
                        </div>

                        {loading ? (
                            <div className="py-16 text-center">
                                <RefreshCw
                                    size={28}
                                    className="animate-spin text-[#650d27] mx-auto mb-3"
                                />
                                <p className="text-sm text-gray-500">
                                    Loading attendance records...
                                </p>
                            </div>
                        ) : filteredAttendance.length === 0 ? (
                            <div className="py-16 px-5 text-center">
                                <CalendarCheck
                                    size={42}
                                    className="mx-auto text-gray-300 mb-3"
                                />
                                <h3 className="font-semibold text-gray-700">
                                    No attendance records found
                                </h3>
                                <p className="text-sm text-gray-400 mt-2">
                                    Try changing your filters or refresh the records.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[950px] text-left">
                                    <thead className="bg-gray-50">
                                        <tr className="text-xs uppercase tracking-wide text-gray-500">
                                            <th className="px-5 py-4 font-semibold">Student</th>
                                            <th className="px-5 py-4 font-semibold">Registration No.</th>
                                            <th className="px-5 py-4 font-semibold">Subject</th>
                                            <th className="px-5 py-4 font-semibold">Date</th>
                                            <th className="px-5 py-4 font-semibold">Academic Year</th>
                                            <th className="px-5 py-4 font-semibold">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {filteredAttendance.map((record) => (
                                            <tr
                                                key={record.id}
                                                className="hover:bg-gray-50 transition"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-full bg-[#650d27]/10 text-[#650d27] flex items-center justify-center">
                                                            <UserRound size={17} />
                                                        </div>

                                                        <span className="font-semibold text-sm text-gray-800">
                                                            {record.studentName || "Unknown student"}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-gray-600">
                                                    {record.registrationNumber || "—"}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2 text-sm text-gray-700">
                                                        <BookOpenCheck
                                                            size={16}
                                                            className="text-gray-400"
                                                        />
                                                        {record.subjectName || "—"}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-gray-600">
                                                    {formatDate(record.date)}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-gray-600">
                                                    {record.academicYear || "—"}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${
                                                            statusStyles[
                                                                record.status?.toUpperCase()
                                                            ] || "bg-gray-100 text-gray-600"
                                                        }`}
                                                    >
                                                        {record.status || "Unknown"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="px-5 py-4 border-t border-gray-100 text-xs text-gray-400">
                            Dombotombo Government Primary School · Attendance Management
                        </div>
                    </div>

                    <footer className="mt-8 text-center text-xs text-gray-400">
                        © {new Date().getFullYear()} Dombotombo Government Primary School. All rights reserved.
                    </footer>
                </div>
            </main>
        </div>
    );
}
