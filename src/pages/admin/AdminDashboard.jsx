
import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { getPublishedAnnouncements } from "../../services/announcementService";
import { getAllAttendance } from "../../services/attendanceService";
import { getPublishedEvents } from "../../services/eventService";
import { getActivityLogs } from "../../services/activityLogService";
import { getAllInvoices, getAllPayments } from "../../services/financeService";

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
    Search,
    Menu,
    X,
    ChevronDown,
    ChevronRight,
    TrendingUp,
    MoreHorizontal,
    LogOut,
} from "lucide-react";

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";

import {
    getAdminStudents,
    getAdminTeachers,
    getAdminLectures,
    getMyPrincipal,
} from "../../services/adminService";

const navigation = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Students", path: "/admin/students", icon: GraduationCap },
    { name: "Enrollments", path: "/admin/enrollments", icon: ClipboardList },
    { name: "Teachers", path: "/admin/teachers", icon: Users },
    { name: "Classes", path: "/admin/lectures", icon: School },
    { name: "Departments", path: "/admin/departments", icon: BookOpen },
    { name: "Attendance", path: "/admin/attendance", icon: CalendarCheck },
    { name: "Examinations", path: "/admin/examinations", icon: ClipboardList },
    { name: "Fees & Payments", path: "/admin/fees", icon: Wallet },
    { name: "Announcements", path: "/admin/announcements", icon: Bell },
    { name: "Events", path: "/admin/events", icon: CalendarCheck },
];

const cardClass =
    "rounded-xl border border-[#eee9eb] bg-white shadow-sm transition-shadow hover:shadow-md";

const notificationStorageKey = () => {
    try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const identity =
            user.id ?? user.userId ?? user.email ?? user.username ?? "principal";

        return `admin-read-notifications-${identity}`;
    } catch {
        return "admin-read-notifications-principal";
    }
};

const numericAmount = (value) => {
    const amount = Number(value);
    return Number.isFinite(amount) ? amount : 0;
};

