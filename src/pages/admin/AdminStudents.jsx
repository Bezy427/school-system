
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Search,
    GraduationCap,
    RefreshCw,
    UserCheck,
    UserX,
    Users,
    AlertCircle,
    Loader2,
} from "lucide-react";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080"
).replace(/\/+$/, "");

function getHeaders() {
    const token = localStorage.getItem("token");

    return {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

export default function AdminStudents() {
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadStudents = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_URL}/api/students`, {
                method: "GET",
                headers: getHeaders(),
            });

            if (!response.ok) {
                throw new Error(
                    response.status === 403
                        ? "You are not authorized to view students."
                        : "Unable to load students."
                );
            }

            const data = await response.json();

            setStudents(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadStudents();
    }, [loadStudents]);

    const filteredStudents = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return students;

        return students.filter((student) => {
            const searchable = [
                student.firstName,
                student.lastName,
                student.email,
                student.registrationNumber,
                student.grade,
                student.username,
            ];

            return searchable.some((value) =>
                String(value || "").toLowerCase().includes(query)
            );
        });
    }, [students, search]);

    const activeCount = students.filter(
        (student) => student.accountStatus === "ACTIVE"
    ).length;

    const inactiveCount = students.filter(
        (student) => student.accountStatus === "INACTIVE"
    ).length;

    async function changeAccountStatus(student, action) {
        const isDeactivating = action === "deactivate";

        const studentName =
            `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
            "this student";

        const confirmed = window.confirm(
            isDeactivating
                ? `Deactivate ${studentName}'s account? They will no longer be able to log in. Their academic and financial records will be preserved.`
                : `Reactivate ${studentName}'s account? They will be able to log in again.`
        );

        if (!confirmed) return;

        setUpdatingId(student.id);
        setError("");
        setSuccess("");

        try {
            const response = await fetch(
                `${API_URL}/api/students/${student.id}/${action}`,
                {
                    method: "PATCH",
                    headers: getHeaders(),
                }
            );

            const message = await response.text();

            if (!response.ok) {
                throw new Error(
                    message || `Unable to ${action} student account.`
                );
            }

            setStudents((previous) =>
                previous.map((item) =>
                    item.id === student.id
                        ? {
                              ...item,
                              accountStatus: isDeactivating
                                  ? "INACTIVE"
                                  : "ACTIVE",
                          }
                        : item
                )
            );

            setSuccess(
                message ||
                    `Student account ${isDeactivating ? "deactivated" : "activated"} successfully.`
            );
        } catch (err) {
            setError(err.message || "Unable to update student account.");
        } finally {
            setUpdatingId(null);
        }
    }

    return (
        <div className="min-h-screen bg-[#f6f6f8] p-5 text-[#29232a] md:p-8">
            <div className="mx-auto max-w-[1500px] space-y-7">

                {/* Page heading */}
                <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#f7e9ed] text-[#650d27]">
                                <GraduationCap size={25} />
                            </div>

                            <div>
                                <h1 className="text-2xl font-extrabold text-[#650d27]">
                                    Student Management
                                </h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    Manage student records and account access.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={loadStudents}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e8dce0] bg-white px-4 py-3 text-sm font-bold text-[#650d27] shadow-sm transition hover:bg-[#fbf5f7] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </section>

                {/* Feedback */}
                {error && (
                    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <AlertCircle size={19} className="mt-0.5 shrink-0" />
                        <p>{error}</p>
                    </div>
                )}

                {success && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                        {success}
                    </div>
                )}

                {/* Statistics */}
                <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <StatCard
                        title="Total Students"
                        value={students.length}
                        icon={Users}
                    />

                    <StatCard
                        title="Active Accounts"
                        value={activeCount}
                        icon={UserCheck}
                    />

                    <StatCard
                        title="Inactive Accounts"
                        value={inactiveCount}
                        icon={UserX}
                    />
                </section>

                {/* Student table */}
                <section className="overflow-hidden rounded-xl border border-[#eee9eb] bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-[#eee9eb] p-5 md:flex-row md:items-center">
                        <div>
                            <h2 className="text-base font-extrabold text-gray-800">
                                Registered Students
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                View student details and manage account access.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-[#fcfbfc] px-3 py-2.5 md:w-80">
                            <Search size={18} className="text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search students..."
                                className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead className="bg-[#faf8f9] text-[11px] uppercase tracking-wider text-gray-500">
                                <tr>
                                    <th className="px-5 py-4">Student</th>
                                    <th className="px-5 py-4">Registration</th>
                                    <th className="px-5 py-4">Grade</th>
                                    <th className="px-5 py-4">Email</th>
                                    <th className="px-5 py-4">Account Status</th>
                                    <th className="px-5 py-4 text-right">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#f0edef]">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="py-16 text-center">
                                            <Loader2
                                                size={25}
                                                className="mx-auto animate-spin text-[#790d29]"
                                            />
                                            <p className="mt-3 text-sm text-gray-500">
                                                Loading students...
                                            </p>
                                        </td>
                                    </tr>
                                ) : filteredStudents.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="px-5 py-16 text-center text-sm text-gray-400"
                                        >
                                            No students found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredStudents.map((student) => {
                                        const status = student.accountStatus;
                                        const isActive = status === "ACTIVE";
                                        const isInactive = status === "INACTIVE";
                                        const isUpdating =
                                            updatingId === student.id;

                                        return (
                                            <tr
                                                key={student.id}
                                                className="transition hover:bg-[#fdfafb]"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f7e9ed] text-sm font-bold text-[#650d27]">
                                                            {(student.firstName || "S")
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>

                                                        <div>
                                                            <p className="text-sm font-bold text-gray-800">
                                                                {student.firstName}{" "}
                                                                {student.lastName}
                                                            </p>
                                                            <p className="mt-1 text-xs text-gray-400">
                                                                ID: {student.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-sm font-semibold text-gray-600">
                                                    {student.registrationNumber || "—"}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-gray-600">
                                                    {student.grade || "—"}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-gray-600">
                                                    {student.email || "—"}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {isActive ? (
                                                        <StatusBadge status="ACTIVE" />
                                                    ) : isInactive ? (
                                                        <StatusBadge status="INACTIVE" />
                                                    ) : (
                                                        <StatusBadge status={status || "UNKNOWN"} />
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    {isActive ? (
                                                        <button
                                                            type="button"
                                                            disabled={isUpdating}
                                                            onClick={() =>
                                                                changeAccountStatus(
                                                                    student,
                                                                    "deactivate"
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                                                        >
                                                            {isUpdating ? (
                                                                <Loader2 size={14} className="animate-spin" />
                                                            ) : (
                                                                <UserX size={14} />
                                                            )}
                                                            Deactivate
                                                        </button>
                                                    ) : isInactive ? (
                                                        <button
                                                            type="button"
                                                            disabled={isUpdating}
                                                            onClick={() =>
                                                                changeAccountStatus(
                                                                    student,
                                                                    "activate"
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-2 rounded-lg border border-[#e5d5a9] bg-[#fbf6e9] px-3 py-2 text-xs font-bold text-[#86651b] transition hover:bg-[#f6edda] disabled:opacity-50"
                                                        >
                                                            {isUpdating ? (
                                                                <Loader2 size={14} className="animate-spin" />
                                                            ) : (
                                                                <UserCheck size={14} />
                                                            )}
                                                            Reactivate
                                                        </button>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">
                                                            Status unavailable
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="border-t border-[#eee9eb] px-5 py-4 text-xs text-gray-400">
                        Showing {filteredStudents.length} of {students.length} students
                    </div>
                </section>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon: Icon }) {
    return (
        <div className="rounded-xl border border-[#eee9eb] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-500">
                    {title}
                </p>

                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f7e9ed] text-[#650d27]">
                    <Icon size={20} />
                </div>
            </div>

            <p className="mt-4 text-3xl font-extrabold text-[#29232a]">
                {value}
            </p>
        </div>
    );
}

function StatusBadge({ status }) {
    const active = status === "ACTIVE";
    const inactive = status === "INACTIVE";

    const styles = active
        ? "bg-green-50 text-green-700"
        : inactive
            ? "bg-red-50 text-red-700"
            : "bg-gray-100 text-gray-600";

    return (
        <span className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-bold ${styles}`}>
            {status || "UNKNOWN"}
        </span>
    );
}
