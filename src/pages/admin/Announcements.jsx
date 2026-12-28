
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
    Pencil,
    Trash2,
    RefreshCw,
    Eye,
    Filter,
    CheckCircle2,
    AlertCircle,
    XCircle,
    Archive,
    FileText,
} from "lucide-react";

import {
    getAllAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
} from "../../services/announcementService";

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
    "rounded-xl border border-[#eee9eb] bg-white shadow-sm";

const statuses = ["DRAFT", "PUBLISHED", "ARCHIVED"];

const emptyForm = {
    title: "",
    content: "",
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

function formatDateTime(value) {
    if (!value) return "—";

    return new Date(value).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getStatusStyle(status) {
    const styles = {
        PUBLISHED: "bg-green-50 text-green-700 border-green-100",
        DRAFT: "bg-amber-50 text-amber-700 border-amber-100",
        ARCHIVED: "bg-gray-100 text-gray-600 border-gray-200",
    };

    return styles[status] || "bg-gray-50 text-gray-600 border-gray-100";
}

export default function Announcements() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    async function loadAnnouncements() {
        try {
            setLoading(true);
            setError("");

            const data = await getAllAnnouncements();

            setAnnouncements(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load announcements."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadAnnouncements();
    }, []);

    const stats = useMemo(() => ({
        total: announcements.length,
        published: announcements.filter(
            (item) => item.status === "PUBLISHED"
        ).length,
        drafts: announcements.filter(
            (item) => item.status === "DRAFT"
        ).length,
        archived: announcements.filter(
            (item) => item.status === "ARCHIVED"
        ).length,
    }), [announcements]);

    const filteredAnnouncements = useMemo(() => {
        return announcements.filter((item) => {
            const query = search.toLowerCase();

            const matchesSearch =
                item.title?.toLowerCase().includes(query) ||
                item.content?.toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === "ALL" ||
                item.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [announcements, search, statusFilter]);

    function openCreateModal() {
        setEditingAnnouncement(null);
        setForm(emptyForm);
        setError("");
        setModalOpen(true);
    }

    function openEditModal(item) {
        setEditingAnnouncement(item);

        setForm({
            title: item.title || "",
            content: item.content || "",
            status: item.status || "DRAFT",
        });

        setError("");
        setModalOpen(true);
    }

    function closeModal() {
        if (saving) return;

        setModalOpen(false);
        setEditingAnnouncement(null);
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
            setError("Please enter an announcement title.");
            return;
        }

        if (!form.content.trim()) {
            setError("Please enter the announcement content.");
            return;
        }

        const payload = {
            title: form.title.trim(),
            content: form.content.trim(),
            status: form.status,
        };

        try {
            setSaving(true);

            if (editingAnnouncement) {
                await updateAnnouncement(editingAnnouncement.id, payload);
                setSuccess("Announcement updated successfully.");
            } else {
                await createAnnouncement(payload);
                setSuccess("Announcement created successfully.");
            }

            setModalOpen(false);
            setEditingAnnouncement(null);
            setForm(emptyForm);

            await loadAnnouncements();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to save announcement."
            );
        } finally {
            setSaving(false);
        }
    }

    async function changeStatus(item, status) {
        try {
            setError("");
            setSuccess("");

            await updateAnnouncement(item.id, {
                title: item.title,
                content: item.content,
                status,
            });

            setSuccess(
                `Announcement ${status.toLowerCase()} successfully.`
            );

            await loadAnnouncements();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update announcement status."
            );
        }
    }

    async function handleDelete() {
        if (!deleteTarget) return;

        try {
            setError("");
            setSuccess("");

            await deleteAnnouncement(deleteTarget.id);

            setDeleteTarget(null);
            setSuccess("Announcement deleted successfully.");

            await loadAnnouncements();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete announcement."
            );
        }
    }

    function signOut() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    }

    const statCards = [
        {
            title: "Total Announcements",
            value: stats.total,
            icon: FileText,
            color: "bg-[#f7e9ed] text-[#650d27]",
        },
        {
            title: "Published",
            value: stats.published,
            icon: CheckCircle2,
            color: "bg-[#e8f4ed] text-[#368357]",
        },
        {
            title: "Drafts",
            value: stats.drafts,
            icon: Bell,
            color: "bg-[#fbf3df] text-[#a77a1d]",
        },
        {
            title: "Archived",
            value: stats.archived,
            icon: Archive,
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
                                Announcements
                            </h2>
                            <p className="mt-0.5 hidden text-xs text-gray-500 sm:block">
                                Communicate important school information
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="flex items-center gap-2 rounded-xl bg-[#790d29] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#650d27]"
                    >
                        <Plus size={18} />
                        <span className="hidden sm:inline">
                            Create Announcement
                        </span>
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
                                Announcements Management
                            </h1>
                            <p className="mt-2 max-w-xl text-sm text-[#f0dce2]">
                                Create and manage important notices, school
                                updates and messages for students and staff.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-bold sm:self-center">
                            <Bell size={19} className="text-[#e6c36e]" />
                            School Notices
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
                                        <Bell size={19} className="text-gray-300" />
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

                    {/* Announcements list */}
                    <section className={`${cardClass} overflow-hidden`}>
                        <div className="flex flex-col justify-between gap-4 border-b border-[#eee9eb] p-5 md:flex-row md:items-center md:p-6">
                            <div>
                                <h3 className="text-base font-extrabold text-gray-800">
                                    School Announcements
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                    {filteredAnnouncements.length} announcement(s) found
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={loadAnnouncements}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 rounded-lg border border-[#eee9eb] px-3 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={15}
                                    className={loading ? "animate-spin" : ""}
                                />
                                Refresh
                            </button>
                        </div>

                        {/* Filters */}
                        <div className="grid grid-cols-1 gap-3 border-b border-[#eee9eb] bg-[#fcfbfc] p-5 md:grid-cols-2">
                            <div className="flex items-center rounded-xl border border-[#eee9eb] bg-white px-3">
                                <Search size={17} className="text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search announcements..."
                                    className="w-full bg-transparent px-2 py-3 text-sm outline-none"
                                />
                            </div>

                            <div className="relative">
                                <Filter
                                    size={16}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />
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
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-[#faf9fa] text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">
                                    <tr>
                                        <th className="px-6 py-4">Announcement</th>
                                        <th className="px-6 py-4">Created</th>
                                        <th className="px-6 py-4">Published</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#f0edef]">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-16 text-center text-sm text-gray-400">
                                                Loading announcements...
                                            </td>
                                        </tr>
                                    ) : filteredAnnouncements.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-16 text-center">
                                                <Bell size={35} className="mx-auto text-gray-300" />
                                                <p className="mt-3 text-sm font-bold text-gray-600">
                                                    No announcements found
                                                </p>
                                                <p className="mt-1 text-xs text-gray-400">
                                                    Create an announcement or adjust your filters.
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredAnnouncements.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="transition hover:bg-[#fcfafb]"
                                            >
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-bold text-gray-800">
                                                        {item.title}
                                                    </p>
                                                    <p className="mt-1 max-w-md truncate text-xs text-gray-400">
                                                        {item.content}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-4 text-xs text-gray-600">
                                                    {formatDate(item.createdAt)}
                                                </td>

                                                <td className="px-6 py-4 text-xs text-gray-600">
                                                    {formatDate(item.publishedAt)}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(item.status)}`}>
                                                        {item.status}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            type="button"
                                                            title="View announcement"
                                                            onClick={() => setSelectedAnnouncement(item)}
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-[#650d27]"
                                                        >
                                                            <Eye size={16} />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            title="Edit announcement"
                                                            onClick={() => openEditModal(item)}
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-[#f7e9ed] hover:text-[#650d27]"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        {item.status === "DRAFT" && (
                                                            <button
                                                                type="button"
                                                                title="Publish announcement"
                                                                onClick={() => changeStatus(item, "PUBLISHED")}
                                                                className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                                                            >
                                                                <CheckCircle2 size={16} />
                                                            </button>
                                                        )}

                                                        {item.status === "PUBLISHED" && (
                                                            <button
                                                                type="button"
                                                                title="Archive announcement"
                                                                onClick={() => changeStatus(item, "ARCHIVED")}
                                                                className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                                                            >
                                                                <Archive size={16} />
                                                            </button>
                                                        )}

                                                        {item.status === "ARCHIVED" && (
                                                            <button
                                                                type="button"
                                                                title="Republish announcement"
                                                                onClick={() => changeStatus(item, "PUBLISHED")}
                                                                className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                                                            >
                                                                <CheckCircle2 size={16} />
                                                            </button>
                                                        )}

                                                        <button
                                                            type="button"
                                                            title="Delete announcement"
                                                            onClick={() => setDeleteTarget(item)}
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
                                    {editingAnnouncement
                                        ? "Edit Announcement"
                                        : "Create Announcement"}
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                    Enter the announcement details below.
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
                                    Announcement Title *
                                </label>
                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleFormChange}
                                    required
                                    maxLength={200}
                                    placeholder="e.g. Important School Notice"
                                    className="w-full rounded-xl border border-[#e8e3e6] px-4 py-3 text-sm outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                                />
                                <p className="mt-1 text-right text-[11px] text-gray-400">
                                    {form.title.length}/200
                                </p>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold text-gray-700">
                                    Announcement Content *
                                </label>
                                <textarea
                                    name="content"
                                    value={form.content}
                                    onChange={handleFormChange}
                                    required
                                    rows={7}
                                    placeholder="Write the full announcement here..."
                                    className="w-full resize-y rounded-xl border border-[#e8e3e6] px-4 py-3 text-sm leading-6 outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                                />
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
                                <p className="mt-2 text-xs text-gray-400">
                                    Published announcements are visible to students and teachers.
                                </p>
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
                                        : editingAnnouncement
                                          ? "Save Changes"
                                          : "Create Announcement"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View announcement modal */}
            {selectedAnnouncement && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#eee9eb] px-6 py-5">
                            <h3 className="text-lg font-extrabold text-[#650d27]">
                                Announcement Details
                            </h3>

                            <button
                                type="button"
                                onClick={() => setSelectedAnnouncement(null)}
                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="space-y-5 p-6">
                            <div>
                                <span className={`rounded-full border px-3 py-1 text-[10px] font-bold ${getStatusStyle(selectedAnnouncement.status)}`}>
                                    {selectedAnnouncement.status}
                                </span>

                                <h4 className="mt-3 text-xl font-extrabold text-gray-800">
                                    {selectedAnnouncement.title}
                                </h4>

                                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                                    {selectedAnnouncement.content}
                                </p>
                            </div>

                            <div className="space-y-3 rounded-xl bg-[#faf8f9] p-4">
                                <div className="text-xs text-gray-600">
                                    <strong>Created:</strong>{" "}
                                    {formatDateTime(selectedAnnouncement.createdAt)}
                                </div>

                                <div className="text-xs text-gray-600">
                                    <strong>Last updated:</strong>{" "}
                                    {formatDateTime(selectedAnnouncement.updatedAt)}
                                </div>

                                <div className="text-xs text-gray-600">
                                    <strong>Published:</strong>{" "}
                                    {formatDateTime(selectedAnnouncement.publishedAt)}
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const item = selectedAnnouncement;
                                        setSelectedAnnouncement(null);
                                        openEditModal(item);
                                    }}
                                    className="flex items-center gap-2 rounded-xl bg-[#790d29] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#650d27]"
                                >
                                    <Pencil size={16} />
                                    Edit Announcement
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
                            Delete Announcement?
                        </h3>

                        <p className="mt-2 text-center text-sm leading-6 text-gray-500">
                            Are you sure you want to delete{" "}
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
                                Keep Announcement
                            </button>

                            <button
                                type="button"
                                onClick={handleDelete}
                                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700"
                            >
                                Delete Announcement
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