const formatMoney = (amount, currency) =>
    `${currency} ${numericAmount(amount).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

export default function AdminDashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);

    const [principal, setPrincipal] = useState(null);
    const [principalError, setPrincipalError] = useState("");

    const [readNotificationIds, setReadNotificationIds] = useState(() => {
        try {
            const stored = JSON.parse(
                localStorage.getItem(notificationStorageKey()) || "[]"
            );

            return Array.isArray(stored) ? stored : [];
        } catch {
            return [];
        }
    });

    const [dashboard, setDashboard] = useState({
        students: [],
        teachers: [],
        lectures: [],
        attendance: [],
        announcements: [],
        events: [],
        activityLogs: [],
        invoices: [],
        payments: [],
    });

    const [errors, setErrors] = useState({
        students: "",
        teachers: "",
        lectures: "",
        attendance: "",
        announcements: "",
        events: "",
        activityLogs: "",
        invoices: "",
        payments: "",
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        async function loadDashboard() {
            setLoading(true);

            const results = await Promise.allSettled([
                getAdminStudents(),
                getAdminTeachers(),
                getAdminLectures(),
                getAllAttendance(),
                getPublishedAnnouncements(),
                getPublishedEvents(),
                getActivityLogs(),
                getAllInvoices(),
                getAllPayments(),
                getMyPrincipal(),
            ]);

            if (!isMounted) return;

            const keys = [
                "students",
                "teachers",
                "lectures",
                "attendance",
                "announcements",
                "events",
                "activityLogs",
                "invoices",
                "payments",
            ];

            const newDashboard = {};
            const newErrors = {};

            results.slice(0, 9).forEach((result, index) => {
                const key = keys[index];

                if (result.status === "fulfilled") {
                    const responseData =
                        result.value?.data ?? result.value;

                    newDashboard[key] = Array.isArray(responseData)
                        ? responseData
                        : [];

                    newErrors[key] = "";
                } else {
                    newDashboard[key] = [];

                    newErrors[key] =
                        result.reason?.response?.data?.message ||
                        result.reason?.message ||
                        "Unable to load data.";
                }
            });

            const principalResult = results[9];

            if (principalResult.status === "fulfilled") {
                setPrincipal(
                    principalResult.value?.data ?? principalResult.value
                );
                setPrincipalError("");
            } else {
                setPrincipal(null);
                setPrincipalError(
                    principalResult.reason?.response?.data?.message ||
                    principalResult.reason?.message ||
                    "Unable to load principal profile."
                );
            }

            setDashboard(newDashboard);
            setErrors(newErrors);
            setLoading(false);
        }

        loadDashboard();

        return () => {
            isMounted = false;
        };
    }, []);

    const attendanceStatistics = useMemo(() => {
        const records = dashboard.attendance;
        const total = records.length;

        const present = records.filter(
            (record) => record.status === "PRESENT"
        ).length;

        const absent = records.filter(
            (record) => record.status === "ABSENT"
        ).length;

        const late = records.filter(
            (record) => record.status === "LATE"
        ).length;

        const excused = records.filter(
            (record) => record.status === "EXCUSED"
        ).length;

        const percentage =
            total > 0 ? ((present + late) / total) * 100 : 0;

        return {
            total,
            present,
            absent,
            late,
            excused,
            percentage: percentage.toFixed(1),
        };
    }, [dashboard.attendance]);

    const weeklyAttendanceData = useMemo(() => {
        const today = new Date();
        const days = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);

            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");
            const dateKey = `${year}-${month}-${day}`;

            const records = dashboard.attendance.filter(
                (record) => record.date === dateKey
            );

            days.push({
                date: dateKey,
                day: date.toLocaleDateString("en-US", {
                    weekday: "short",
                }),
                present: records.filter(
                    (record) => record.status === "PRESENT"
                ).length,
                absent: records.filter(
                    (record) => record.status === "ABSENT"
                ).length,
                late: records.filter(
                    (record) => record.status === "LATE"
                ).length,
                excused: records.filter(
                    (record) => record.status === "EXCUSED"
                ).length,
            });
        }

        return days;
    }, [dashboard.attendance]);

    const latestAnnouncements = useMemo(() => {
        return [...dashboard.announcements]
            .sort((a, b) => {
                const dateA = new Date(
                    a.publishedAt || a.createdAt || 0
                ).getTime();

                const dateB = new Date(
                    b.publishedAt || b.createdAt || 0
                ).getTime();

                return dateB - dateA;
            })
            .slice(0, 3);
    }, [dashboard.announcements]);

    const upcomingEvents = useMemo(() => {
        const now = new Date();

        return [...dashboard.events]
            .filter((event) => {
                const startDate = new Date(event.startDateTime);

                return (
                    event.status === "PUBLISHED" &&
                    !Number.isNaN(startDate.getTime()) &&
                    startDate >= now
                );
            })
            .sort(
                (a, b) =>
                    new Date(a.startDateTime) -
                    new Date(b.startDateTime)
            )
            .slice(0, 3);
    }, [dashboard.events]);

    const notificationItems = useMemo(
        () => [
            ...latestAnnouncements.map((announcement) => ({
                id: `announcement-${announcement.id ?? announcement.title}`,
                type: "announcement",
                title: announcement.title || "School announcement",
                date: announcement.publishedAt || announcement.createdAt,
                path: "/admin/announcements",
            })),
            ...upcomingEvents.map((event) => ({
                id: `event-${event.id ?? event.title}`,
                type: "event",
                title: event.title || "Upcoming school event",
                date: event.startDateTime,
                path: "/admin/events",
            })),
        ],
        [latestAnnouncements, upcomingEvents]
    );

    const unreadNotificationCount = notificationItems.filter(
        (item) => !readNotificationIds.includes(item.id)
    ).length;

    useEffect(() => {
        if (!notificationsOpen || loading || notificationItems.length === 0) {
            return;
        }

        setReadNotificationIds((current) => [
            ...new Set([
                ...current,
                ...notificationItems.map((item) => item.id),
            ]),
        ]);
    }, [notificationsOpen, loading, notificationItems]);

    useEffect(() => {
        try {
            localStorage.setItem(
                notificationStorageKey(),
                JSON.stringify(readNotificationIds)
            );
        } catch {
            // Read state remains available for this page session.
        }
    }, [readNotificationIds]);

    const feeSummary = useMemo(() => {
        const grouped = new Map();

        dashboard.invoices.forEach((invoice) => {
            const currency = String(
                invoice.currency ||
                invoice.currencyCode ||
                invoice.feeCurrency ||
                "USD"
            ).toUpperCase();

            const total = numericAmount(
                invoice.totalAmount ??
                invoice.total ??
                invoice.amountDue ??
                invoice.invoiceTotal
            );

            const paid = numericAmount(
                invoice.amountPaid ??
                invoice.paidAmount ??
                invoice.totalPaid
            );

            const balance =
                invoice.balance != null
                    ? numericAmount(invoice.balance)
                    : Math.max(total - paid, 0);

            if (!grouped.has(currency)) {
                grouped.set(currency, {
                    currency,
                    invoiced: 0,
                    collected: 0,
                    outstanding: 0,
                });
            }

            const summary = grouped.get(currency);

            summary.invoiced += total;
            summary.collected += paid;
            summary.outstanding += balance;
        });

        return [...grouped.values()].sort((a, b) =>
            a.currency.localeCompare(b.currency)
        );
    }, [dashboard.invoices]);

    const unpaidInvoiceCount = dashboard.invoices.filter((invoice) => {
        const status = String(invoice.status || "").toUpperCase();

        const balance =
            invoice.balance != null
                ? numericAmount(invoice.balance)
                : Math.max(
                      numericAmount(
                          invoice.totalAmount ??
                          invoice.total ??
                          invoice.amountDue
                      ) -
                      numericAmount(
                          invoice.amountPaid ??
                          invoice.paidAmount ??
                          invoice.totalPaid
                      ),
                      0
                  );

        return status !== "PAID" && balance > 0;
    }).length;

    const recentActivities = useMemo(() => {
        return [...dashboard.activityLogs]
            .sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            )
            .slice(0, 8);
    }, [dashboard.activityLogs]);

    const principalName = principal
        ? `${principal.firstName || ""} ${principal.lastName || ""}`.trim()
        : "";

    const displayName = principalName || "School Administrator";
    const firstInitial = displayName.charAt(0).toUpperCase() || "A";

    const stats = [
        {
            title: "Total Students",
            value: dashboard.students.length,
            error: errors.students,
            icon: GraduationCap,
            color: "bg-[#f7e9ed] text-[#650d27]",
        },
        {
            title: "Total Teachers",
            value: dashboard.teachers.length,
            error: errors.teachers,
            icon: Users,
            color: "bg-[#fbf3df] text-[#a77a1d]",
        },
        {
            title: "Total Lectures",
            value: dashboard.lectures.length,
            error: errors.lectures,
            icon: School,
            color: "bg-[#f7e9ed] text-[#650d27]",
        },
        {
            title: "Attendance Rate",
            value: `${attendanceStatistics.percentage}%`,
            error: errors.attendance,
            icon: TrendingUp,
            color: "bg-[#e8f4ed] text-[#368357]",
        },
    ];

    const enrollmentData = [
        {
            label: "Current",
            students: dashboard.students.length,
        },
    ];

    function signOut() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    }

    return (
        <div className="min-h-screen bg-[#f6f6f8] text-[#29232a]">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#650d27] text-white shadow-xl transition-transform duration-300 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                } lg:translate-x-0`}
            >
                <div className="flex min-h-20 items-center justify-between border-b border-white/10 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#d5ad55] text-[#650d27] shadow-sm">
                            <School size={25} strokeWidth={2.2} />
                        </div>

                        <div>
                            <h1 className="text-sm font-extrabold tracking-[0.12em]">
                                DOMBOTOMBO
                            </h1>
                            <p className="mt-1 text-[10px] font-medium tracking-[0.16em] text-[#e7cbd3]">
                                SCHOOL PORTAL
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        aria-label="Close sidebar"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white lg:hidden"
                    >
                        <X size={22} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-6">
                    <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#d9aebb]">
                        Main Menu
                    </p>

                    <nav className="space-y-2">
                        {navigation.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    end={item.path === "/admin"}
                                    onClick={() => setSidebarOpen(false)}
                                    className={({ isActive }) =>
                                        `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                                            isActive
                                                ? "bg-[#e5b94b] text-[#650d27] shadow-sm"
                                                : "text-gray-200 hover:bg-white/10 hover:text-white"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon size={19} strokeWidth={2} />
                                            <span className="flex-1">
                                                {item.name}
                                            </span>
                                            {isActive && (
                                                <ChevronRight size={17} />
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                <div className="border-t border-white/10 p-4">
                    <NavLink
                        to="/admin/settings"
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                                isActive
                                    ? "bg-white/10 text-white"
                                    : "text-gray-200 hover:bg-white/10 hover:text-white"
                            }`
                        }
                    >
                        <Settings size={19} />
                        System Settings
                    </NavLink>

                    <NavLink
                        to="/login"
                        onClick={() => {
                            setSidebarOpen(false);
                            signOut();
                        }}
                        className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-200 transition hover:bg-white/10 hover:text-white"
                    >
                        <LogOut size={19} />
                        Sign Out
                    </NavLink>
                </div>
            </aside>

            {/* Main area */}
            <div className="min-h-screen lg:ml-72">
                {/* Topbar */}
                <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between border-b border-[#ece9eb] bg-white/95 px-5 py-3 backdrop-blur md:px-8">
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            aria-label="Open navigation menu"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 lg:hidden"
                        >
                            <Menu size={24} />
                        </button>

                        <div>
                            <h2 className="text-lg font-extrabold tracking-tight text-[#650d27]">
                                Admin Dashboard
                            </h2>
                            <p className="mt-0.5 hidden text-xs text-gray-500 sm:block">
                                School administration overview
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 md:gap-5">
                        <div className="hidden items-center rounded-xl border border-gray-100 bg-[#f8f7f8] px-3 py-2.5 md:flex">
                            <Search size={17} className="text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search..."
                                aria-label="Search"
                                className="w-36 bg-transparent px-2 text-sm text-gray-700 outline-none placeholder:text-gray-400"
                            />
                        </div>

                        {/* Notifications dropdown */}
                        <div className="relative">
                            <button
                                type="button"
                                aria-label="Notifications"
                                aria-expanded={notificationsOpen}
                                onClick={() => {
                                    const willOpen = !notificationsOpen;

                                    setNotificationsOpen(willOpen);
                                    setAccountMenuOpen(false);

                                    if (
                                        willOpen &&
                                        !loading &&
                                        notificationItems.length > 0
                                    ) {
                                        setReadNotificationIds((current) => [
                                            ...new Set([
                                                ...current,
                                                ...notificationItems.map(
                                                    (item) => item.id
                                                ),
                                            ]),
                                        ]);
                                    }
                                }}
                                className={`relative rounded-full p-2 transition ${
                                    notificationsOpen
                                        ? "bg-[#f7edf0] text-[#650d27]"
                                        : "text-gray-500 hover:bg-[#f7edf0] hover:text-[#650d27]"
                                }`}
                            >
                                <Bell size={21} />

                                {unreadNotificationCount > 0 && (
                                    <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[9px] font-bold text-white">
                                        {unreadNotificationCount}
                                    </span>
                                )}
                            </button>

                            {notificationsOpen && (
                                <div className="absolute right-0 top-full z-50 mt-3 w-[320px] overflow-hidden rounded-xl border border-[#eee9eb] bg-white shadow-xl sm:w-[370px]">
                                    <div className="flex items-center justify-between border-b border-[#eee9eb] px-5 py-4">
                                        <div>
                                            <h3 className="text-sm font-extrabold text-gray-800">
                                                Notifications
                                            </h3>
                                            <p className="mt-1 text-xs text-gray-500">
                                                {unreadNotificationCount === 0
                                                    ? "You're all caught up"
                                                    : `${unreadNotificationCount} unread notification${unreadNotificationCount === 1 ? "" : "s"}`}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setNotificationsOpen(false)
                                            }
                                            aria-label="Close notifications"
                                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                                        >
                                            <X size={17} />
                                        </button>
                                    </div>

                                    <div className="max-h-96 overflow-y-auto">
                                        {loading ? (
                                            <div className="px-5 py-10 text-center text-sm text-gray-400">
                                                Loading notifications...
                                            </div>
                                        ) : notificationItems.length === 0 ? (
                                            <div className="px-5 py-10 text-center">
                                                <Bell
                                                    size={28}
                                                    className="mx-auto mb-3 text-gray-300"
                                                />
                                                <p className="text-sm font-semibold text-gray-600">
                                                    No notifications
                                                </p>
                                                <p className="mt-1 text-xs text-gray-400">
                                                    New school updates will
                                                    appear here.
                                                </p>
                                            </div>
                                        ) : (
                                            notificationItems.map((item) => (
                                                <NavLink
                                                    key={item.id}
                                                    to={item.path}
                                                    onClick={() => {
                                                        setReadNotificationIds(
                                                            (current) =>
                                                                current.includes(
                                                                    item.id
                                                                )
                                                                    ? current
                                                                    : [
                                                                          ...current,
                                                                          item.id,
                                                                      ]
                                                        );
                                                        setNotificationsOpen(
                                                            false
                                                        );
                                                    }}
                                                    className="flex gap-3 border-b border-[#f1edef] px-5 py-4 transition hover:bg-[#fcf8fa]"
                                                >
                                                    <div
                                                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                                                            item.type ===
                                                            "announcement"
                                                                ? "bg-[#f7e9ed] text-[#790d29]"
                                                                : "bg-[#fbf3df] text-[#a77a1d]"
                                                        }`}
                                                    >
                                                        {item.type ===
                                                        "announcement" ? (
                                                            <Bell size={16} />
                                                        ) : (
                                                            <CalendarCheck
                                                                size={16}
                                                            />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <p className="text-xs font-bold text-gray-800">
                                                                {item.type ===
                                                                "announcement"
                                                                    ? "New announcement"
                                                                    : "Upcoming school event"}
                                                            </p>

                                                            {readNotificationIds.includes(
                                                                item.id
                                                            ) ? (
                                                                <span className="text-[9px] font-semibold uppercase tracking-wide text-gray-400">
                                                                    Read
                                                                </span>
                                                            ) : (
                                                                <span className="rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-bold text-red-600">
                                                                    New
                                                                </span>
                                                            )}
                                                        </div>

                                                        <p className="mt-1 text-sm text-gray-600">
                                                            {item.title}
                                                        </p>

                                                        <p className="mt-1 text-[10px] text-gray-400">
                                                            {item.date
                                                                ? new Date(
                                                                      item.date
                                                                  ).toLocaleString()
                                                                : "School update"}
                                                        </p>
                                                    </div>
                                                </NavLink>
                                            ))
                                        )}
                                    </div>

                                    <div className="border-t border-[#eee9eb] px-5 py-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setNotificationsOpen(false)
                                            }
                                            className="w-full text-center text-xs font-bold text-[#790d29] hover:text-[#a52a4d]"
                                        >
                                            Close notifications
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Principal account dropdown */}
                        <div className="relative border-l border-gray-100 pl-3 md:pl-5">
                            <button
                                type="button"
                                aria-label="Principal account menu"
                                aria-expanded={accountMenuOpen}
                                onClick={() => {
                                    setAccountMenuOpen((open) => !open);
                                    setNotificationsOpen(false);
                                }}
                                className="flex items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-gray-50"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#790d29] text-sm font-bold text-white shadow-sm">
                                    {firstInitial}
                                </div>

                                <div className="hidden text-left sm:block">
                                    <p className="text-sm font-bold text-gray-800">
                                        {loading
                                            ? "Loading..."
                                            : displayName}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        School Principal
                                    </p>
                                </div>

                                <ChevronDown
                                    size={17}
                                    className={`hidden text-gray-400 transition-transform sm:block ${
                                        accountMenuOpen ? "rotate-180" : ""
                                    }`}
                                />
                            </button>

                            {accountMenuOpen && (
                                <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-[#eee9eb] bg-white shadow-xl">
                                    <div className="border-b border-[#eee9eb] bg-[#fcf8fa] px-4 py-4">
                                        <p className="text-sm font-bold text-gray-800">
                                            {displayName}
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            {principal?.email ||
                                                "School Principal"}
                                        </p>
                                    </div>

                                    <div className="p-2">
                                        <NavLink
                                            to="/admin/account-settings"
                                            onClick={() =>
                                                setAccountMenuOpen(false)
                                            }
                                            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-700 transition hover:bg-[#f7e9ed] hover:text-[#790d29]"
                                        >
                                            <Settings size={18} />
                                            Account Settings
                                        </NavLink>

                                        <NavLink
                                            to="/login"
                                            onClick={() => {
                                                setAccountMenuOpen(false);
                                                signOut();
                                            }}
                                            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-600 transition hover:bg-red-50"
                                        >
                                            <LogOut size={18} />
                                            Sign Out
                                        </NavLink>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Dashboard content */}
                <main className="mx-auto w-full max-w-[1600px] space-y-7 p-5 md:p-8">
                    {/* Welcome */}
                    <section className="flex flex-col justify-between gap-5 rounded-xl bg-gradient-to-r from-[#650d27] to-[#831e3c] px-6 py-7 text-white shadow-sm sm:flex-row sm:items-center md:px-8">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e7c3ce]">
                                Welcome back,
                            </p>

                            <h1 className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl">
                                {loading
                                    ? "School Administrator"
                                    : displayName}
                            </h1>

                            <p className="mt-2 text-sm text-[#f0dce2]">
                                Here's what's happening at your school.
                            </p>
                        </div>

                        <div className="flex items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-bold text-white shadow-sm sm:self-center">
                            <CalendarCheck
                                size={18}
                                className="text-[#e6c36e]"
                            />
                            Academic Year 2026
                        </div>
                    </section>

                    {principalError && !loading && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            Principal profile: {principalError}
                        </div>
                    )}

                    {/* Statistics */}
                    <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className={`${cardClass} p-5`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div
                                            className={`grid h-12 w-12 place-items-center rounded-xl ${stat.color}`}
                                        >
                                            <Icon size={22} strokeWidth={2} />
                                        </div>

                                        <MoreHorizontal
                                            size={21}
                                            className="text-gray-400"
                                        />
                                    </div>

                                    <p className="mt-5 text-xs font-semibold text-gray-500">
                                        {stat.title}
                                    </p>

                                    <div className="mt-2 flex items-end justify-between gap-2">
                                        <h3 className="text-3xl font-extrabold tracking-tight text-[#29232a]">
                                            {loading
                                                ? "..."
                                                : stat.error
                                                  ? "—"
                                                  : stat.value}
                                        </h3>
                                    </div>

                                    {stat.error && !loading && (
                                        <p className="mt-2 text-[11px] leading-4 text-amber-700">
                                            {stat.error}
                                        </p>
                                    )}

                                    {!stat.error && !loading && (
                                        <p className="mt-2 text-[11px] text-gray-400">
                                            Live backend data
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </section>

                    {/* School Fees Overview */}
                    <section className={`${cardClass} p-5 md:p-6`}>
                        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h3 className="text-base font-extrabold text-gray-800">
                                    School Fees Overview
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                    Invoice balances and recorded payments
                                    across all students
                                </p>
                            </div>

                            <NavLink
                                to="/admin/fees"
                                className="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-[#650d27] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#790d29] sm:self-auto"
                            >
                                <Wallet size={15} />
                                Manage Fees
                                <ChevronRight size={15} />
                            </NavLink>
                        </div>

                        {(errors.invoices || errors.payments) && (
                            <div className="mb-4 rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
                                {errors.invoices && (
                                    <p>Invoices: {errors.invoices}</p>
                                )}
                                {errors.payments && (
                                    <p>Payments: {errors.payments}</p>
                                )}
                            </div>
                        )}

                        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="rounded-xl bg-[#f8f5f6] p-4">
                                <p className="text-xs font-semibold text-gray-500">
                                    Total Invoices
                                </p>
                                <p className="mt-2 text-2xl font-extrabold text-[#650d27]">
                                    {loading
                                        ? "..."
                                        : errors.invoices
                                          ? "—"
                                          : dashboard.invoices.length}
                                </p>
                            </div>

                            <div className="rounded-xl bg-[#f4f8f5] p-4">
                                <p className="text-xs font-semibold text-gray-500">
                                    Payments Recorded
                                </p>
                                <p className="mt-2 text-2xl font-extrabold text-[#368357]">
                                    {loading
                                        ? "..."
                                        : errors.payments
                                          ? "—"
                                          : dashboard.payments.length}
                                </p>
                            </div>

                            <div className="rounded-xl bg-[#fbf7ed] p-4">
                                <p className="text-xs font-semibold text-gray-500">
                                    Outstanding Invoices
                                </p>
                                <p className="mt-2 text-2xl font-extrabold text-[#a77a1d]">
                                    {loading
                                        ? "..."
                                        : errors.invoices
                                          ? "—"
                                          : unpaidInvoiceCount}
                                </p>
                            </div>
                        </div>

                        {loading ? (
                            <div className="py-6 text-center text-sm text-gray-400">
                                Loading fee information...
                            </div>
                        ) : errors.invoices ? (
                            <div className="py-5 text-center text-sm text-gray-500">
                                Invoice totals are currently unavailable.
                            </div>
                        ) : feeSummary.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#e8dfe3] px-4 py-7 text-center">
                                <Wallet
                                    size={28}
                                    className="mx-auto mb-2 text-gray-300"
                                />
                                <p className="text-sm font-semibold text-gray-600">
                                    No invoices recorded yet
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    Create student invoices to see fee totals
                                    here.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {feeSummary.map((summary) => (
                                    <div
                                        key={summary.currency}
                                        className="rounded-xl border border-[#eee9eb] p-4"
                                    >
                                        <div className="mb-3 flex items-center justify-between">
                                            <p className="text-sm font-extrabold text-gray-800">
                                                {summary.currency}
                                            </p>
                                            <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                                                Invoice totals
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                            <div>
                                                <p className="text-[11px] text-gray-500">
                                                    Invoiced
                                                </p>
                                                <p className="mt-1 text-sm font-bold text-gray-800">
                                                    {formatMoney(
                                                        summary.invoiced,
                                                        summary.currency
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-[11px] text-gray-500">
                                                    Collected
                                                </p>
                                                <p className="mt-1 text-sm font-bold text-[#368357]">
                                                    {formatMoney(
                                                        summary.collected,
                                                        summary.currency
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-[11px] text-gray-500">
                                                    Outstanding
                                                </p>
                                                <p className="mt-1 text-sm font-bold text-[#a77a1d]">
                                                    {formatMoney(
                                                        summary.outstanding,
                                                        summary.currency
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Charts */}
                    <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                        {/* Enrollment chart */}
                        <div className={`${cardClass} p-5 md:p-6 xl:col-span-2`}>
                            <div className="mb-6">
                                <h3 className="text-base font-extrabold text-gray-800">
                                    Current Student Enrollment
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                    Current registered student count
                                </p>
                            </div>

                            <div className="h-72">
                                {loading ? (
                                    <div className="flex h-full items-center justify-center text-sm text-gray-400">
                                        Loading student data...
                                    </div>
                                ) : errors.students ? (
                                    <div className="flex h-full flex-col items-center justify-center text-center">
                                        <GraduationCap
                                            size={32}
                                            className="mb-3 text-gray-300"
                                        />
                                        <p className="text-sm font-semibold text-gray-600">
                                            Student data unavailable
                                        </p>
                                        <p className="mt-1 text-xs text-gray-400">
                                            {errors.students}
                                        </p>
                                    </div>
                                ) : dashboard.students.length === 0 ? (
                                    <div className="flex h-full items-center justify-center text-sm text-gray-400">
                                        No student records found.
                                    </div>
                                ) : (
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <AreaChart
                                            data={enrollmentData}
                                            margin={{
                                                top: 8,
                                                right: 8,
                                                left: -18,
                                                bottom: 0,
                                            }}
                                        >
                                            <defs>
                                                <linearGradient
                                                    id="enrollmentColor"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="0%"
                                                        stopColor="#790d29"
                                                        stopOpacity={0.22}
                                                    />
                                                    <stop
                                                        offset="95%"
                                                        stopColor="#790d29"
                                                        stopOpacity={0}
                                                    />
                                                </linearGradient>
                                            </defs>

                                            <CartesianGrid
                                                stroke="#eee9eb"
                                                strokeDasharray="3 3"
                                                vertical={false}
                                            />

                                            <XAxis
                                                dataKey="label"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{
                                                    fill: "#89828a",
                                                    fontSize: 11,
                                                }}
                                                dy={8}
                                            />

                                            <YAxis
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{
                                                    fill: "#89828a",
                                                    fontSize: 11,
                                                }}
                                            />

                                            <Tooltip
                                                contentStyle={{
                                                    borderRadius: 10,
                                                    border: "1px solid #eee9eb",
                                                    boxShadow:
                                                        "0 8px 24px rgba(40, 20, 28, 0.08)",
                                                    fontSize: 12,
                                                }}
                                            />

                                            <Area
                                                type="monotone"
                                                dataKey="students"
                                                name="Students"
                                                stroke="#790d29"
                                                strokeWidth={3}
                                                fill="url(#enrollmentColor)"
                                                activeDot={{
                                                    r: 5,
                                                    strokeWidth: 0,
                                                }}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </div>

                        {/* Attendance chart */}
                        <div className={`${cardClass} p-5 md:p-6`}>
                            <div className="mb-6">
                                <h3 className="text-base font-extrabold text-gray-800">
                                    Weekly Attendance
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                    Recorded attendance over the last seven
                                    days
                                </p>
                            </div>

                            <div className="h-72">
                                {loading ? (
                                    <div className="flex h-full items-center justify-center text-sm text-gray-400">
                                        Loading attendance data...
                                    </div>
                                ) : errors.attendance ? (
                                    <div className="flex h-full flex-col items-center justify-center text-center">
                                        <CalendarCheck
                                            size={32}
                                            className="mb-3 text-gray-300"
                                        />
                                        <p className="text-sm font-semibold text-gray-600">
                                            Attendance data unavailable
                                        </p>
                                        <p className="mt-1 text-xs text-gray-400">
                                            {errors.attendance}
                                        </p>
                                    </div>
                                ) : dashboard.attendance.length === 0 ? (
                                    <div className="flex h-full items-center justify-center text-sm text-gray-400">
                                        No attendance records found.
                                    </div>
                                ) : (
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <AreaChart
                                            data={weeklyAttendanceData}
                                            margin={{
                                                top: 8,
                                                right: 8,
                                                left: -18,
                                                bottom: 0,
                                            }}
                                        >
                                            <defs>
                                                <linearGradient
                                                    id="weeklyPresent"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="0%"
                                                        stopColor="#368357"
                                                        stopOpacity={0.25}
                                                    />
                                                    <stop
                                                        offset="95%"
                                                        stopColor="#368357"
                                                        stopOpacity={0}
                                                    />
                                                </linearGradient>

                                                <linearGradient
                                                    id="weeklyAbsent"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="0%"
                                                        stopColor="#dc5656"
                                                        stopOpacity={0.2}
                                                    />
                                                    <stop
                                                        offset="95%"
                                                        stopColor="#dc5656"
                                                        stopOpacity={0}
                                                    />
                                                </linearGradient>
                                            </defs>

                                            <CartesianGrid
                                                stroke="#eee9eb"
                                                strokeDasharray="3 3"
                                                vertical={false}
                                            />

                                            <XAxis
                                                dataKey="day"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{
                                                    fill: "#89828a",
                                                    fontSize: 11,
                                                }}
                                                dy={8}
                                            />

                                            <YAxis
                                                allowDecimals={false}
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{
                                                    fill: "#89828a",
                                                    fontSize: 11,
                                                }}
                                            />

                                            <Tooltip
                                                contentStyle={{
                                                    borderRadius: 10,
                                                    border: "1px solid #eee9eb",
                                                    boxShadow:
                                                        "0 8px 24px rgba(40, 20, 28, 0.08)",
                                                    fontSize: 12,
                                                }}
                                            />

                                            <Area
                                                type="monotone"
                                                dataKey="present"
                                                name="Present"
                                                stroke="#368357"
                                                strokeWidth={2.5}
                                                fill="url(#weeklyPresent)"
                                            />

                                            <Area
                                                type="monotone"
                                                dataKey="absent"
                                                name="Absent"
                                                stroke="#dc5656"
                                                strokeWidth={2.5}
                                                fill="url(#weeklyAbsent)"
                                            />

                                            <Area
                                                type="monotone"
                                                dataKey="late"
                                                name="Late"
                                                stroke="#d5ad55"
                                                strokeWidth={2}
                                                fill="transparent"
                                            />

                                            <Area
                                                type="monotone"
                                                dataKey="excused"
                                                name="Excused"
                                                stroke="#6485bd"
                                                strokeWidth={2}
                                                fill="transparent"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                )}
                            </div>

                            {!loading && !errors.attendance && (
                                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#eee9eb] pt-4 sm:grid-cols-4">
                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Present
                                        </p>
                                        <p className="mt-1 text-lg font-extrabold text-[#368357]">
                                            {attendanceStatistics.present}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Absent
                                        </p>
                                        <p className="mt-1 text-lg font-extrabold text-red-600">
                                            {attendanceStatistics.absent}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Late
                                        </p>
                                        <p className="mt-1 text-lg font-extrabold text-[#b38a2e]">
                                            {attendanceStatistics.late}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Excused
                                        </p>
                                        <p className="mt-1 text-lg font-extrabold text-blue-600">
                                            {attendanceStatistics.excused}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Recent activity and announcements */}
                    <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                        {/* Upcoming School Events */}
                        <div className={`${cardClass} p-5 md:p-6`}>
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-extrabold text-gray-800">
                                        Upcoming School Events
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Next scheduled school activities
                                    </p>
                                </div>

                                <NavLink
                                    to="/admin/events"
                                    className="text-xs font-bold text-[#790d29] transition hover:text-[#a52a4d]"
                                >
                                    View all
                                </NavLink>
                            </div>

                            {loading ? (
                                <div className="flex min-h-48 items-center justify-center text-sm text-gray-400">
                                    Loading upcoming events...
                                </div>
                            ) : errors.events ? (
                                <div className="flex min-h-48 flex-col items-center justify-center text-center">
                                    <CalendarCheck
                                        size={30}
                                        className="mb-3 text-gray-300"
                                    />
                                    <p className="text-sm font-semibold text-gray-600">
                                        Events unavailable
                                    </p>
                                    <p className="mt-1 text-xs text-gray-400">
                                        {errors.events}
                                    </p>
                                </div>
                            ) : upcomingEvents.length === 0 ? (
                                <div className="flex min-h-48 flex-col items-center justify-center text-center">
                                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#f7e9ed] text-[#790d29]">
                                        <CalendarCheck size={22} />
                                    </div>
                                    <p className="mt-4 text-sm font-bold text-gray-700">
                                        No upcoming events
                                    </p>
                                    <p className="mt-2 max-w-xs text-xs leading-5 text-gray-400">
                                        Published upcoming school events will
                                        appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {upcomingEvents.map((event) => (
                                        <div
                                            key={event.id}
                                            className="rounded-xl border border-[#eee9eb] bg-[#fcfbfc] p-4 transition hover:border-[#e3c5cf]"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="flex min-h-12 min-w-12 flex-col items-center justify-center rounded-lg bg-[#f7e9ed] text-[#790d29]">
                                                    <span className="text-[10px] font-bold uppercase">
                                                        {new Date(
                                                            event.startDateTime
                                                        ).toLocaleDateString(
                                                            "en-US",
                                                            { month: "short" }
                                                        )}
                                                    </span>

                                                    <span className="text-lg font-extrabold leading-5">
                                                        {new Date(
                                                            event.startDateTime
                                                        ).getDate()}
                                                    </span>
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <h4 className="text-sm font-bold text-gray-800">
                                                        {event.title}
                                                    </h4>

                                                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[#9b741e]">
                                                        {event.category?.replaceAll(
                                                            "_",
                                                            " "
                                                        ) || "SCHOOL EVENT"}
                                                    </p>

                                                    <div className="mt-2 space-y-1">
                                                        <p className="flex items-center gap-2 text-xs text-gray-500">
                                                            <CalendarCheck size={13} />
                                                            {new Date(
                                                                event.startDateTime
                                                            ).toLocaleDateString(
                                                                "en-US",
                                                                {
                                                                    weekday: "long",
                                                                    year: "numeric",
                                                                    month: "short",
                                                                    day: "numeric",
                                                                }
                                                            )}
                                                        </p>

                                                        <p className="flex items-center gap-2 text-xs text-gray-500">
                                                            <CalendarCheck size={13} />
                                                            {new Date(
                                                                event.startDateTime
                                                            ).toLocaleTimeString(
                                                                "en-US",
                                                                {
                                                                    hour: "2-digit",
                                                                    minute: "2-digit",
                                                                }
                                                            )}
                                                        </p>

                                                        {event.venue && (
                                                            <p className="flex items-center gap-2 text-xs text-gray-500">
                                                                <School size={13} />
                                                                {event.venue}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <NavLink
                                to="/admin/events"
                                className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-[#eee9eb] px-4 py-3 text-xs font-bold text-[#650d27] transition hover:bg-[#f7e9ed]"
                            >
                                Manage School Events
                                <ChevronRight size={15} />
                            </NavLink>
                        </div>

                        {/* Announcements */}
                        <div className={`${cardClass} p-5 md:p-6`}>
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-extrabold text-gray-800">
                                        School Announcements
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Latest published school notices
                                    </p>
                                </div>

                                <NavLink
                                    to="/admin/announcements"
                                    className="text-xs font-bold text-[#790d29] transition hover:text-[#a52a4d]"
                                >
                                    View all
                                </NavLink>
                            </div>

                            {loading ? (
                                <div className="flex min-h-48 items-center justify-center text-sm text-gray-400">
                                    Loading announcements...
                                </div>
                            ) : errors.announcements ? (
                                <div className="flex min-h-48 flex-col items-center justify-center text-center">
                                    <Bell
                                        size={30}
                                        className="mb-3 text-gray-300"
                                    />
                                    <p className="text-sm font-semibold text-gray-600">
                                        Announcements unavailable
                                    </p>
                                    <p className="mt-1 text-xs text-gray-400">
                                        {errors.announcements}
                                    </p>
                                </div>
                            ) : latestAnnouncements.length === 0 ? (
                                <div className="flex min-h-48 flex-col items-center justify-center text-center">
                                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#f7e9ed] text-[#790d29]">
                                        <Bell size={22} />
                                    </div>
                                    <p className="mt-4 text-sm font-bold text-gray-700">
                                        No published announcements
                                    </p>
                                    <p className="mt-2 max-w-xs text-xs leading-5 text-gray-400">
                                        Published school notices will appear
                                        here.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {latestAnnouncements.map(
                                        (announcement) => (
                                            <div
                                                key={announcement.id}
                                                className="rounded-xl border border-[#eee9eb] bg-[#fcfbfc] p-4 transition hover:border-[#e3c5cf]"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f7e9ed] text-[#790d29]">
                                                        <Bell size={17} />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <h4 className="text-sm font-bold text-gray-800">
                                                            {announcement.title}
                                                        </h4>

                                                        <p className="mt-1 text-xs leading-5 text-gray-500">
                                                            {announcement.content}
                                                        </p>

                                                        <p className="mt-3 text-[10px] font-semibold text-gray-400">
                                                            {announcement.publishedAt
                                                                ? new Date(
                                                                      announcement.publishedAt
                                                                  ).toLocaleDateString()
                                                                : announcement.createdAt
                                                                  ? new Date(
                                                                        announcement.createdAt
                                                                    ).toLocaleDateString()
                                                                  : "Publication date unavailable"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    )}
                                </div>
                            )}

                            <NavLink
                                to="/admin/announcements"
                                className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-[#eee9eb] px-4 py-3 text-xs font-bold text-[#650d27] transition hover:bg-[#f7e9ed]"
                            >
                                Manage Announcements
                                <ChevronRight size={15} />
                            </NavLink>
                        </div>

                        {/* Recent Activity */}
                        <div className={`${cardClass} p-5 md:p-6`}>
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-extrabold text-gray-800">
                                        Recent Activity
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Latest actions across the school portal
                                    </p>
                                </div>

                                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f7e9ed] text-[#790d29]">
                                    <ClipboardList size={20} />
                                </div>
                            </div>

                            {loading ? (
                                <div className="flex min-h-48 items-center justify-center text-sm text-gray-400">
                                    Loading activity...
                                </div>
                            ) : errors.activityLogs ? (
                                <div className="flex min-h-48 flex-col items-center justify-center text-center">
                                    <ClipboardList
                                        size={30}
                                        className="mb-3 text-gray-300"
                                    />
                                    <p className="text-sm font-semibold text-gray-600">
                                        Activity unavailable
                                    </p>
                                    <p className="mt-2 text-xs text-gray-400">
                                        {errors.activityLogs}
                                    </p>
                                </div>
                            ) : recentActivities.length === 0 ? (
                                <div className="flex min-h-48 flex-col items-center justify-center text-center">
                                    <ClipboardList
                                        size={30}
                                        className="mb-3 text-gray-300"
                                    />
                                    <p className="text-sm font-semibold text-gray-600">
                                        No activity recorded yet
                                    </p>
                                    <p className="mt-2 text-xs text-gray-400">
                                        School portal activities will appear
                                        here.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {recentActivities.map((activity) => (
                                        <div
                                            key={activity.id}
                                            className="flex gap-3 border-b border-[#eee9eb] pb-4 last:border-0 last:pb-0"
                                        >
                                            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f7e9ed] text-[#790d29]">
                                                <ClipboardList size={16} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-xs font-bold text-gray-800">
                                                        {activity.userName ||
                                                            "System"}
                                                    </span>
                                                    <span className="rounded-md bg-[#f7e9ed] px-2 py-1 text-[9px] font-bold uppercase text-[#790d29]">
                                                        {activity.action}
                                                    </span>
                                                </div>

                                                <p className="mt-1 text-xs leading-5 text-gray-600">
                                                    {activity.description}
                                                </p>

                                                <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-gray-400">
                                                    <span>
                                                        {activity.role ||
                                                            "SYSTEM"}
                                                    </span>
                                                    <span>•</span>
                                                    <span>
                                                        {activity.entityType?.replaceAll(
                                                            "_",
                                                            " "
                                                        )}
                                                    </span>
                                                    <span>•</span>
                                                    <span>
                                                        {activity.createdAt
                                                            ? new Date(
                                                                  activity.createdAt
                                                              ).toLocaleString()
                                                            : "Date unavailable"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    <footer className="border-t border-[#ece9eb] pt-5 text-center text-[11px] text-gray-400">
                        © {new Date().getFullYear()} Dombotombo Government
                        Primary School. All rights reserved.
                    </footer>
                </main>
            </div>
        </div>
    );
}
