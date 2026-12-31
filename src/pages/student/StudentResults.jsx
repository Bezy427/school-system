
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import StudentReportCard from "./StudentReportCard";
import {
    GraduationCap,
    LayoutDashboard,
    Award,
    BookOpen,
    CalendarDays,
    Clock,
    ArrowLeft,
    RefreshCw,
    ClipboardList,
    TrendingUp,
} from "lucide-react";
import StudentPerfomanceAnalytics from "./StudentPerfomanceAnalytics"

import { getMyStudentResults, getMyStudentProfile } from "../../services/studentService";

function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function formatTime(value) {
    if (!value) return "Not available";

    const [hours, minutes] = value.split(":");

    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getStatusStyle(status) {
    switch (status) {
        case "PRESENT":
            return "bg-green-100 text-green-700";

        case "ABSENT":
            return "bg-red-100 text-red-700";

        case "EXCUSED":
            return "bg-blue-100 text-blue-700";

        default:
            return "bg-gray-100 text-gray-700";
    }
}

function getGradeStyle(grade) {
    if (!grade) return "bg-gray-100 text-gray-600";

    const normalized = grade.toUpperCase();

    if (normalized.startsWith("A")) {
        return "bg-green-100 text-green-700";
    }

    if (normalized.startsWith("B")) {
        return "bg-blue-100 text-blue-700";
    }

    if (normalized.startsWith("C")) {
        return "bg-yellow-100 text-yellow-700";
    }

    return "bg-red-100 text-red-700";
}

export default function StudentResults() {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedYear, setSelectedYear] = useState("ALL");
    const [profile, setProfile] = useState(null);
    
    async function loadResults() {
        try {
            setLoading(true);
            setError("");

            const [resultsData, profileData] = await Promise.all([
                getMyStudentResults(),
                getMyStudentProfile(),
            ]);

            setResults(Array.isArray(resultsData) ? resultsData : []);
            setProfile(profileData);
        } catch (err) {
            setError(
                err.message || "Failed to load your examination results."
            );
        } finally {
            setLoading(false);
        }
    }
    

    useEffect(() => {
        loadResults();
    }, []);

    const academicYears = useMemo(() => {
        return [...new Set(
            results
                .map((result) => result.academicYear)
                .filter(Boolean)
        )].sort((a, b) => Number(b) - Number(a));
    }, [results]);

    const filteredResults = useMemo(() => {
        if (selectedYear === "ALL") return results;

        return results.filter(
            (result) => String(result.academicYear) === selectedYear
        );
    }, [results, selectedYear]);

    const totalResults = filteredResults.length;

    const gradedResults = filteredResults.filter(
        (result) =>
            result.marks !== null &&
            result.marks !== undefined &&
            result.marks !== ""
    );

    const averageMarks = gradedResults.length > 0
        ? (
            gradedResults.reduce(
                (total, result) => total + Number(result.marks),
                0
            ) / gradedResults.length
        ).toFixed(1)
        : "N/A";

    const presentCount = filteredResults.filter(
        (result) => result.status === "PRESENT"
    ).length;

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Header */}
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#650d27] p-3 text-yellow-400">
                            <GraduationCap size={27} />
                        </div>

                        <div>
                            <h1 className="font-extrabold tracking-wide text-[#650d27]">
                                DOMBOTOMBO
                            </h1>

                            <p className="text-[10px] tracking-widest text-gray-500">
                                GOVERNMENT PRIMARY SCHOOL
                            </p>
                        </div>
                    </div>

                    <Link
                        to="/students"
                        className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                    >
                        <LayoutDashboard size={17} />
                        <span className="hidden sm:inline">Dashboard</span>
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

                {/* Back navigation */}
                <Link
                    to="/students"
                    className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#790d29] hover:underline"
                >
                    <ArrowLeft size={17} />
                    Back to Dashboard
                </Link>

                {/* Page heading */}
                <section className="mb-8 rounded-2xl bg-gradient-to-r from-[#650d27] to-[#920e38] p-7 text-white shadow-lg sm:p-9">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-yellow-400">
                                Academic Performance
                            </p>

                            <h2 className="text-2xl font-extrabold sm:text-3xl">
                                Examination Results
                            </h2>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-200">
                                Review your examination marks, grades and
                                academic history.
                            </p>
                        </div>

                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-400 text-[#650d27]">
                            <Award size={34} />
                        </div>
                    </div>
                </section>

                {/* Error */}
                {error && (
                    <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-red-700">{error}</p>

                        <button
                            onClick={loadResults}
                            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        >
                            <RefreshCw size={16} />
                            Try Again
                        </button>
                    </div>
                )}

                {/* Statistics */}
                <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Total Examinations
                                </p>

                                <h3 className="mt-3 text-3xl font-extrabold text-gray-800">
                                    {loading ? "..." : totalResults}
                                </h3>
                            </div>

                            <div className="rounded-xl bg-purple-50 p-4 text-purple-700">
                                <ClipboardList size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Average Marks
                                </p>

                                <h3 className="mt-3 text-3xl font-extrabold text-gray-800">
                                    {loading ? "..." : averageMarks}
                                    {!loading && averageMarks !== "N/A" && (
                                        <span className="ml-1 text-base">%</span>
                                    )}
                                </h3>
                            </div>

                            <div className="rounded-xl bg-green-50 p-4 text-green-700">
                                <TrendingUp size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Present Examinations
                                </p>

                                <h3 className="mt-3 text-3xl font-extrabold text-gray-800">
                                    {loading ? "..." : presentCount}
                                </h3>
                            </div>

                            <div className="rounded-xl bg-blue-50 p-4 text-blue-700">
                                <BookOpen size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Academic Years
                                </p>

                                <h3 className="mt-3 text-3xl font-extrabold text-gray-800">
                                    {loading ? "..." : academicYears.length}
                                </h3>
                            </div>

                            <div className="rounded-xl bg-amber-50 p-4 text-amber-700">
                                <CalendarDays size={24} />
                            </div>
                        </div>
                    </div>

                </section>

                {/* Results table */}
                <StudentReportCard
                    profile={profile}
                    results={filteredResults}
                    selectedYear={selectedYear}
                />
                <StudentPerfomanceAnalytics results={filteredResults} selectedYear={selectedYear} />
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center">
                        <div>
                            <h3 className="font-bold text-gray-800">
                                Examination History
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Your recorded examination results
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 outline-none focus:border-[#790d29]"
                            >
                                <option value="ALL">All Academic Years</option>

                                {academicYears.map((year) => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </select>

                            <button
                                onClick={loadResults}
                                disabled={loading}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#650d27] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#790d29] disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={16}
                                    className={loading ? "animate-spin" : ""}
                                />
                                Refresh
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#790d29]" />

                            <p className="mt-4 text-sm text-gray-500">
                                Loading your examination results...
                            </p>
                        </div>
                    ) : error ? (
                        <div className="p-12 text-center text-sm text-gray-500">
                            Unable to display examination results.
                        </div>
                    ) : filteredResults.length === 0 ? (
                        <div className="flex flex-col items-center px-6 py-14 text-center">
                            <div className="rounded-full bg-gray-100 p-5 text-gray-400">
                                <Award size={34} />
                            </div>

                            <h4 className="mt-5 font-bold text-gray-700">
                                No Examination Results Found
                            </h4>

                            <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
                                Your examination results will appear here
                                once they have been recorded by your teachers.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[950px] text-left text-sm">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                                    <tr>
                                        <th className="px-6 py-4">Subject</th>
                                        <th className="px-6 py-4">Academic Year</th>
                                        <th className="px-6 py-4">Exam Date</th>
                                        <th className="px-6 py-4">Time</th>
                                        <th className="px-6 py-4">Marks</th>
                                        <th className="px-6 py-4">Grade</th>
                                        <th className="px-6 py-4">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {filteredResults.map((result) => (
                                        <tr
                                            key={result.id}
                                            className="transition hover:bg-gray-50"
                                        >
                                            <td className="px-6 py-5">
                                                <div className="font-semibold text-gray-800">
                                                    {result.subjectName || "Unknown Subject"}
                                                </div>

                                                {result.postpone &&
                                                    result.postpone !== "NO" && (
                                                        <span className="mt-1 inline-block text-xs text-amber-600">
                                                            {`Exam: ${result.postpone}`}
                                                        </span>
                                                    )}
                                            </td>

                                            <td className="px-6 py-5 text-gray-600">
                                                {result.academicYear || "N/A"}
                                            </td>

                                            <td className="px-6 py-5 text-gray-600">
                                                <span className="inline-flex items-center gap-2">
                                                    <CalendarDays size={15} />
                                                    {formatDate(result.examDate)}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5 text-gray-600">
                                                <span className="inline-flex items-center gap-2">
                                                    <Clock size={15} />
                                                    {formatTime(result.startTime)}
                                                    {result.endTime &&
                                                        ` - ${formatTime(result.endTime)}`}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5 font-bold text-gray-800">
                                                {result.marks ?? "Pending"}
                                            </td>

                                            <td className="px-6 py-5">
                                                <span className={`rounded-full px-3 py-1 text-xs font-bold ${getGradeStyle(result.grade)}`}>
                                                    {result.grade || "Pending"}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5">
                                                <span className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(result.status)}`}>
                                                    {result.status || "NOT RECORDED"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading && !error && filteredResults.length > 0 && (
                        <div className="border-t border-gray-100 bg-gray-50 px-6 py-4 text-xs text-gray-500">
                            Showing {filteredResults.length} examination result(s).
                        </div>
                    )}
                </section>

                {/* Footer */}
                <footer className="mt-10 border-t border-gray-200 py-6 text-center text-xs text-gray-400">
                    © {new Date().getFullYear()} Dombotombo Government Primary School.
                    All rights reserved.
                </footer>

            </main>
        </div>
    );
}
