
import { useEffect, useMemo, useState } from "react";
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
    Plus,
    Search,
    CalendarDays,
    MapPin,
    Clock,
    Pencil,
    Trash2,
    RefreshCw,
    Eye,
    Filter,
    CheckCircle2,
    AlertCircle,
    XCircle,
    PartyPopper,
} from "lucide-react";

import {
    getAllEvents,
    createEvent,
    updateEvent,
    deleteEvent,
} from "../../services/eventService";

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
    { name: "Events", path: "/admin/events", icon: CalendarDays },
];

const cardClass =
    "rounded-xl border border-[#eee9eb] bg-white shadow-sm";

const categories = [
    "SPORTS",
    "ACADEMIC",
    "MEETING",
    "CEREMONY",
    "CULTURAL",
    "EDUCATIONAL_TRIP",
    "FUNDRAISING",
    "OTHER",
];

const statuses = [
    "DRAFT",
    "PUBLISHED",
    "CANCELLED",
    "COMPLETED",
];

const emptyForm = {
    title: "",
    description: "",
    category: "ACADEMIC",
    startDateTime: "",
    endDateTime: "",
    venue: "",
    organizer: "",
    status: "DRAFT",
};

function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatTime(value) {
    if (!value) return "—";

    return new Date(value).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

function toDateTimeLocal(value) {
    if (!value) return "";

    return value.slice(0, 16);
}

function getStatusStyle(status) {
    const styles = {
        PUBLISHED: "bg-green-50 text-green-700 border-green-100",
        DRAFT: "bg-amber-50 text-amber-700 border-amber-100",
        CANCELLED: "bg-red-50 text-red-700 border-red-100",
        COMPLETED: "bg-blue-50 text-blue-700 border-blue-100",
    };

    return styles[status] || "bg-gray-50 text-gray-600 border-gray-100";
}

function getCategoryLabel(category) {
    return (category || "OTHER")
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function Events() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [categoryFilter, setCategoryFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const [selectedEvent, setSelectedEvent] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    async function loadEvents() {
        try {
            setLoading(true);
            setError("");

            const data = await getAllEvents();
            setEvents(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load school events."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadEvents();
    }, []);

    const stats = useMemo(() => ({
        total: events.length,
        published: events.filter(
            (event) => event.status === "PUBLISHED"
        ).length,
        drafts: events.filter(
            (event) => event.status === "DRAFT"
        ).length,
        completed: events.filter(
            (event) => event.status === "COMPLETED"
        ).length,
    }), [events]);

    const filteredEvents = useMemo(() => {
        return events.filter((event) => {
            const query = search.toLowerCase();

            const matchesSearch =
                event.title?.toLowerCase().includes(query) ||
                event.venue?.toLowerCase().includes(query) ||
                event.organizer?.toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === "ALL" ||
                event.status === statusFilter;

            const matchesCategory =
                categoryFilter === "ALL" ||
                event.category === categoryFilter;

            return matchesSearch && matchesStatus && matchesCategory;
        });
    }, [events, search, statusFilter, categoryFilter]);

    function openCreateModal() {
        setEditingEvent(null);
        setForm(emptyForm);
        setModalOpen(true);
    }

    function openEditModal(event) {
        setEditingEvent(event);

        setForm({
            title: event.title || "",
            description: event.description || "",
            category: event.category || "ACADEMIC",
            startDateTime: toDateTimeLocal(event.startDateTime),
            endDateTime: toDateTimeLocal(event.endDateTime),
            venue: event.venue || "",
            organizer: event.organizer || "",
            status: event.status || "DRAFT",
        });

        setModalOpen(true);
    }

    function closeModal() {
        if (saving) return;

        setModalOpen(false);
        setEditingEvent(null);
        setForm(emptyForm);
    }

    function handleFormChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!form.title.trim()) {
            setError("Please enter an event title.");
            return;
        }

        if (!form.startDateTime || !form.endDateTime) {
            setError("Please provide both event dates.");
            return;
        }

        if (
            new Date(form.endDateTime) <=
            new Date(form.startDateTime)
        ) {
            setError("The event end date must be after its start date.");
            return;
        }

        const payload = {
            ...form,
            title: form.title.trim(),
            startDateTime: form.startDateTime,
            endDateTime: form.endDateTime,
        };

        try {
            setSaving(true);

            if (editingEvent) {
                await updateEvent(editingEvent.id, payload);
                setSuccess("Event updated successfully.");
            } else {
                await createEvent(payload);
                setSuccess("Event created successfully.");
            }

            setModalOpen(false);
            setEditingEvent(null);
            setForm(emptyForm);

            await loadEvents();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to save event."
            );
        } finally {
            setSaving(false);
        }
    }

    async function changeStatus(event, status) {
        try {
            setError("");
            setSuccess("");

            await updateEvent(event.id, { status });

            setSuccess(
                `Event ${status.toLowerCase()} successfully.`
            );

            await loadEvents();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update event status."
            );
        }
    }

    async function handleDelete() {
        if (!deleteTarget) return;

        try {
            setError("");
            setSuccess("");

            await deleteEvent(deleteTarget.id);

            setDeleteTarget(null);
            setSuccess("Event deleted successfully.");

            await loadEvents();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete event."
            );
        }
    }

    function signOut() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    }

    const statCards = [
        {
            title: "Total Events",
            value: stats.total,
            icon: CalendarDays,
            color: "bg-[#f7e9ed] text-[#650d27]",
        },
        {
            title: "Published Events",
            value: stats.published,
            icon: CheckCircle2,
            color: "bg-[#e8f4ed] text-[#368357]",
        },
        {
            title: "Draft Events",
            value: stats.drafts,
            icon: ClipboardList,
            color: "bg-[#fbf3df] text-[#a77a1d]",
        },
        {
            title: "Completed Events",
            value: stats.completed,
            icon: PartyPopper,
            color: "bg-[#eaf1fb] text-[#3b69a1]",
        },
    ];

    return (
        <div className="min-h-screen bg-[#f6f6f8] text-[#29232a]">

            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close navigation overlay"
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
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#d5ad55] text-[#650d27]">
                            <School size={25} />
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
                        className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden"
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
                                        `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                            isActive
                                                ? "bg-[#e5b94b] text-[#650d27]"
                                                : "text-gray-200 hover:bg-white/10 hover:text-white"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon size={19} />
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
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-200 hover:bg-white/10"
                    >
                        <Settings size={19} />
                        Settings
                    </NavLink>

                    <NavLink
                        to="/login"
                        onClick={() => {
                            setSidebarOpen(false);
                            signOut();
                        }}
                        className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-200 hover:bg-white/10"
                    >
                        <LogOut size={19} />
                        Sign Out
                    </NavLink>
                </div>
            </aside>

            {/* Main content */}
            <div className="min-h-screen lg:ml-72">

                {/* Topbar */}
                <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between border-b border-[#ece9eb] bg-white/95 px-5 py-3 backdrop-blur md:px-8">
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            aria-label="Open navigation menu"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
                        >
                            <Menu size={24} />
                        </button>

                        <div>
                            <h2 className="text-lg font-extrabold text-[#650d27]">
                                School Events
                            </h2>
                            <p className="mt-0.5 hidden text-xs text-gray-500 sm:block">
                                Manage school activities and important dates
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="flex items-center gap-2 rounded-xl bg-[#790d29] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#650d27]"
                    >
                        <Plus size={18} />
                        <span className="hidden sm:inline">Create Event</span>
                        <span className="sm:hidden">Create</span>
                    </button>
                </header>

                <main className="mx-auto w-full max-w-[1600px] space-y-7 p-5 md:p-8">

                    {/* Page introduction */}
                    <section className="flex flex-col justify-between gap-5 rounded-xl bg-gradient-to-r from-[#650d27] to-[#831e3c] px-6 py-7 text-white shadow-sm sm:flex-row sm:items-center md:px-8">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e7c3ce]">
                                School Administration
                            </p>
                            <h1 className="mt-2 text-2xl font-extrabold md:text-3xl">
                                Events Management
                            </h1>
                            <p className="mt-2 max-w-xl text-sm text-[#f0dce2]">
                                Create, organize and manage school events,
                                ceremonies, meetings and activities.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-bold sm:self-center">
                            <CalendarDays size={19} className="text-[#e6c36e]" />
                            School Calendar
                        </div>
                    </section>

                    {/* Alerts */}
                    {error && (
                        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            <AlertCircle size={19} className="mt-0.5 shrink-0" />
                            <p className="flex-1">{error}</p>
                            <button
                                type="button"
                                onClick={() => setError("")}
                                aria-label="Dismiss error"
                            >
                                <X size={17} />
                            </button>
                        </div>
                    )}

                    {success && (
                        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                            <p className="flex-1">{success}</p>
                            <button
                                type="button"
                                onClick={() => setSuccess("")}
                                aria-label="Dismiss success message"
                            >
                                <X size={17} />
                            </button>
                        </div>
                    )}

                    {/* Statistics */}
                    <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {statCards.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className={`${cardClass} p-5`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className={`grid h-12 w-12 place-items-center rounded-xl ${stat.color}`}>
                                            <Icon size={22} />
                                        </div>
                                        <CalendarCheck size={19} className="text-gray-300" />
                                    </div>

                                    <p className="mt-5 text-xs font-semibold text-gray-500">
                                        {stat.title}
                                    </p>

                                    <h3 className="mt-2 text-3xl font-extrabold text-[#29232a]">
                                        {loading ? "..." : stat.value}
                                    </h3>
                                </div>
                            );
                        })}
                    </section>

                    {/* Events list */}
                    <section className={`${cardClass} overflow-hidden`}>
                        <div className="flex flex-col justify-between gap-4 border-b border-[#eee9eb] p-5 md:flex-row md:items-center md:p-6">
                            <div>
                                <h3 className="text-base font-extrabold text-gray-800">
                                    School Events
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                    {filteredEvents.length} event(s) found
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={loadEvents}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 rounded-lg border border-[#eee9eb] px-3 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                            >
                                <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
                                Refresh
                            </button>
                        </div>

                        {/* Filters */}
                        <div className="grid grid-cols-1 gap-3 border-b border-[#eee9eb] bg-[#fcfbfc] p-5 md:grid-cols-3">
                            <div className="flex items-center rounded-xl border border-[#eee9eb] bg-white px-3">
                                <Search size={17} className="text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search events..."
                                    className="w-full bg-transparent px-2 py-3 text-sm outline-none"
                                />
                            </div>

                            <div className="relative">
                                <Filter size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <select
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value)}
                                    className="w-full appearance-none rounded-xl border border-[#eee9eb] bg-white py-3 pl-9 pr-3 text-sm outline-none focus:border-[#790d29]"
                                >
                                    <option value="ALL">All statuses</option>
                                    {statuses.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <select
                                value={categoryFilter}
                                onChange={(event) => setCategoryFilter(event.target.value)}
                                className="w-full rounded-xl border border-[#eee9eb] bg-white px-3 py-3 text-sm outline-none focus:border-[#790d29]"
                            >
                                <option value="ALL">All categories</option>
                                {categories.map((category) => (
                                    <option key={category} value={category}>
                                        {getCategoryLabel(category)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px] text-left">
                                <thead className="bg-[#faf9fa] text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">
                                    <tr>
                                        <th className="px-6 py-4">Event</th>
                                        <th className="px-6 py-4">Category</th>
                                        <th className="px-6 py-4">Date & Time</th>
                                        <th className="px-6 py-4">Venue</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#f0edef]">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-16 text-center text-sm text-gray-400">
                                                Loading school events...
                                            </td>
                                        </tr>
                                    ) : filteredEvents.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-16 text-center">
                                                <CalendarDays size={35} className="mx-auto text-gray-300" />
                                                <p className="mt-3 text-sm font-bold text-gray-600">
                                                    No events found
                                                </p>
                                                <p className="mt-1 text-xs text-gray-400">
                                                    Create an event or adjust your filters.
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredEvents.map((event) => (
                                            <tr key={event.id} className="transition hover:bg-[#fcfafb]">
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-bold text-gray-800">
                                                        {event.title}
                                                    </p>
                                                    <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                                                        {event.description || "No description"}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="rounded-lg bg-[#f7e9ed] px-2.5 py-1.5 text-xs font-semibold text-[#790d29]">
                                                        {getCategoryLabel(event.category)}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <p className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                                                        <CalendarDays size={14} className="text-gray-400" />
                                                        {formatDate(event.startDateTime)}
                                                    </p>
                                                    <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                                                        <Clock size={14} className="text-gray-400" />
                                                        {formatTime(event.startDateTime)} – {formatTime(event.endDateTime)}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <p className="flex max-w-[180px] items-center gap-2 text-xs text-gray-600">
                                                        <MapPin size={14} className="shrink-0 text-gray-400" />
                                                        <span className="truncate">{event.venue || "Not specified"}</span>
                                                    </p>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(event.status)}`}>
                                                        {event.status}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            type="button"
                                                            title="View event"
                                                            onClick={() => setSelectedEvent(event)}
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-[#650d27]"
                                                        >
                                                            <Eye size={16} />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            title="Edit event"
                                                            onClick={() => openEditModal(event)}
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-[#f7e9ed] hover:text-[#650d27]"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        {event.status === "DRAFT" && (
                                                            <button
                                                                type="button"
                                                                title="Publish event"
                                                                onClick={() => changeStatus(event, "PUBLISHED")}
                                                                className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                                                            >
                                                                <CheckCircle2 size={16} />
                                                            </button>
                                                        )}

                                                        {event.status === "PUBLISHED" && (
                                                            <button
                                                                type="button"
                                                                title="Cancel event"
                                                                onClick={() => changeStatus(event, "CANCELLED")}
                                                                className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                                                            >
                                                                <XCircle size={16} />
                                                            </button>
                                                        )}

                                                        <button
                                                            type="button"
                                                            title="Delete event"
                                                            onClick={() => setDeleteTarget(event)}
                                                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <footer className="border-t border-[#ece9eb] pt-5 text-center text-[11px] text-gray-400">
                        © {new Date().getFullYear()} Dombotombo Government Primary School. All rights reserved.
                    </footer>
                </main>
            </div>

            {/* Create / Edit modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#eee9eb] px-6 py-5">
                            <div>
                                <h3 className="text-lg font-extrabold text-[#650d27]">
                                    {editingEvent ? "Edit Event" : "Create School Event"}
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                    Enter the event details below.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-6">
                            <div>
                                <label className="mb-2 block text-xs font-bold text-gray-700">
                                    Event Title *
                                </label>
                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleFormChange}
                                    required
                                    maxLength={150}
                                    placeholder="e.g. Annual Sports Day"
                                    className="w-full rounded-xl border border-[#e8e3e6] px-4 py-3 text-sm outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold text-gray-700">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleFormChange}
                                    rows={3}
                                    placeholder="Describe the event..."
                                    className="w-full resize-none rounded-xl border border-[#e8e3e6] px-4 py-3 text-sm outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-xs font-bold text-gray-700">
                                        Category *
                                    </label>
                                    <select
                                        name="category"
                                        value={form.category}
                                        onChange={handleFormChange}
                                        required
                                        className="w-full rounded-xl border border-[#e8e3e6] bg-white px-4 py-3 text-sm outline-none focus:border-[#790d29]"
                                    >
                                        {categories.map((category) => (
                                            <option key={category} value={category}>
                                                {getCategoryLabel(category)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold text-gray-700">
                                        Status *
                                    </label>
                                    <select
                                        name="status"
                                        value={form.status}
                                        onChange={handleFormChange}
                                        required
                                        className="w-full rounded-xl border border-[#e8e3e6] bg-white px-4 py-3 text-sm outline-none focus:border-[#790d29]"
                                    >
                                        {statuses.map((status) => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-xs font-bold text-gray-700">
                                        Start Date & Time *
                                    </label>
                                    <input
                                        type="datetime-local"
                                        name="startDateTime"
                                        value={form.startDateTime}
                                        onChange={handleFormChange}
                                        required
                                        className="w-full rounded-xl border border-[#e8e3e6] px-3 py-3 text-sm outline-none focus:border-[#790d29]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold text-gray-700">
                                        End Date & Time *
                                    </label>
                                    <input
                                        type="datetime-local"
                                        name="endDateTime"
                                        value={form.endDateTime}
                                        onChange={handleFormChange}
                                        required
                                        className="w-full rounded-xl border border-[#e8e3e6] px-3 py-3 text-sm outline-none focus:border-[#790d29]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-xs font-bold text-gray-700">
                                        Venue
                                    </label>
                                    <input
                                        name="venue"
                                        value={form.venue}
                                        onChange={handleFormChange}
                                        maxLength={200}
                                        placeholder="Event location"
                                        className="w-full rounded-xl border border-[#e8e3e6] px-4 py-3 text-sm outline-none focus:border-[#790d29]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold text-gray-700">
                                        Organizer
                                    </label>
                                    <input
                                        name="organizer"
                                        value={form.organizer}
                                        onChange={handleFormChange}
                                        maxLength={150}
                                        placeholder="Responsible person or department"
                                        className="w-full rounded-xl border border-[#e8e3e6] px-4 py-3 text-sm outline-none focus:border-[#790d29]"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-[#eee9eb] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-[#790d29] px-6 py-3 text-sm font-bold text-white hover:bg-[#650d27] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving && (
                                        <RefreshCw size={16} className="animate-spin" />
                                    )}
                                    {saving
                                        ? "Saving..."
                                        : editingEvent
                                          ? "Save Changes"
                                          : "Create Event"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View event modal */}
            {selectedEvent && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#eee9eb] px-6 py-5">
                            <h3 className="text-lg font-extrabold text-[#650d27]">
                                Event Details
                            </h3>
                            <button
                                type="button"
                                onClick={() => setSelectedEvent(null)}
                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="space-y-5 p-6">
                            <div>
                                <span className={`rounded-full border px-3 py-1 text-[10px] font-bold ${getStatusStyle(selectedEvent.status)}`}>
                                    {selectedEvent.status}
                                </span>
                                <h4 className="mt-3 text-xl font-extrabold text-gray-800">
                                    {selectedEvent.title}
                                </h4>
                                <p className="mt-2 text-sm leading-6 text-gray-500">
                                    {selectedEvent.description || "No description provided."}
                                </p>
                            </div>

                            <div className="space-y-4 rounded-xl bg-[#faf8f9] p-4">
                                <div className="flex items-center gap-3 text-sm">
                                    <CalendarDays size={18} className="text-[#790d29]" />
                                    <span className="text-gray-700">
                                        {formatDate(selectedEvent.startDateTime)}
                                    </span>
                                </div>

                                <div className="flex items-center gap-3 text-sm">
                                    <Clock size={18} className="text-[#790d29]" />
                                    <span className="text-gray-700">
                                        {formatTime(selectedEvent.startDateTime)} – {formatTime(selectedEvent.endDateTime)}
                                    </span>
                                </div>

                                <div className="flex items-center gap-3 text-sm">
                                    <MapPin size={18} className="text-[#790d29]" />
                                    <span className="text-gray-700">
                                        {selectedEvent.venue || "Venue not specified"}
                                    </span>
                                </div>

                                <div className="flex items-center gap-3 text-sm">
                                    <Users size={18} className="text-[#790d29]" />
                                    <span className="text-gray-700">
                                        {selectedEvent.organizer || "Organizer not specified"}
                                    </span>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedEvent(null);
                                        openEditModal(selectedEvent);
                                    }}
                                    className="flex items-center gap-2 rounded-xl bg-[#790d29] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#650d27]"
                                >
                                    <Pencil size={16} />
                                    Edit Event
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete confirmation */}
            {deleteTarget && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600">
                            <Trash2 size={25} />
                        </div>

                        <h3 className="mt-4 text-center text-lg font-extrabold text-gray-800">
                            Delete Event?
                        </h3>

                        <p className="mt-2 text-center text-sm leading-6 text-gray-500">
                            Are you sure you want to delete
                            {" "}
                            <strong className="text-gray-700">
                                {deleteTarget.title}
                            </strong>
                            ? This action cannot be undone.
                        </p>

                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50"
                            >
                                Keep Event
                            </button>

                            <button
                                type="button"
                                onClick={handleDelete}
                                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700"
                            >
                                Delete Event
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
