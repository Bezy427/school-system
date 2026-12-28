
import { useEffect, useMemo, useState } from "react";
import {
    Bell,
    CalendarDays,
    Search,
    RefreshCw,
    AlertCircle,
    ChevronLeft,
    Megaphone,
    Eye,
    X,
    Archive,
    CheckCheck,
} from "lucide-react";

import { Link } from "react-router-dom";
import { getPublishedAnnouncements } from "../../services/announcementService";

function formatDate(value) {
    if (!value) return "Date not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Date not available";
    }

    return date.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getStudentIdentity() {
    try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        return (
            user.id ??
            user.userId ??
            user.email ??
            user.username ??
            "student"
        );
    } catch {
        return "student";
    }
}

export default function StudentAnnouncements() {
    const studentIdentity = getStudentIdentity();

    const readStorageKey = `studentAnnouncementsRead:${studentIdentity}`;

    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

    const [readAnnouncementIds, setReadAnnouncementIds] = useState(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem(readStorageKey) || "[]"
            );

            return Array.isArray(saved) ? saved.map(String) : [];
        } catch {
            return [];
        }
    });

    async function loadAnnouncements() {
        try {
            setLoading(true);
            setError("");

            const data = await getPublishedAnnouncements();

            if (!Array.isArray(data)) {
                throw new Error(
                    "Invalid announcements data received from the server."
                );
            }

            setAnnouncements(data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load school announcements."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadAnnouncements();
    }, []);

    function markAnnouncementAsRead(announcement) {
        if (!announcement?.id) return;

        const announcementId = String(announcement.id);

        setReadAnnouncementIds((previousIds) => {
            if (previousIds.includes(announcementId)) {
                return previousIds;
            }

            const updatedIds = [...previousIds, announcementId];

            localStorage.setItem(
                readStorageKey,
                JSON.stringify(updatedIds)
            );

            return updatedIds;
        });

        setSelectedAnnouncement(announcement);
    }

    const unreadCount = useMemo(() => {
        return announcements.filter(
            (announcement) =>
                !readAnnouncementIds.includes(String(announcement.id))
        ).length;
    }, [announcements, readAnnouncementIds]);

    const filteredAnnouncements = useMemo(() => {
        return announcements
            .filter((announcement) => {
                const searchText = [
                    announcement.title,
                    announcement.content,
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

                return searchText.includes(search.toLowerCase());
            })
            .sort((a, b) => {
                const dateA = new Date(
                    a.publishedAt || a.createdAt || 0
                ).getTime();

                const dateB = new Date(
                    b.publishedAt || b.createdAt || 0
                ).getTime();

                return dateB - dateA;
            });
    }, [announcements, search]);

    return (
        <div className="min-h-screen bg-[#f8f7f5] p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl space-y-7">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <Link
                            to="/students"
                            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#790d29]"
                        >
                            <ChevronLeft size={17} />
                            Back to Dashboard
                        </Link>

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-[#790d29] p-3 text-white shadow-sm">
                                <Megaphone size={25} />
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                                    School Announcements
                                </h1>

                                <p className="mt-1 text-sm text-gray-500">
                                    Stay informed about the latest school news and notices.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={loadAnnouncements}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-[#790d29] hover:text-[#790d29] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Published Announcements
                                </p>

                                <p className="mt-2 text-3xl font-bold text-gray-900">
                                    {announcements.length}
                                </p>
                            </div>

                            <div className="rounded-lg bg-[#f8e9ed] p-3 text-[#790d29]">
                                <Bell size={22} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Unread Announcements
                                </p>

                                <p className="mt-2 text-3xl font-bold text-red-600">
                                    {unreadCount}
                                </p>
                            </div>

                            <div className="rounded-lg bg-red-50 p-3 text-red-600">
                                <Bell size={22} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Matching Announcements
                                </p>

                                <p className="mt-2 text-3xl font-bold text-[#790d29]">
                                    {filteredAnnouncements.length}
                                </p>
                            </div>

                            <div className="rounded-lg bg-amber-50 p-3 text-amber-700">
                                <Search size={22} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search announcements..."
                            className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                        />
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <AlertCircle size={19} />
                            <p className="text-sm">{error}</p>
                        </div>

                        <button
                            onClick={loadAnnouncements}
                            className="text-sm font-semibold underline"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Loading and announcements */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-gray-100 bg-white py-20 shadow-sm">
                        <RefreshCw
                            size={30}
                            className="animate-spin text-[#790d29]"
                        />

                        <p className="mt-4 text-sm text-gray-500">
                            Loading school announcements...
                        </p>
                    </div>
                ) : !error && filteredAnnouncements.length === 0 ? (
                    <div className="rounded-xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f8e9ed] text-[#790d29]">
                            <Archive size={28} />
                        </div>

                        <h2 className="mt-5 text-lg font-bold text-gray-900">
                            {announcements.length === 0
                                ? "No published announcements yet"
                                : "No matching announcements found"}
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                            {announcements.length === 0
                                ? "Announcements published by the school administration will appear here."
                                : "Try changing your search to find an announcement."}
                        </p>

                        {search && (
                            <button
                                onClick={() => setSearch("")}
                                className="mt-5 text-sm font-semibold text-[#790d29] hover:underline"
                            >
                                Clear search
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {filteredAnnouncements.map((announcement) => {
                            const isRead = readAnnouncementIds.includes(
                                String(announcement.id)
                            );

                            return (
                                <article
                                    key={announcement.id}
                                    className={`overflow-hidden rounded-xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                                        isRead
                                            ? "border-gray-100"
                                            : "border-[#790d29]/30"
                                    }`}
                                >
                                    <div
                                        className={`h-1.5 ${
                                            isRead
                                                ? "bg-gray-300"
                                                : "bg-[#790d29]"
                                        }`}
                                    />

                                    <div className="p-5 sm:p-6">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <span className="inline-flex items-center gap-2 rounded-full bg-[#f8e9ed] px-3 py-1 text-xs font-semibold text-[#790d29]">
                                                <Bell size={13} />
                                                School Notice
                                            </span>

                                            <div className="flex items-center gap-2">
                                                {isRead ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                                                        <CheckCheck size={13} />
                                                        Read
                                                    </span>
                                                ) : (
                                                    <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                                                        New
                                                    </span>
                                                )}

                                                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                    Published
                                                </span>
                                            </div>
                                        </div>

                                        <h2 className="mt-4 text-xl font-bold text-gray-900">
                                            {announcement.title}
                                        </h2>

                                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-600">
                                            {announcement.content?.length > 220
                                                ? `${announcement.content.substring(0, 220)}...`
                                                : announcement.content}
                                        </p>

                                        <div className="mt-5 flex flex-col gap-4 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                                <CalendarDays
                                                    size={17}
                                                    className="text-[#790d29]"
                                                />

                                                <span>
                                                    {formatDate(
                                                        announcement.publishedAt ||
                                                        announcement.createdAt
                                                    )}
                                                </span>
                                            </div>

                                            <button
                                                onClick={() =>
                                                    markAnnouncementAsRead(
                                                        announcement
                                                    )
                                                }
                                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#790d29] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#650d27]"
                                            >
                                                <Eye size={16} />
                                                {isRead
                                                    ? "Read Again"
                                                    : "Read Announcement"}
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* Announcement Details Modal */}
                {selectedAnnouncement && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                        onClick={() => setSelectedAnnouncement(null)}
                    >
                        <div
                            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between border-b border-gray-100 p-5 sm:p-6">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-[#f8e9ed] p-2.5 text-[#790d29]">
                                        <Megaphone size={21} />
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-[#790d29]">
                                            School Announcement
                                        </p>

                                        <p className="text-sm text-gray-500">
                                            Published notice
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setSelectedAnnouncement(null)}
                                    className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                                    aria-label="Close announcement"
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            <div className="p-5 sm:p-7">
                                <h2 className="text-2xl font-bold text-gray-900">
                                    {selectedAnnouncement.title}
                                </h2>

                                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                                    <CalendarDays
                                        size={17}
                                        className="text-[#790d29]"
                                    />

                                    <span>
                                        Published:{" "}
                                        {formatDate(
                                            selectedAnnouncement.publishedAt ||
                                            selectedAnnouncement.createdAt
                                        )}
                                    </span>
                                </div>

                                <div className="mt-6 whitespace-pre-line break-words text-sm leading-7 text-gray-700">
                                    {selectedAnnouncement.content}
                                </div>

                                <div className="mt-8 border-t border-gray-100 pt-5">
                                    <p className="text-xs text-gray-400">
                                        Dombotombo Government Primary School
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <p className="text-center text-xs text-gray-400">
                    Dombotombo Government Primary School · Student Portal
                </p>
            </div>
        </div>
    );
}
