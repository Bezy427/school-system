
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
    GraduationCap,
    LayoutDashboard,
    UserRound,
    BookOpen,
    ClipboardList,
    Award,
    CalendarDays,
    Wallet,
    Bell,
    Menu,
    X,
    LogOut,
    ChevronRight,
    Clock,
    ArrowUpRight,
    Settings,
    ClipboardCheck,
    Megaphone,
} from "lucide-react";

import {
    getMyStudentProfile,
    getMyStudentEnrollments,
} from "../../services/studentService";
import { getStudentLectures } from "../../services/lectureService";
import { getMyAssignments } from "../../services/assignmentService";
import { getPublishedAnnouncements } from "../../services/announcementService";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const navigation = [
    { name: "Overview", icon: LayoutDashboard, path: "/students" },
    { name: "My Profile", icon: UserRound, path: "/students/profile" },
    { name: "My Subjects", icon: BookOpen, path: "/students/subjects" },
    { name: "Assignments", icon: ClipboardList, path: "/students/assignments" },
    { name: "Attendance", icon: ClipboardCheck, path: "/students/attendance" },
    { name: "Examination Results", icon: Award, path: "/students/results" },
    { name: "Timetable", icon: CalendarDays, path: "/students/timetable" },
    { name: "School Fees", icon: Wallet, path: "/students/fees" },
    { name: "School Events", icon: Bell, path: "/students/events" },
    { name: "Announcements", icon: Megaphone, path: "/students/announcements" },
];

async function fetchStudentData(endpoint) {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("Your session has expired. Please log in again.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error("Your session has expired. Please log in again.");
        }

        if (response.status === 403) {
            throw new Error("You are not authorized to access this information.");
        }

        throw new Error(`Failed to load information from ${endpoint}.`);
    }

    return response.json();
}

