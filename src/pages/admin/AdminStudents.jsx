
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    GraduationCap,
    RefreshCw,
    UserCheck,
    UserX,
    Users,
    AlertCircle,
    Loader2,
    Plus,
    Pencil,
    X,
    Save,
    ArrowLeft,
} from "lucide-react";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080"
).replace(/\/+$/, "");

const emptyForm = {
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    registrationNumber: "",
    grade: "",
    dateOfBirth: "",
    gender: "",
    parentContact: "",
    password: "",
    confirmPassword: "",
};

function getHeaders() {
    const token = localStorage.getItem("token");

    return {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

async function readResponse(response) {
    const contentType = response.headers.get("content-type") || "";

    const data = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        const message =
            typeof data === "string"
                ? data
                : data.message || data.error || "Request failed.";

        throw new Error(message);
    }

    return typeof data === "string"
        ? data
        : data.message || "Operation completed successfully.";
}

export default function AdminStudents() {
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState("create");
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const loadStudents = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_URL}/api/students`, {
                headers: getHeaders(),
            });

            if (response.status === 401) {
                throw new Error("Your session has expired. Please log in again.");
            }

            if (!response.ok) {
                throw new Error("Unable to load students.");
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
                student.username,
                student.email,
                student.registrationNumber,
                student.grade,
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

    function openCreateModal() {
        setModalMode("create");
        setSelectedStudent(null);
        setForm({ ...emptyForm });
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function openEditModal(student) {
        setModalMode("edit");
        setSelectedStudent(student);

        setForm({
            ...emptyForm,
            firstName: student.firstName || "",
            lastName: student.lastName || "",
            username: student.username || "",
            email: student.email || "",
            registrationNumber: student.registrationNumber || "",
            grade: student.grade || "",
            dateOfBirth: student.dateOfBirth || "",
            gender: student.gender || "",
            parentContact: student.parentContact || "",
        });

        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function closeModal() {
        if (saving) return;

        setModalOpen(false);
        setSelectedStudent(null);
        setForm({ ...emptyForm });
    }

    function handleChange(event) {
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

        if (!form.firstName.trim() || !form.lastName.trim()) {
            setError("First name and last name are required.");
            return;
        }

        if (!form.username.trim() || !form.email.trim()) {
            setError("Username and email are required.");
            return;
        }

        if (modalMode === "create") {
            const requiredFields = [
                "registrationNumber",
                "grade",
                "gender",
                "parentContact",
                "password",
                "confirmPassword",
            ];

            const missing = requiredFields.some(
                (field) => !form[field].trim()
            );

            if (missing) {
                setError("Please complete all required fields.");
                return;
            }

            if (form.password.length < 8) {
                setError("Password must contain at least 8 characters.");
                return;
            }

            if (form.password !== form.confirmPassword) {
                setError("Passwords do not match.");
                return;
            }
        }

        setSaving(true);

        try {
            let url;
            let method;
            let payload;

            if (modalMode === "create") {
                url = `${API_URL}/api/students`;
                method = "POST";

                payload = {
                    firstName: form.firstName.trim(),
                    lastName: form.lastName.trim(),
                    username: form.username.trim(),
                    email: form.email.trim(),
                    registrationNumber: form.registrationNumber.trim(),
                    grade: form.grade.trim(),
                    dateOfBirth: form.dateOfBirth || null,
                    gender: form.gender,
                    parentContact: form.parentContact.trim(),
                    password: form.password,
                    confirmPassword: form.confirmPassword,
                };
            } else {
                url = `${API_URL}/api/students/${selectedStudent.id}`;
                method = "PUT";

                payload = {
                    firstName: form.firstName.trim(),
                    lastName: form.lastName.trim(),
                    username: form.username.trim(),
                    email: form.email.trim(),
                    registrationNumber: form.registrationNumber.trim(),
                    grade: form.grade.trim(),
                    dateOfBirth: form.dateOfBirth || null,
                    gender: form.gender,
                    phone: form.parentContact.trim(),
                    ...(form.password.trim()
                        ? { password: form.password }
                        : {}),
                };
            }

            const response = await fetch(url, {
                method,
                headers: getHeaders(),
                body: JSON.stringify(payload),
            });

            const message = await readResponse(response);

            setSuccess(
                message ||
                    (modalMode === "create"
                        ? "Student registered successfully."
                        : "Student details updated successfully.")
            );

            setModalOpen(false);
            setForm({ ...emptyForm });
            setSelectedStudent(null);

            await loadStudents();
        } catch (err) {
            setError(err.message || "Unable to save student details.");
        } finally {
            setSaving(false);
        }
    }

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

            const message = await readResponse(response);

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
                    `Student account ${
                        isDeactivating ? "deactivated" : "activated"
                    } successfully.`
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

                {/* Heading */}
                <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#f7e9ed] text-[#650d27]">
                            <GraduationCap size={25} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-extrabold text-[#650d27]">
                                Student Management
                            </h1>
                            <p className="mt-1 text-sm text-gray-500">
                                Register students and manage student accounts.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={loadStudents}
                            disabled={loading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e8dce0] bg-white px-4 py-3 text-sm font-bold text-[#650d27] shadow-sm hover:bg-[#fbf5f7] disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>

                        <button
                        >

                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/admin")}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e8dce0] bg-white px-4 py-3 text-sm font-bold text-[#650d27] shadow-sm transition hover:bg-[#fbf5f7]"
                        >
                            <ArrowLeft size={17} />
                            Back to Dashboard
                        </button>

                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650d27] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#790d29]"
                        >
                            <Plus size={18} />
                            Register Student
                        </button>
                    </div>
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
                    <StatCard title="Total Students" value={students.length} icon={Users} />
                    <StatCard title="Active Accounts" value={activeCount} icon={UserCheck} />
                    <StatCard title="Inactive Accounts" value={inactiveCount} icon={UserX} />
                </section>

                {/* Students table */}
                <section className="overflow-hidden rounded-xl border border-[#eee9eb] bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-[#eee9eb] p-5 md:flex-row md:items-center">
                        <div>
                            <h2 className="text-base font-extrabold text-gray-800">
                                Registered Students
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                View, edit and manage student accounts.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-[#fcfbfc] px-3 py-2.5 md:w-80">
                            <Search size={18} className="text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search students..."
                                className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left">
                            <thead className="bg-[#faf8f9] text-[11px] uppercase tracking-wider text-gray-500">
                                <tr>
                                    <th className="px-5 py-4">Student</th>
                                    <th className="px-5 py-4">Registration</th>
                                    <th className="px-5 py-4">Grade</th>
                                    <th className="px-5 py-4">Email</th>
                                    <th className="px-5 py-4">Account Status</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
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
                                        <td colSpan="6" className="px-5 py-16 text-center text-sm text-gray-400">
                                            No students found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredStudents.map((student) => {
                                        const isActive = student.accountStatus === "ACTIVE";
                                        const isInactive = student.accountStatus === "INACTIVE";
                                        const isUpdating = updatingId === student.id;

                                        return (
                                            <tr key={student.id} className="transition hover:bg-[#fdfafb]">
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f7e9ed] text-sm font-bold text-[#650d27]">
                                                            {(student.firstName || "S").charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-gray-800">
                                                                {student.firstName} {student.lastName}
                                                            </p>
                                                            <p className="mt-1 text-xs text-gray-400">
                                                                @{student.username || "No username"} · ID: {student.id}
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
                                                    <StatusBadge status={student.accountStatus} />
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(student)}
                                                            className="inline-flex items-center gap-2 rounded-lg border border-[#e5d5a9] bg-[#fbf6e9] px-3 py-2 text-xs font-bold text-[#86651b] hover:bg-[#f6edda]"
                                                        >
                                                            <Pencil size={14} />
                                                            Edit
                                                        </button>

                                                        {isActive && (
                                                            <button
                                                                type="button"
                                                                disabled={isUpdating || updatingId !== null}
                                                                onClick={() => changeAccountStatus(student, "deactivate")}
                                                                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                            >
                                                                {isUpdating ? (
                                                                    <Loader2 size={14} className="animate-spin" />
                                                                ) : (
                                                                    <UserX size={14} />
                                                                )}
                                                                Deactivate
                                                            </button>
                                                        )}

                                                        {isInactive && (
                                                            <button
                                                                type="button"
                                                                disabled={isUpdating || updatingId !== null}
                                                                onClick={() => changeAccountStatus(student, "activate")}
                                                                className="inline-flex items-center gap-2 rounded-lg border border-[#e5d5a9] bg-[#fbf6e9] px-3 py-2 text-xs font-bold text-[#86651b] hover:bg-[#f6edda] disabled:opacity-50"
                                                            >
                                                                {isUpdating ? (
                                                                    <Loader2 size={14} className="animate-spin" />
                                                                ) : (
                                                                    <UserCheck size={14} />
                                                                )}
                                                                Reactivate
                                                            </button>
                                                        )}

                                                        {!isActive && !isInactive && (
                                                            <span className="text-xs text-gray-400">
                                                                Status unavailable
                                                            </span>
                                                        )}
                                                    </div>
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

            {/* Registration / Editing modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                            <div>
                                <h2 className="text-lg font-extrabold text-[#650d27]">
                                    {modalMode === "create" ? "Register New Student" : "Edit Student Details"}
                                </h2>
                                <p className="mt-1 text-xs text-gray-500">
                                    {modalMode === "create"
                                        ? "Create a student profile and login account."
                                        : "Update the student's profile and login details."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="grid max-h-[65vh] grid-cols-1 gap-5 overflow-y-auto p-6 sm:grid-cols-2">
                                <FormField label="First Name" name="firstName" value={form.firstName} onChange={handleChange} required />
                                <FormField label="Last Name" name="lastName" value={form.lastName} onChange={handleChange} required />
                                <FormField label="Username" name="username" value={form.username} onChange={handleChange} required />
                                <FormField label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} required />
                                <FormField label="Registration Number" name="registrationNumber" value={form.registrationNumber} onChange={handleChange} required />
                                <FormField label="Grade" name="grade" value={form.grade} onChange={handleChange} placeholder="e.g. Grade 7" required />

                                <FormField label="Date of Birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} />

                                <div>
                                    <label className="mb-2 block text-xs font-bold text-gray-600">
                                        Gender <RequiredMark />
                                    </label>
                                    <select
                                        name="gender"
                                        value={form.gender}
                                        onChange={handleChange}
                                        required={modalMode === "create"}
                                        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                                    >
                                        <option value="">Select gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>

                                <FormField
                                    label="Parent / Guardian Contact"
                                    name="parentContact"
                                    value={form.parentContact}
                                    onChange={handleChange}
                                    required={modalMode === "create"}
                                />

                                {modalMode === "create" ? (
                                    <>
                                        <FormField label="Password" name="password" type="password" value={form.password} onChange={handleChange} required />
                                        <FormField label="Confirm Password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} required />
                                    </>
                                ) : (
                                    <>
                                        <div className="sm:col-span-2 rounded-xl bg-[#faf8f9] p-4">
                                            <p className="text-xs font-bold text-gray-700">
                                                Change login password (optional)
                                            </p>
                                            <p className="mt-1 text-xs text-gray-500">
                                                Leave this field empty to keep the current password.
                                            </p>
                                            <input
                                                type="password"
                                                name="password"
                                                value={form.password}
                                                onChange={handleChange}
                                                minLength={8}
                                                placeholder="Enter a new password"
                                                className="mt-3 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#790d29]"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 bg-[#fcfbfc] px-6 py-4 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650d27] px-6 py-3 text-sm font-bold text-white hover:bg-[#790d29] disabled:opacity-60"
                                >
                                    {saving ? (
                                        <Loader2 size={17} className="animate-spin" />
                                    ) : (
                                        <Save size={17} />
                                    )}
                                    {saving
                                        ? "Saving..."
                                        : modalMode === "create"
                                            ? "Register Student"
                                            : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function FormField({
    label,
    name,
    value,
    onChange,
    type = "text",
    required = false,
    placeholder,
}) {
    return (
        <div>
            <label className="mb-2 block text-xs font-bold text-gray-600">
                {label} {required && <RequiredMark />}
            </label>
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                placeholder={placeholder || `Enter ${label.toLowerCase()}`}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
            />
        </div>
    );
}

function RequiredMark() {
    return <span className="text-red-500">*</span>;
}

function StatCard({ title, value, icon: Icon }) {
    return (
        <div className="rounded-xl border border-[#eee9eb] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-500">{title}</p>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f7e9ed] text-[#650d27]">
                    <Icon size={20} />
                </div>
            </div>
            <p className="mt-4 text-3xl font-extrabold text-[#29232a]">{value}</p>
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
