
import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Clock,
    MapPin,
    UserRound,
    Search,
    RefreshCw,
    AlertCircle,
    ChevronLeft,
    Filter,
    PartyPopper,
} from "lucide-react";

import { Link } from "react-router-dom";
import { getPublishedEvents } from "../../services/eventService";

const CATEGORIES = [
    "ALL",
    "SPORTS",
    "ACADEMIC",
    "MEETING",
    "CEREMONY",
    "CULTURAL",
    "EDUCATIONAL_TRIP",
    "FUNDRAISING",
    "OTHER",
];

function formatDateTime(value) {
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

function formatCategory(category) {
    if (!category) return "Other";

    return category
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getCategoryColor(category) {
    const colors = {
        SPORTS: "bg-green-100 text-green-700",
        ACADEMIC: "bg-blue-100 text-blue-700",
        MEETING: "bg-purple-100 text-purple-700",
        CEREMONY: "bg-amber-100 text-amber-700",
        CULTURAL: "bg-pink-100 text-pink-700",
        EDUCATIONAL_TRIP: "bg-cyan-100 text-cyan-700",
        FUNDRAISING: "bg-orange-100 text-orange-700",
        OTHER: "bg-gray-100 text-gray-700",
    };

    return colors[category] || colors.OTHER;
}

export default function StudentEvents() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [activeTab, setActiveTab] = useState("UPCOMING");

    async function loadEvents() {
        try {
            setLoading(true);
            setError("");

            const data = await getPublishedEvents();

            if (!Array.isArray(data)) {
                throw new Error("Invalid events data received from the server.");
            }

            setEvents(data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load school events."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadEvents();
    }, []);

    const filteredEvents = useMemo(() => {
        const now = new Date();

        return events
            .filter((event) => {
                const eventDate = new Date(event.startDateTime);

                if (Number.isNaN(eventDate.getTime())) {
                    return false;
                }

                const isUpcoming = eventDate >= now;

                if (activeTab === "UPCOMING" && !isUpcoming) {
                    return false;
                }

                if (activeTab === "PAST" && isUpcoming) {
                    return false;
                }

                if (
                    selectedCategory !== "ALL" &&
                    event.category !== selectedCategory
                ) {
                    return false;
                }

                const searchText = [
                    event.title,
                    event.description,
                    event.venue,
                    event.organizer,
                    event.category,
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

                return searchText.includes(search.toLowerCase());
            })
            .sort(
                (a, b) =>
                    new Date(a.startDateTime) -
                    new Date(b.startDateTime)
            );
    }, [events, search, selectedCategory, activeTab]);

    const upcomingCount = events.filter((event) => {
        const date = new Date(event.startDateTime);
        return !Number.isNaN(date.getTime()) && date >= new Date();
    }).length;

    const pastCount = events.length - upcomingCount;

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
                                <CalendarDays size={25} />
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                                    School Events
                                </h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    Stay updated with activities happening at school.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={loadEvents}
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
                                    Published Events
                                </p>
                                <p className="mt-2 text-3xl font-bold text-gray-900">
                                    {events.length}
                                </p>
                            </div>
                            <div className="rounded-lg bg-[#f8e9ed] p-3 text-[#790d29]">
                                <CalendarDays size={22} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Upcoming Events
                                </p>
                                <p className="mt-2 text-3xl font-bold text-green-700">
                                    {upcomingCount}
                                </p>
                            </div>
                            <div className="rounded-lg bg-green-50 p-3 text-green-700">
                                <Clock size={22} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Past Events
                                </p>
                                <p className="mt-2 text-3xl font-bold text-gray-700">
                                    {pastCount}
                                </p>
                            </div>
                            <div className="rounded-lg bg-gray-100 p-3 text-gray-600">
                                <PartyPopper size={22} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                        <div className="flex rounded-lg bg-gray-100 p-1">
                            <button
                                onClick={() => setActiveTab("UPCOMING")}
                                className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
                                    activeTab === "UPCOMING"
                                        ? "bg-white text-[#790d29] shadow-sm"
                                        : "text-gray-500 hover:text-gray-800"
                                }`}
                            >
                                Upcoming ({upcomingCount})
                            </button>

                            <button
                                onClick={() => setActiveTab("PAST")}
                                className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
                                    activeTab === "PAST"
                                        ? "bg-white text-[#790d29] shadow-sm"
                                        : "text-gray-500 hover:text-gray-800"
                                }`}
                            >
                                Past ({pastCount})
                            </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-[520px]">
                            <div className="relative">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search events..."
                                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                                />
                            </div>

                            <div className="relative">
                                <Filter
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <select
                                    value={selectedCategory}
                                    onChange={(e) =>
                                        setSelectedCategory(e.target.value)
                                    }
                                    className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#790d29]"
                                >
                                    {CATEGORIES.map((category) => (
                                        <option key={category} value={category}>
                                            {category === "ALL"
                                                ? "All Categories"
                                                : formatCategory(category)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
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
                            onClick={loadEvents}
                            className="text-sm font-semibold underline"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-gray-100 bg-white py-20 shadow-sm">
                        <RefreshCw
                            size={30}
                            className="animate-spin text-[#790d29]"
                        />
                        <p className="mt-4 text-sm text-gray-500">
                            Loading school events...
                        </p>
                    </div>
                ) : !error && filteredEvents.length === 0 ? (
                    <div className="rounded-xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f8e9ed] text-[#790d29]">
                            <CalendarDays size={28} />
                        </div>

                        <h2 className="mt-5 text-lg font-bold text-gray-900">
                            {events.length === 0
                                ? "No published events yet"
                                : "No matching events found"}
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                            {events.length === 0
                                ? "School events published by the administration will appear here."
                                : "Try changing your search or category filter."}
                        </p>

                        {(search || selectedCategory !== "ALL") && (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setSelectedCategory("ALL");
                                }}
                                className="mt-5 text-sm font-semibold text-[#790d29] hover:underline"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {filteredEvents.map((event) => (
                            <article
                                key={event.id}
                                className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div className="h-1.5 bg-[#790d29]" />

                                <div className="p-5 sm:p-6">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getCategoryColor(event.category)}`}
                                        >
                                            {formatCategory(event.category)}
                                        </span>

                                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                            Published
                                        </span>
                                    </div>

                                    <h2 className="mt-4 text-xl font-bold text-gray-900">
                                        {event.title}
                                    </h2>

                                    {event.description && (
                                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-600">
                                            {event.description}
                                        </p>
                                    )}

                                    <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
                                        <div className="flex items-start gap-3 text-sm text-gray-600">
                                            <CalendarDays
                                                size={18}
                                                className="mt-0.5 shrink-0 text-[#790d29]"
                                            />
                                            <div>
                                                <p className="font-semibold text-gray-800">
                                                    Event date
                                                </p>
                                                <p className="mt-0.5">
                                                    {formatDateTime(event.startDateTime)}
                                                </p>
                                            </div>
                                        </div>

                                        {event.endDateTime && (
                                            <div className="flex items-start gap-3 text-sm text-gray-600">
                                                <Clock
                                                    size={18}
                                                    className="mt-0.5 shrink-0 text-[#790d29]"
                                                />
                                                <div>
                                                    <p className="font-semibold text-gray-800">
                                                        Ends
                                                    </p>
                                                    <p className="mt-0.5">
                                                        {formatDateTime(event.endDateTime)}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {event.venue && (
                                            <div className="flex items-start gap-3 text-sm text-gray-600">
                                                <MapPin
                                                    size={18}
                                                    className="mt-0.5 shrink-0 text-[#790d29]"
                                                />
                                                <div>
                                                    <p className="font-semibold text-gray-800">
                                                        Venue
                                                    </p>
                                                    <p className="mt-0.5">
                                                        {event.venue}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {event.organizer && (
                                            <div className="flex items-start gap-3 text-sm text-gray-600">
                                                <UserRound
                                                    size={18}
                                                    className="mt-0.5 shrink-0 text-[#790d29]"
                                                />
                                                <div>
                                                    <p className="font-semibold text-gray-800">
                                                        Organizer
                                                    </p>
                                                    <p className="mt-0.5">
                                                        {event.organizer}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                <p className="text-center text-xs text-gray-400">
                    Dombotombo Government Primary School · Student Portal
                </p>
            </div>
        </div>
    );
}