function formatDate(dateValue) {
    if (!dateValue) return "Date not available";

    const date = new Date(
        dateValue.length === 10 ? `${dateValue}T00:00:00` : dateValue
    );

    if (Number.isNaN(date.getTime())) {
        return "Date not available";
    }

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function formatTime(timeValue) {
    if (!timeValue) return "";

    const [hours, minutes] = timeValue.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

// Compare academic years numerically when possible.
function compareAcademicYears(a, b) {
    const yearA = Number(a);
    const yearB = Number(b);

    if (Number.isFinite(yearA) && Number.isFinite(yearB)) {
        return yearA - yearB;
    }

    return String(a || "").localeCompare(String(b || ""));
}

// Must match the storage key used by StudentAnnouncements.jsx.
function getAnnouncementReadKey(user) {
    const identity =
        user.id ??
        user.userId ??
        user.email ??
        user.username ??
        "student";

    return `studentAnnouncementsRead:${identity}`;
}

function getReadAnnouncementIds(user) {
    try {
        const saved = JSON.parse(
            localStorage.getItem(getAnnouncementReadKey(user)) || "[]"
        );

        return Array.isArray(saved) ? saved.map(String) : [];
    } catch {
        return [];
    }
}

export default function StudentDashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [student, setStudent] = useState(null);
    const [enrollments, setEnrollments] = useState([]);
    const [lectures, setLectures] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [exams, setExams] = useState([]);
    const [events, setEvents] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [unreadAnnouncementCount, setUnreadAnnouncementCount] = useState(0);

    const [profileLoading, setProfileLoading] = useState(true);
    const [enrollmentsLoading, setEnrollmentsLoading] = useState(true);
    const [lecturesLoading, setLecturesLoading] = useState(true);
    const [assignmentsLoading, setAssignmentsLoading] = useState(true);
    const [examsLoading, setExamsLoading] = useState(true);
    const [eventsLoading, setEventsLoading] = useState(true);
    const [announcementsLoading, setAnnouncementsLoading] = useState(true);

    const [profileError, setProfileError] = useState("");
    const [enrollmentsError, setEnrollmentsError] = useState("");
    const [lecturesError, setLecturesError] = useState("");
    const [assignmentsError, setAssignmentsError] = useState("");
    const [examsError, setExamsError] = useState("");
    const [eventsError, setEventsError] = useState("");
    const [announcementsError, setAnnouncementsError] = useState("");

    const navigate = useNavigate();
    const location = useLocation();

    const user = (() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "{}");
        } catch {
            return {};
        }
    })();

    useEffect(() => {
        let active = true;

        async function loadStudentProfile() {
            try {
                const profile = await getMyStudentProfile();

                if (active) {
                    setStudent(profile);
                    setProfileError("");
                }
            } catch (err) {
                if (active) {
                    setProfileError(
                        err.message || "Failed to load your student profile."
                    );
                }
            } finally {
                if (active) setProfileLoading(false);
            }
        }

        async function loadStudentEnrollments() {
            try {
                const data = await getMyStudentEnrollments();

                if (!Array.isArray(data)) {
                    throw new Error("Invalid enrollment data received from the server.");
                }

                if (active) {
                    setEnrollments(data);
                    setEnrollmentsError("");
                }
            } catch (err) {
                if (active) {
                    setEnrollmentsError(
                        err.message || "Failed to load your enrollment information."
                    );
                }
            } finally {
                if (active) setEnrollmentsLoading(false);
            }
        }

        async function loadStudentLectures() {
            try {
                const data = await getStudentLectures();

                if (!Array.isArray(data)) {
                    throw new Error("Invalid lessons data received from the server.");
                }

                if (active) {
                    setLectures(data);
                    setLecturesError("");
                }
            } catch (err) {
                if (active) {
                    setLecturesError(
                        err.message || "Failed to load your scheduled lessons."
                    );
                }
            } finally {
                if (active) setLecturesLoading(false);
            }
        }

        async function loadStudentAssignments() {
            try {
                setAssignmentsLoading(true);
                setAssignmentsError("");

                const data = await getMyAssignments();

                if (!Array.isArray(data)) {
                    throw new Error("Invalid assignment data received from the server.");
                }

                if (active) {
                    setAssignments(data);
                }
            } catch (err) {
                if (active) {
                    setAssignmentsError(
                        err.message || "Failed to load your assignments."
                    );
                }
            } finally {
                if (active) {
                    setAssignmentsLoading(false);
                }
            }
        }

        async function loadStudentExams() {
            try {
                const data = await fetchStudentData("/students/exams");

                if (!Array.isArray(data)) {
                    throw new Error("Invalid examination data received from the server.");
                }

                if (active) {
                    setExams(data);
                    setExamsError("");
                }
            } catch (err) {
                if (active) {
                    setExamsError(
                        err.message || "Failed to load your examinations."
                    );
                }
            } finally {
                if (active) setExamsLoading(false);
            }
        }

        async function loadSchoolEvents() {
            try {
                const data = await fetchStudentData("/students/events");

                if (!Array.isArray(data)) {
                    throw new Error("Invalid school events data received from the server.");
                }

                if (active) {
                    setEvents(data);
                    setEventsError("");
                }
            } catch (err) {
                if (active) {
                    setEventsError(
                        err.message || "Failed to load school events."
                    );
                }
            } finally {
                if (active) setEventsLoading(false);
            }
        }

        async function loadSchoolAnnouncements() {
            try {
                const data = await getPublishedAnnouncements();

                if (!Array.isArray(data)) {
                    throw new Error(
                        "Invalid announcements data received from the server."
                    );
                }

                if (active) {
                    setAnnouncements(data);
                    setAnnouncementsError("");

                    // Calculate unread announcements using individual read IDs.
                    const readIds = getReadAnnouncementIds(user);

                    const unreadCount = data.filter(
                        (announcement) =>
                            !readIds.includes(String(announcement.id))
                    ).length;

                    setUnreadAnnouncementCount(unreadCount);
                }
            } catch (err) {
                if (active) {
                    setAnnouncementsError(
                        err.message || "Failed to load school announcements."
                    );
                }
            } finally {
                if (active) {
                    setAnnouncementsLoading(false);
                }
            }
        }

        loadStudentProfile();
        loadStudentEnrollments();
        loadStudentLectures();
        loadStudentAssignments();
        loadStudentExams();
        loadSchoolEvents();
        loadSchoolAnnouncements();

        return () => {
            active = false;
        };
    }, []);

    // Recalculate the bell count whenever the dashboard becomes active again.
    useEffect(() => {
        if (location.pathname !== "/students") return;

        const readIds = getReadAnnouncementIds(user);

        const unreadCount = announcements.filter(
            (announcement) =>
                !readIds.includes(String(announcement.id))
        ).length;

        setUnreadAnnouncementCount(unreadCount);
    }, [location.pathname, announcements]);

    // Keep the count synchronized if read status changes in another tab.
    useEffect(() => {
        const updateUnreadCount = (event) => {
            if (
                event.key &&
                event.key !== getAnnouncementReadKey(user)
            ) {
                return;
            }

            const readIds = getReadAnnouncementIds(user);

            const unreadCount = announcements.filter(
                (announcement) =>
                    !readIds.includes(String(announcement.id))
            ).length;

            setUnreadAnnouncementCount(unreadCount);
        };

        window.addEventListener("storage", updateUnreadCount);

        return () => {
            window.removeEventListener("storage", updateUnreadCount);
        };
    }, [announcements]);

    const studentName = student
        ? `${student.firstName || ""} ${student.lastName || ""}`.trim()
        : user.username || "Student";

    const studentInitial = (
        student?.firstName?.charAt(0) ||
        user.username?.charAt(0) ||
        "S"
    ).toUpperCase();

    // Determine the latest academic year from the student's enrollment history.
    const latestEnrollment = enrollments.length > 0
        ? [...enrollments].sort((a, b) =>
            compareAcademicYears(b.academicYear, a.academicYear)
        )[0]
        : null;

    const currentAcademicYear = latestEnrollment?.academicYear || null;

    // Only count distinct subjects in the latest academic year.
    const currentYearEnrollments = currentAcademicYear
        ? enrollments.filter(
            (enrollment) =>
                String(enrollment.academicYear) === String(currentAcademicYear)
        )
        : [];

    const registeredSubjects = new Set(
        currentYearEnrollments.map((enrollment) =>
            enrollment.subjectId ?? enrollment.subjectName
        ).filter(Boolean)
    );

    const currentGrade =
        latestEnrollment?.form ||
        student?.grade ||
        "Not assigned";

    const registeredSubjectCount = registeredSubjects.size;

    // Determine upcoming examinations and school events.
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isUpcoming = (dateValue) => {
        if (!dateValue) return false;

        const date = new Date(`${dateValue}T00:00:00`);

        return !Number.isNaN(date.getTime()) && date >= today;
    };

    const upcomingExams = exams
        .filter((exam) => isUpcoming(exam.examDate))
        .sort((a, b) => a.examDate.localeCompare(b.examDate));

    const upcomingEvents = events
        .filter((event) => isUpcoming(event.date))
        .sort((a, b) => a.date.localeCompare(b.date));

    const nextExam = upcomingExams[0];

    const statistics = [
        {
            title: "Registered Subjects",
            value: enrollmentsLoading ? "..." : registeredSubjectCount,
            description: "Subjects in your latest academic year",
            icon: BookOpen,
            color: "bg-blue-50 text-blue-700",
        },
        {
            title: "Scheduled Lessons",
            value: lecturesLoading ? "..." : lectures.length,
            description: "Your scheduled lessons",
            icon: Clock,
            color: "bg-purple-50 text-purple-700",
        },
        {
            title: "Assignments",
            value: assignmentsLoading ? "..." : assignments.length,
            description: "Assignments from your enrolled subjects",
            icon: ClipboardList,
            color: "bg-amber-50 text-amber-700",
        },
        {
            title: "Upcoming Exams",
            value: examsLoading ? "..." : upcomingExams.length,
            description: "Scheduled examinations",
            icon: Award,
            color: "bg-green-50 text-green-700",
        },
    ];

    // Opening notifications does not mark announcements as read.
    const openNotifications = () => {
        navigate("/students/announcements");
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#650d27] text-white transition-transform duration-300 lg:translate-x-0 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
                    <div className="rounded-xl bg-yellow-400 p-3 text-[#650d27]">
                        <GraduationCap size={27} />
                    </div>

                    <div>
                        <h1 className="font-extrabold tracking-wide">
                            DOMBOTOMBO
                        </h1>

                        <p className="text-[10px] tracking-widest text-gray-300">
                            GOVERNMENT PRIMARY SCHOOL
                        </p>
                    </div>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="ml-auto lg:hidden"
                        aria-label="Close sidebar"
                    >
                        <X size={22} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-6">
                    <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-gray-400">
                        Student Menu
                    </p>

                    <nav className="space-y-2">
                        {navigation.map((item) => {
                            const Icon = item.icon;
                            const active = location.pathname === item.path;

                            return (
                                <Link
                                    key={item.name}
                                    to={item.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                        active
                                            ? "bg-yellow-400 text-[#650d27] shadow"
                                            : "text-gray-200 hover:bg-white/10 hover:text-white"
                                    }`}
                                >
                                    <Icon size={19} />
                                    {item.name}

                                    {active && (
                                        <ChevronRight
                                            size={17}
                                            className="ml-auto"
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="mt-10 border-t border-white/10 pt-6">
                        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-gray-400">
                            Account
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/students/profile")}
                            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-200 transition hover:bg-white/10"
                        >
                            <Settings size={19} />
                            My Account
                        </button>
                    </div>
                </div>

                {/* Sidebar footer */}
                <div className="border-t border-white/10 p-4">
                    <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-400 font-bold text-[#650d27]">
                            {studentInitial}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold">
                                {studentName}
                            </p>

                            <p className="text-xs text-gray-300">
                                Student Account
                            </p>
                        </div>

                        <button
                            onClick={logout}
                            title="Logout"
                            aria-label="Logout"
                            className="text-gray-300 transition hover:text-yellow-400"
                        >
                            <LogOut size={19} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <div className="min-h-screen lg:pl-72">

                {/* Topbar */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white px-5 shadow-sm sm:px-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
                            aria-label="Open sidebar"
                        >
                            <Menu size={24} />
                        </button>

                        <div>
                            <h2 className="font-bold text-gray-800">
                                Student Portal
                            </h2>

                            <p className="hidden text-xs text-gray-500 sm:block">
                                Dombotombo Government Primary School
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            className="relative rounded-full p-2 text-gray-500 transition hover:bg-gray-100"
                            aria-label={`Notifications${
                                unreadAnnouncementCount > 0
                                    ? `, ${unreadAnnouncementCount} unread announcements`
                                    : ""
                            }`}
                            title={
                                unreadAnnouncementCount > 0
                                    ? `${unreadAnnouncementCount} unread announcements`
                                    : "No unread announcements"
                            }
                            onClick={openNotifications}
                        >
                            <Bell size={22} />

                            {!announcementsLoading && unreadAnnouncementCount > 0 && (
                                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                                    {unreadAnnouncementCount > 9
                                        ? "9+"
                                        : unreadAnnouncementCount}
                                </span>
                            )}
                        </button>

                        <div className="hidden items-center gap-3 border-l border-gray-200 pl-4 sm:flex">
                            <div className="text-right">
                                <p className="text-sm font-bold text-gray-800">
                                    {studentName}
                                </p>

                                <p className="text-xs text-gray-500">
                                    Student
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#790d29] font-bold text-white">
                                {studentInitial}
                            </div>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

                    {/* Loading and errors */}
                    {profileLoading && (
                        <div className="mb-6 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
                            Loading your student profile...
                        </div>
                    )}

                    {profileError && (
                        <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                            {profileError}
                        </div>
                    )}

                    {enrollmentsError && (
                        <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                            Unable to load your enrollment information: {enrollmentsError}
                        </div>
                    )}

                    {lecturesError && (
                        <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                            Unable to load scheduled lessons: {lecturesError}
                        </div>
                    )}

                    {assignmentsError && (
                        <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                            Unable to load assignments: {assignmentsError}
                        </div>
                    )}

                    {/* Welcome banner */}
                    <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#650d27] to-[#920e38] p-7 text-white shadow-lg sm:p-10">
                        <div className="relative z-10 max-w-2xl">
                            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-yellow-400">
                                Student Dashboard
                            </p>

                            <h1 className="text-3xl font-extrabold sm:text-4xl">
                                Welcome back, {profileLoading ? "..." : student?.firstName || studentName}!
                            </h1>

                            <p className="mt-4 max-w-xl text-sm leading-7 text-gray-200 sm:text-base">
                                Stay connected with your academic journey.
                                Access your subjects, assignments, examination
                                results and school announcements.
                            </p>

                            <div className="mt-6 flex flex-wrap gap-3">
                                <button
                                    onClick={() => navigate("/students/subjects")}
                                    className="flex items-center gap-2 rounded-lg bg-yellow-400 px-5 py-3 text-sm font-bold text-[#650d27] transition hover:bg-yellow-300"
                                >
                                    View My Subjects
                                    <ArrowUpRight size={17} />
                                </button>

                                <button
                                    onClick={() => navigate("/students/profile")}
                                    className="rounded-lg border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                                >
                                    My Profile
                                </button>
                            </div>
                        </div>

                        <div className="absolute -right-10 -top-20 hidden h-72 w-72 rounded-full border-[35px] border-white/10 lg:block" />

                        <div className="absolute -bottom-32 right-40 hidden h-72 w-72 rounded-full border-[35px] border-yellow-400/10 lg:block" />

                        <GraduationCap
                            size={150}
                            className="absolute bottom-5 right-10 hidden text-white/10 lg:block"
                        />
                    </section>

                    {/* Student information */}
                    {student && (
                        <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <h2 className="font-bold text-gray-800">
                                        My Student Information
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Your registered school and academic details
                                    </p>
                                </div>

                                <UserRound
                                    size={25}
                                    className="text-[#790d29]"
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                <div>
                                    <p className="text-xs text-gray-500">
                                        Full Name
                                    </p>

                                    <p className="mt-1 font-semibold text-gray-800">
                                        {studentName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Registration Number
                                    </p>

                                    <p className="mt-1 font-semibold text-gray-800">
                                        {student.registrationNumber || "Not available"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Current Grade
                                    </p>

                                    <p className="mt-1 font-semibold text-gray-800">
                                        {enrollmentsLoading ? "Loading..." : currentGrade}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Academic Year
                                    </p>

                                    <p className="mt-1 font-semibold text-gray-800">
                                        {enrollmentsLoading
                                            ? "Loading..."
                                            : currentAcademicYear || "Not assigned"
                                        }
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Registered Subjects
                                    </p>

                                    <p className="mt-1 font-semibold text-gray-800">
                                        {enrollmentsLoading
                                            ? "Loading..."
                                            : registeredSubjectCount
                                        }
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Email Address
                                    </p>

                                    <p className="mt-1 break-all font-semibold text-gray-800">
                                        {student.email || "Not available"}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 border-t border-gray-100 pt-4">
                                <Link
                                    to="/students/subjects"
                                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#790d29] hover:underline"
                                >
                                    View enrollment history
                                    <ChevronRight size={16} />
                                </Link>
                            </div>
                        </section>
                    )}

                    {/* Page heading */}
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-extrabold text-gray-800">
                                Academic Overview
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Here's what's happening with your school activities.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600">
                            <CalendarDays size={17} className="text-[#790d29]" />
                            School Overview
                        </div>
                    </div>

                    {/* Statistics */}
                    <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {statistics.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">
                                                {stat.title}
                                            </p>

                                            <h3 className="mt-3 text-3xl font-extrabold text-gray-800">
                                                {stat.value}
                                            </h3>
                                        </div>

                                        <div className={`rounded-xl p-4 ${stat.color}`}>
                                            <Icon size={24} />
                                        </div>
                                    </div>

                                    <p className="mt-4 text-xs text-gray-400">
                                        {stat.description}
                                    </p>
                                </div>
                            );
                        })}
                    </section>

                    {/* Academic information and announcements */}
                    <div className="mt-8 grid gap-6 xl:grid-cols-3">

                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-gray-800">
                                        Academic Information
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Your learning activities
                                    </p>
                                </div>

                                <BookOpen className="text-[#790d29]" size={25} />
                            </div>

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                <Link
                                    to="/students/assignments"
                                    className="group rounded-xl border border-gray-100 p-5 transition hover:border-[#790d29]/30 hover:bg-[#790d29]/5"
                                >
                                    <ClipboardList className="text-[#790d29]" size={25} />

                                    <h4 className="mt-4 font-bold text-gray-800">
                                        My Assignments
                                    </h4>

                                    <p className="mt-2 text-sm text-gray-500">
                                        {assignmentsLoading
                                            ? "Loading your assignments..."
                                            : `${assignments.length} assignments available.`
                                        }
                                    </p>

                                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#790d29]">
                                        View assignments
                                        <ChevronRight size={16} className="transition group-hover:translate-x-1" />
                                    </span>
                                </Link>

                                <Link
                                    to="/students/results"
                                    className="group rounded-xl border border-gray-100 p-5 transition hover:border-[#790d29]/30 hover:bg-[#790d29]/5"
                                >
                                    <Award className="text-[#790d29]" size={25} />

                                    <h4 className="mt-4 font-bold text-gray-800">
                                        Examination Results
                                    </h4>

                                    <p className="mt-2 text-sm text-gray-500">
                                        Review your academic performance.
                                    </p>

                                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#790d29]">
                                        View results
                                        <ChevronRight size={16} className="transition group-hover:translate-x-1" />
                                    </span>
                                </Link>
                            </div>
                        </section>

                        {/* Announcements */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-gray-800">
                                        Announcements
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Latest school notices
                                    </p>
                                </div>

                                <Megaphone className="text-[#790d29]" size={23} />
                            </div>

                            <div className="mt-5 space-y-4">
                                {announcementsLoading && (
                                    <p className="py-6 text-center text-sm text-gray-500">
                                        Loading school announcements...
                                    </p>
                                )}

                                {announcementsError && (
                                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                        {announcementsError}
                                    </p>
                                )}

                                {!announcementsLoading &&
                                    !announcementsError &&
                                    announcements.length === 0 && (
                                        <div className="flex flex-col items-center py-6 text-center">
                                            <div className="rounded-full bg-gray-100 p-4 text-gray-400">
                                                <Bell size={25} />
                                            </div>

                                            <p className="mt-4 text-sm font-semibold text-gray-700">
                                                No published announcements
                                            </p>

                                            <p className="mt-2 text-xs leading-5 text-gray-400">
                                                New school notices will appear here.
                                            </p>
                                        </div>
                                    )}

                                {!announcementsLoading &&
                                    !announcementsError &&
                                    announcements.slice(0, 3).map((announcement) => {
                                        const isRead = getReadAnnouncementIds(user)
                                            .includes(String(announcement.id));

                                        return (
                                            <div
                                                key={announcement.id}
                                                className="rounded-xl border border-gray-100 p-4"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="rounded-lg bg-[#790d29]/10 p-2 text-[#790d29]">
                                                        <Megaphone size={19} />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <h4 className="font-semibold text-gray-800">
                                                                {announcement.title}
                                                            </h4>

                                                            <span
                                                                className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                                                                    isRead
                                                                        ? "bg-gray-100 text-gray-500"
                                                                        : "bg-red-50 text-red-700"
                                                                }`}
                                                            >
                                                                {isRead ? "Read" : "New"}
                                                            </span>
                                                        </div>

                                                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500">
                                                            {announcement.content}
                                                        </p>

                                                        <p className="mt-2 text-xs text-gray-400">
                                                            {formatDate(
                                                                announcement.publishedAt ||
                                                                announcement.createdAt
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}

                                <Link
                                    to="/students/announcements"
                                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#790d29] hover:underline"
                                >
                                    View all announcements
                                    <ChevronRight size={16} />
                                </Link>
                            </div>
                        </section>
                    </div>

                    {/* Upcoming examinations */}
                    <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h3 className="font-bold text-gray-800">
                                    Upcoming Examinations
                                </h3>

                                <p className="mt-1 text-sm text-gray-500">
                                    Your next scheduled examination
                                </p>
                            </div>

                            <Award size={25} className="text-[#790d29]" />
                        </div>

                        {examsLoading && (
                            <p className="mt-6 rounded-xl bg-gray-50 p-5 text-center text-sm text-gray-500">
                                Loading your examinations...
                            </p>
                        )}

                        {examsError && (
                            <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                                {examsError}
                            </p>
                        )}

                        {!examsLoading && !examsError && !nextExam && (
                            <p className="mt-6 rounded-xl bg-gray-50 p-5 text-center text-sm text-gray-500">
                                There are no upcoming examinations at the moment.
                            </p>
                        )}

                        {!examsLoading && !examsError && nextExam && (
                            <div className="mt-6 flex flex-col justify-between gap-5 rounded-xl border border-gray-100 bg-gray-50 p-5 sm:flex-row sm:items-center">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-[#790d29]">
                                        Next examination
                                    </p>

                                    <h4 className="mt-2 text-lg font-bold text-gray-800">
                                        {nextExam.subjectName || "Scheduled Examination"}
                                    </h4>

                                    <p className="mt-2 text-sm text-gray-500">
                                        {formatDate(nextExam.examDate)}
                                    </p>

                                    {nextExam.startTime && (
                                        <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                                            <Clock size={15} />
                                            {formatTime(nextExam.startTime)}
                                            {nextExam.endTime && ` - ${formatTime(nextExam.endTime)}`}
                                        </p>
                                    )}
                                </div>

                                <Link
                                    to="/students/results"
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#650d27] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#790d29]"
                                >
                                    View examinations
                                    <ChevronRight size={17} />
                                </Link>
                            </div>
                        )}
                    </section>

                    {/* Timetable and fees */}
                    <div className="mt-6 grid gap-6 md:grid-cols-2">

                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                    <Clock size={23} />
                                </div>

                                <div>
                                    <h3 className="font-bold text-gray-800">
                                        Class Timetable
                                    </h3>

                                    <p className="text-sm text-gray-500">
                                        Your weekly learning schedule
                                    </p>
                                </div>
                            </div>

                            <p className="mt-6 rounded-xl bg-gray-50 p-5 text-center text-sm text-gray-500">
                                {lecturesLoading
                                    ? "Loading your timetable..."
                                    : lectures.length > 0
                                        ? `${lectures.length} scheduled lessons available.`
                                        : "Your class timetable will appear here."
                                }
                            </p>

                            <Link
                                to="/students/timetable"
                                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#790d29] hover:underline"
                            >
                                View timetable
                                <ChevronRight size={16} />
                            </Link>
                        </section>

                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-yellow-50 p-3 text-yellow-700">
                                    <Wallet size={23} />
                                </div>

                                <div>
                                    <h3 className="font-bold text-gray-800">
                                        School Fees
                                    </h3>

                                    <p className="text-sm text-gray-500">
                                        Your fee payment information
                                    </p>
                                </div>
                            </div>

                            <p className="mt-6 rounded-xl bg-gray-50 p-5 text-center text-sm text-gray-500">
                                Your school fee balance will appear here.
                            </p>

                            <Link
                                to="/students/fees"
                                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#790d29] hover:underline"
                            >
                                View fee information
                                <ChevronRight size={16} />
                            </Link>
                        </section>
                    </div>

                    {/* Footer */}
                    <footer className="mt-10 border-t border-gray-200 py-6 text-center text-xs text-gray-400">
                        © {new Date().getFullYear()} Dombotombo Government Primary School.
                        All rights reserved.
                    </footer>

                </main>
            </div>
        </div>
    );
}
