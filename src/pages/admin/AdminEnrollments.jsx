
import { useCallback, useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
    ArrowLeft,
    BookOpen,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    GraduationCap,
    LoaderCircle,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    Trash2,
    X,
} from "lucide-react";
import { getAdminStudents } from "../../services/adminService";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080"
).replace(/\/+$/, "");

const cardClass =
    "rounded-xl border border-[#eee9eb] bg-white shadow-sm";

function getHeaders() {
    const token = localStorage.getItem("token");

    return {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            ...getHeaders(),
            ...options.headers,
        },
    });

    const text = await response.text();
    let data = null;

    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = text;
    }

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.error ||
            (typeof data === "string" ? data : null) ||
            `Request failed (${response.status}).`
        );
    }

    return data;
}

function unwrapArray(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.data)) return data.data;
    return [];
}

const emptyForm = {
    studentId: "",
    subjectId: "",
    academicYear: "2027",
    form: "",
    dateIssued: new Date().toISOString().slice(0, 10),
    prevSchool: "",
    prevResults: "",
};

export default function AdminEnrollments() {
    const [enrollments, setEnrollments] = useState([]);
    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [yearFilter, setYearFilter] = useState("all");
    const [gradeFilter, setGradeFilter] = useState("all");
    const [subjectFilter, setSubjectFilter] = useState("all");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError("");

        const results = await Promise.allSettled([
            apiRequest("/enrollments"),
            getAdminStudents(),
            apiRequest("/api/subjects"),
        ]);

        if (results[0].status === "fulfilled") {
            setEnrollments(unwrapArray(results[0].value));
        } else {
            setEnrollments([]);
            setError(
                results[0].reason?.message ||
                "Unable to load enrollments."
            );
        }

        if (results[1].status === "fulfilled") {
            setStudents(unwrapArray(results[1].value));
        } else {
            setStudents([]);
            setError((previous) =>
                previous ||
                results[1].reason?.message ||
                "Unable to load students."
            );
        }

        if (results[2].status === "fulfilled") {
            setSubjects(unwrapArray(results[2].value));
        } else {
            setSubjects([]);
            setError((previous) =>
                previous ||
                results[2].reason?.message ||
                "Unable to load subjects."
            );
        }

        setLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const years = useMemo(
        () => [...new Set(enrollments.map((item) => item.academicYear).filter(Boolean))].sort(),
        [enrollments]
    );

    const grades = useMemo(
        () => [...new Set(enrollments.map((item) => item.form).filter(Boolean))].sort(),
        [enrollments]
    );

    const filteredEnrollments = useMemo(() => {
        const term = search.trim().toLowerCase();

        return enrollments.filter((item) => {
            const studentName =
                `${item.studentFirstName || ""} ${item.studentLastName || ""}`.toLowerCase();

            const matchesSearch =
                !term ||
                studentName.includes(term) ||
                String(item.registrationNumber || "").toLowerCase().includes(term) ||
                String(item.subjectName || "").toLowerCase().includes(term);

            const matchesYear =
                yearFilter === "all" ||
                String(item.academicYear) === yearFilter;

            const matchesGrade =
                gradeFilter === "all" || item.form === gradeFilter;

            const matchesSubject =
                subjectFilter === "all" ||
                String(item.subjectId) === subjectFilter;

            return (
                matchesSearch &&
                matchesYear &&
                matchesGrade &&
                matchesSubject
            );
        });
    }, [enrollments, search, yearFilter, gradeFilter, subjectFilter]);

    function openCreateModal() {
        setEditingId(null);
        setForm({
            ...emptyForm,
            academicYear: String(new Date().getFullYear()),
        });
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function openEditModal(enrollment) {
        setEditingId(enrollment.id);
        setForm({
            studentId: String(enrollment.studentId ?? ""),
            subjectId: String(enrollment.subjectId ?? ""),
            academicYear: String(enrollment.academicYear ?? ""),
            form: enrollment.form ?? "",
            dateIssued: enrollment.dateIssued ?? "",
            prevSchool: enrollment.prevSchool ?? "",
            prevResults: enrollment.prevResults ?? "",
        });
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function updateField(event) {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        const payload = {
            studentId: Number(form.studentId),
            subjectId: Number(form.subjectId),
            academicYear: form.academicYear.trim(),
            form: form.form.trim(),
            dateIssued: form.dateIssued || null,
            prevSchool: form.prevSchool.trim() || null,
            prevResults: form.prevResults.trim() || null,
        };

        try {
            if (!payload.studentId || !payload.subjectId) {
                throw new Error("Please select a student and subject.");
            }

            if (!payload.academicYear || !payload.form) {
                throw new Error("Academic year and grade/form are required.");
            }

            if (editingId) {
                await apiRequest(`/enrollments/${editingId}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
                setSuccess("Enrollment updated successfully.");
            } else {
                await apiRequest("/enrollments", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
                setSuccess("Student enrolled successfully.");
            }

            setModalOpen(false);
            setForm(emptyForm);
            await loadData();
        } catch (err) {
            setError(err.message || "Unable to save enrollment.");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(enrollment) {
        const studentName =
            `${enrollment.studentFirstName || ""} ${enrollment.studentLastName || ""}`.trim();

        const confirmed = window.confirm(
            `Remove this enrollment for ${studentName || "this student"} in ${enrollment.subjectName || "this subject"} (${enrollment.academicYear})?\n\nThis may be blocked if other school records depend on it.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await apiRequest(`/enrollments/${enrollment.id}`, {
                method: "DELETE",
            });
            setSuccess("Enrollment removed successfully.");
            await loadData();
        } catch (err) {
            setError(
                err.message ||
                "Unable to remove this enrollment. Check whether related records depend on it."
            );
        }
    }

    const totalStudents = new Set(
        enrollments.map((item) => item.studentId)
    ).size;

    const currentYear = String(new Date().getFullYear());
    const currentYearCount = enrollments.filter(
        (item) => String(item.academicYear) === currentYear
    ).length;

    return (
        <div className="min-h-screen bg-[#f6f6f8] text-[#29232a]">
            <header className="border-b border-[#ece9eb] bg-white">
                <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-5 md:px-8">
                    <div className="flex items-center gap-3">
                        <NavLink
                            to="/admin"
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 hover:text-[#650d27]"
                            aria-label="Back to dashboard"
                        >
                            <ArrowLeft size={19} />
                        </NavLink>

                        <div>
                            <h1 className="text-lg font-extrabold text-[#650d27] md:text-xl">
                                Student Enrollments
                            </h1>
                            <p className="mt-1 text-xs text-gray-500">
                                Manage subject registrations and academic progression
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#650d27] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#790d29]"
                    >
                        <Plus size={18} />
                        <span className="hidden sm:inline">New Enrollment</span>
                        <span className="sm:hidden">Enroll</span>
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-[1600px] space-y-6 p-5 md:p-8">
                {error && !modalOpen && (
                    <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <p>{error}</p>
                        <button onClick={() => setError("")} aria-label="Dismiss error">
                            <X size={17} />
                        </button>
                    </div>
                )}

                {success && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 size={18} />
                            {success}
                        </div>
                        <button onClick={() => setSuccess("")} aria-label="Dismiss success">
                            <X size={17} />
                        </button>
                    </div>
                )}

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            label: "Total Enrollments",
                            value: enrollments.length,
                            icon: ClipboardList,
                            color: "bg-[#f7e9ed] text-[#650d27]",
                        },
                        {
                            label: "Enrolled Students",
                            value: totalStudents,
                            icon: GraduationCap,
                            color: "bg-[#fbf3df] text-[#a77a1d]",
                        },
                        {
                            label: `${currentYear} Enrollments`,
                            value: currentYearCount,
                            icon: CalendarDays,
                            color: "bg-[#e8f4ed] text-[#368357]",
                        },
                        {
                            label: "Subjects",
                            value: new Set(enrollments.map((item) => item.subjectId)).size,
                            icon: BookOpen,
                            color: "bg-[#eeeafa] text-[#6952a1]",
                        },
                    ].map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div key={stat.label} className={`${cardClass} p-5`}>
                                <div className="flex items-center justify-between">
                                    <div className={`grid h-11 w-11 place-items-center rounded-xl ${stat.color}`}>
                                        <Icon size={21} />
                                    </div>
                                    <span className="text-xs font-semibold text-gray-400">
                                        School records
                                    </span>
                                </div>
                                <p className="mt-5 text-xs font-semibold text-gray-500">
                                    {stat.label}
                                </p>
                                <p className="mt-1 text-3xl font-extrabold text-gray-800">
                                    {loading ? "..." : stat.value}
                                </p>
                            </div>
                        );
                    })}
                </section>

                <section className={`${cardClass} overflow-hidden`}>
                    <div className="flex flex-col gap-4 border-b border-[#eee9eb] p-5 md:p-6">
                        <div>
                            <h2 className="font-extrabold text-gray-800">
                                Enrollment Register
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                Search and manage student subject enrollments.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <div className="relative sm:col-span-2 xl:col-span-1">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search student or subject..."
                                    className="w-full rounded-xl border border-gray-200 bg-[#fcfbfc] py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#9b5268] focus:ring-2 focus:ring-[#650d27]/10"
                                />
                            </div>

                            <select
                                value={yearFilter}
                                onChange={(event) => setYearFilter(event.target.value)}
                                className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#9b5268]"
                            >
                                <option value="all">All academic years</option>
                                {years.map((year) => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>

                            <select
                                value={gradeFilter}
                                onChange={(event) => setGradeFilter(event.target.value)}
                                className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#9b5268]"
                            >
                                <option value="all">All grades/forms</option>
                                {grades.map((grade) => (
                                    <option key={grade} value={grade}>{grade}</option>
                                ))}
                            </select>

                            <select
                                value={subjectFilter}
                                onChange={(event) => setSubjectFilter(event.target.value)}
                                className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#9b5268]"
                            >
                                <option value="all">All subjects</option>
                                {subjects.map((subject) => (
                                    <option key={subject.id} value={String(subject.id)}>
                                        {subject.subjectName || subject.name || `Subject ${subject.id}`}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center justify-between px-5 py-4 md:px-6">
                        <p className="text-xs text-gray-500">
                            Showing <strong className="text-gray-700">{filteredEnrollments.length}</strong> of{" "}
                            <strong className="text-gray-700">{enrollments.length}</strong> enrollments
                        </p>

                        <button
                            type="button"
                            onClick={loadData}
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-[#650d27] transition hover:bg-[#f7e9ed] disabled:opacity-50"
                        >
                            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
                            Refresh
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead className="bg-[#faf8f9] text-[10px] uppercase tracking-wider text-gray-500">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Student</th>
                                    <th className="px-6 py-4 font-bold">Subject</th>
                                    <th className="px-6 py-4 font-bold">Academic Year</th>
                                    <th className="px-6 py-4 font-bold">Grade/Form</th>
                                    <th className="px-6 py-4 font-bold">Date Issued</th>
                                    <th className="px-6 py-4 text-right font-bold">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#f0edef]">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-16 text-center text-sm text-gray-400">
                                            <LoaderCircle size={22} className="mx-auto mb-2 animate-spin" />
                                            Loading enrollment records...
                                        </td>
                                    </tr>
                                ) : filteredEnrollments.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-16 text-center">
                                            <ClipboardList size={30} className="mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm font-bold text-gray-600">
                                                No enrollments found
                                            </p>
                                            <p className="mt-1 text-xs text-gray-400">
                                                Try changing your filters or create a new enrollment.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredEnrollments.map((item) => (
                                        <tr key={item.id} className="transition hover:bg-[#fdfbfc]">
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-bold text-gray-800">
                                                    {item.studentFirstName} {item.studentLastName}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-400">
                                                    {item.registrationNumber || `Student ID: ${item.studentId}`}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-700">
                                                {item.subjectName || `Subject ${item.subjectId}`}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="rounded-lg bg-[#f7e9ed] px-3 py-1.5 text-xs font-bold text-[#650d27]">
                                                    {item.academicYear}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {item.form}
                                            </td>
                                            <td className="px-6 py-4 text-xs text-gray-500">
                                                {item.dateIssued || "—"}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(item)}
                                                        title="Edit enrollment"
                                                        className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:border-[#d9b6c1] hover:bg-[#f7e9ed] hover:text-[#650d27]"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(item)}
                                                        title="Remove enrollment"
                                                        className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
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

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                            <div>
                                <h2 className="text-lg font-extrabold text-[#650d27]">
                                    {editingId ? "Edit Enrollment" : "New Student Enrollment"}
                                </h2>
                                <p className="mt-1 text-xs text-gray-500">
                                    Enter the student's academic registration details.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-6">
                            {error && (
                                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="block text-xs font-bold text-gray-600">
                                    Student *
                                    <select
                                        required
                                        name="studentId"
                                        value={form.studentId}
                                        onChange={updateField}
                                        className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#9b5268]"
                                    >
                                        <option value="">Select student</option>
                                        {students.map((student) => (
                                            <option key={student.id} value={student.id}>
                                                {student.firstName} {student.lastName} — {student.registrationNumber || student.id}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="block text-xs font-bold text-gray-600">
                                    Subject *
                                    <select
                                        required
                                        name="subjectId"
                                        value={form.subjectId}
                                        onChange={updateField}
                                        className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#9b5268]"
                                    >
                                        <option value="">Select subject</option>
                                        {subjects.map((subject) => (
                                            <option key={subject.id} value={subject.id}>
                                                {subject.subjectName || subject.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="block text-xs font-bold text-gray-600">
                                    Academic Year *
                                    <input
                                        required
                                        name="academicYear"
                                        value={form.academicYear}
                                        onChange={updateField}
                                        placeholder="e.g. 2027"
                                        className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm font-normal outline-none focus:border-[#9b5268]"
                                    />
                                </label>

                                <label className="block text-xs font-bold text-gray-600">
                                    Grade / Form *
                                    <input
                                        required
                                        name="form"
                                        value={form.form}
                                        onChange={updateField}
                                        placeholder="e.g. Grade 8"
                                        className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm font-normal outline-none focus:border-[#9b5268]"
                                    />
                                </label>

                                <label className="block text-xs font-bold text-gray-600 sm:col-span-2">
                                    Date Issued
                                    <input
                                        type="date"
                                        name="dateIssued"
                                        value={form.dateIssued}
                                        onChange={updateField}
                                        className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm font-normal outline-none focus:border-[#9b5268]"
                                    />
                                </label>

                                <label className="block text-xs font-bold text-gray-600 sm:col-span-2">
                                    Previous School
                                    <input
                                        name="prevSchool"
                                        value={form.prevSchool}
                                        onChange={updateField}
                                        placeholder="Name of previous school"
                                        className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm font-normal outline-none focus:border-[#9b5268]"
                                    />
                                </label>

                                <label className="block text-xs font-bold text-gray-600 sm:col-span-2">
                                    Previous Academic Results
                                    <textarea
                                        name="prevResults"
                                        value={form.prevResults}
                                        onChange={updateField}
                                        rows={3}
                                        placeholder="e.g. Mathematics: 75%, English: 80%, Science: 78%"
                                        className="mt-2 w-full resize-y rounded-xl border border-gray-200 px-3 py-3 text-sm font-normal outline-none focus:border-[#9b5268]"
                                    />
                                </label>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650d27] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#790d29] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving && <LoaderCircle size={17} className="animate-spin" />}
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                          ? "Save Changes"
                                          : "Create Enrollment"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
