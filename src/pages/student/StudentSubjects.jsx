
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    BookOpen,
    Clock,
    MapPin,
    UserRound,
    GraduationCap,
    LoaderCircle,
    AlertCircle,
    BookMarked,
    CalendarDays,
    School,
    ClipboardList,
    ChevronDown,
} from "lucide-react";

import { getStudentLectures } from "../../services/lectureService";
import { getMyStudentEnrollments } from "../../services/studentService";

export default function StudentSubjects() {
    const [lectures, setLectures] = useState([]);
    const [enrollments, setEnrollments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [lectureError, setLectureError] = useState("");
    const [enrollmentError, setEnrollmentError] = useState("");

    useEffect(() => {
        async function loadStudentSubjects() {
            setLoading(true);
            setLectureError("");
            setEnrollmentError("");

            const [lectureResult, enrollmentResult] = await Promise.allSettled([
                getStudentLectures(),
                getMyStudentEnrollments(),
            ]);

            if (lectureResult.status === "fulfilled") {
                setLectures(
                    Array.isArray(lectureResult.value)
                        ? lectureResult.value
                        : []
                );
            } else {
                setLectureError(
                    lectureResult.reason?.message ||
                    "Unable to load scheduled lessons."
                );
            }

            if (enrollmentResult.status === "fulfilled") {
                setEnrollments(
                    Array.isArray(enrollmentResult.value)
                        ? enrollmentResult.value
                        : []
                );
            } else {
                setEnrollmentError(
                    enrollmentResult.reason?.message ||
                    "Unable to load your enrolled subjects."
                );
            }

            setLoading(false);
        }

        loadStudentSubjects();
    }, []);

    const formatTime = (time) => {
        if (!time) return "Not scheduled";

        const [hours, minutes] = time.split(":");
        const date = new Date();

        date.setHours(Number(hours), Number(minutes), 0);

        return date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatLessonTime = (lecture) => {
        return `${formatTime(lecture.startTime)} - ${formatTime(lecture.endTime)}`;
    };

    const formatDate = (date) => {
        if (!date) return "Not recorded";

        return new Date(`${date}T00:00:00`).toLocaleDateString([], {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-[#790d29] text-white shadow-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
                    <div>
                        <p className="text-xs font-semibold tracking-wider text-yellow-300">
                            DOMBOTOMBO GOVERNMENT PRIMARY SCHOOL
                        </p>

                        <h1 className="mt-1 text-xl font-bold sm:text-2xl">
                            Student Portal
                        </h1>
                    </div>

                    <Link
                        to="/students"
                        className="flex items-center gap-2 rounded-lg border border-white/30 px-3 py-2 text-sm font-medium transition hover:bg-white/10"
                    >
                        <ArrowLeft size={17} />
                        <span className="hidden sm:inline">Dashboard</span>
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {/* Page heading */}
                <div className="mb-8">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#790d29]/10 p-3 text-[#790d29]">
                            <BookOpen size={27} />
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">
                                My Subjects
                            </h2>

                            <p className="text-sm text-gray-500">
                                View your registered subjects, academic records
                                and scheduled lessons.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Summary cards */}
                {!loading && (
                    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-[#790d29]/10 p-3 text-[#790d29]">
                                    <BookMarked size={22} />
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Enrolled Records
                                    </p>

                                    <p className="text-2xl font-bold text-gray-900">
                                        {enrollments.length}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-yellow-100 p-3 text-yellow-700">
                                    <Clock size={22} />
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Scheduled Lessons
                                    </p>

                                    <p className="text-2xl font-bold text-gray-900">
                                        {lectures.length}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                                    <School size={22} />
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">
                                        School
                                    </p>

                                    <p className="text-lg font-bold text-gray-900">
                                        Dombotombo Primary
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-white shadow-sm">
                        <LoaderCircle
                            size={36}
                            className="animate-spin text-[#790d29]"
                        />

                        <p className="mt-3 text-sm text-gray-500">
                            Loading your academic information...
                        </p>
                    </div>
                )}

                {!loading && (
                    <>
                        {/* Registered subjects */}
                        <section className="mb-10">
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">
                                        Registered Subjects
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Subjects assigned to your student account.
                                    </p>
                                </div>

                                <div className="hidden rounded-lg bg-[#790d29]/10 p-3 text-[#790d29] sm:block">
                                    <GraduationCap size={23} />
                                </div>
                            </div>

                            {enrollmentError && (
                                <div className="mb-5 rounded-xl border border-red-200 bg-white p-5">
                                    <div className="flex items-center gap-3 text-red-600">
                                        <AlertCircle size={21} />

                                        <p className="font-semibold">
                                            Unable to load registered subjects
                                        </p>
                                    </div>

                                    <p className="mt-2 text-sm text-gray-600">
                                        {enrollmentError}
                                    </p>
                                </div>
                            )}

                            {!enrollmentError && enrollments.length === 0 && (
                                <div className="rounded-xl bg-white px-6 py-12 text-center shadow-sm">
                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#790d29]/10 text-[#790d29]">
                                        <BookOpen size={30} />
                                    </div>

                                    <h4 className="mt-4 font-bold text-gray-900">
                                        No Registered Subjects
                                    </h4>

                                    <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                                        Your registered subjects will appear here
                                        once the school administration enrolls you.
                                    </p>
                                </div>
                            )}

                            {!enrollmentError && enrollments.length > 0 && (
                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                                    {enrollments.map((enrollment) => (
                                        <div
                                            key={enrollment.id}
                                            className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                        >
                                            <div className="h-2 bg-[#790d29]" />

                                            <div className="p-6">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="rounded-xl bg-[#790d29]/10 p-3 text-[#790d29]">
                                                        <BookOpen size={24} />
                                                    </div>

                                                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                                        Registered
                                                    </span>
                                                </div>

                                                <h4 className="mt-5 text-xl font-bold text-gray-900">
                                                    {enrollment.subjectName || "Unnamed Subject"}
                                                </h4>

                                                <div className="mt-5 space-y-4">
                                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                                        <GraduationCap
                                                            size={18}
                                                            className="shrink-0 text-[#790d29]"
                                                        />

                                                        <span>
                                                            {enrollment.form || "Grade not specified"}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                                        <CalendarDays
                                                            size={18}
                                                            className="shrink-0 text-[#790d29]"
                                                        />

                                                        <span>
                                                            Academic Year:{" "}
                                                            {enrollment.academicYear || "Not specified"}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                                        <ClipboardList
                                                            size={18}
                                                            className="shrink-0 text-[#790d29]"
                                                        />

                                                        <span>
                                                            Registered:{" "}
                                                            {formatDate(enrollment.dateIssued)}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Previous academic information */}
                                                {(enrollment.prevSchool || enrollment.prevResults) && (
                                                    <details className="mt-6 border-t border-gray-100 pt-4">
                                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-[#790d29]">
                                                            Previous Academic Records

                                                            <ChevronDown
                                                                size={17}
                                                                className="shrink-0"
                                                            />
                                                        </summary>

                                                        <div className="mt-4 space-y-3">
                                                            {enrollment.prevSchool && (
                                                                <div>
                                                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                                                        Previous School
                                                                    </p>

                                                                    <p className="mt-1 text-sm text-gray-700">
                                                                        {enrollment.prevSchool}
                                                                    </p>
                                                                </div>
                                                            )}

                                                            {enrollment.prevResults && (
                                                                <div>
                                                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                                                        Previous Results
                                                                    </p>

                                                                    <p className="mt-1 whitespace-pre-line text-sm leading-6 text-gray-700">
                                                                        {enrollment.prevResults}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </details>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Scheduled lessons */}
                        <section>
                            <div className="mb-5">
                                <h3 className="text-xl font-bold text-gray-900">
                                    Scheduled Lessons
                                </h3>

                                <p className="mt-1 text-sm text-gray-500">
                                    Your timetable and assigned teachers.
                                </p>
                            </div>

                            {lectureError && (
                                <div className="mb-5 rounded-xl border border-red-200 bg-white p-5">
                                    <div className="flex items-center gap-3 text-red-600">
                                        <AlertCircle size={21} />

                                        <p className="font-semibold">
                                            Unable to load scheduled lessons
                                        </p>
                                    </div>

                                    <p className="mt-2 text-sm text-gray-600">
                                        {lectureError}
                                    </p>
                                </div>
                            )}

                            {!lectureError && lectures.length === 0 && (
                                <div className="rounded-xl bg-white px-6 py-12 text-center shadow-sm">
                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#790d29]/10 text-[#790d29]">
                                        <Clock size={30} />
                                    </div>

                                    <h4 className="mt-4 font-bold text-gray-900">
                                        No Scheduled Lessons Yet
                                    </h4>

                                    <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                                        Your scheduled lessons will appear here
                                        once the school administration adds them
                                        to your timetable.
                                    </p>
                                </div>
                            )}

                            {!lectureError && lectures.length > 0 && (
                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                                    {lectures.map((lecture) => (
                                        <div
                                            key={lecture.id}
                                            className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                        >
                                            <div className="h-2 bg-[#790d29]" />

                                            <div className="p-6">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="rounded-xl bg-[#790d29]/10 p-3 text-[#790d29]">
                                                        <BookOpen size={24} />
                                                    </div>

                                                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                                        Scheduled
                                                    </span>
                                                </div>

                                                <h4 className="mt-5 text-xl font-bold text-gray-900">
                                                    {lecture.subjectName || "Unnamed Subject"}
                                                </h4>

                                                <div className="mt-5 space-y-4">
                                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                                        <UserRound
                                                            size={18}
                                                            className="shrink-0 text-[#790d29]"
                                                        />

                                                        <span>
                                                            {lecture.teacherName || "Teacher not assigned"}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                                        <Clock
                                                            size={18}
                                                            className="shrink-0 text-[#790d29]"
                                                        />

                                                        <span>
                                                            {formatLessonTime(lecture)}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                                        <MapPin
                                                            size={18}
                                                            className="shrink-0 text-[#790d29]"
                                                        />

                                                        <span>
                                                            {lecture.location || "Location not assigned"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>

            <footer className="mt-10 border-t border-gray-200 bg-white py-5 text-center text-sm text-gray-500">
                © {new Date().getFullYear()} Dombotombo Government Primary School.
                All rights reserved.
            </footer>
        </div>
    );
}
