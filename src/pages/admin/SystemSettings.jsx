
import { useEffect, useState } from "react";
import {
    getSystemSettings,
    updateSystemSettings,
} from "../../services/systemSettingsService";

const initialSettings = {
    schoolName: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    logoUrl: "",
    academicYear: "",
    currentTerm: "TERM_1",
    gradeBoundaries: [],
};

const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

export default function SystemSettings() {
    const [settings, setSettings] = useState(initialSettings);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadSettings();
    }, []);

    async function loadSettings() {
        try {
            setLoading(true);
            setError("");

            const data = await getSystemSettings();

            setSettings({
                ...initialSettings,
                ...data,
                gradeBoundaries: (data.gradeBoundaries || []).map((item) => ({
                    ...item,
                    minimumMark: String(item.minimumMark),
                    maximumMark: String(item.maximumMark),
                })),
            });
        } catch (err) {
            setError(err.message || "Failed to load school settings.");
        } finally {
            setLoading(false);
        }
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setSettings((previous) => ({
            ...previous,
            [name]: value,
        }));

        setSuccess("");
    }

    function handleGradeChange(index, field, value) {
        setSettings((previous) => ({
            ...previous,
            gradeBoundaries: previous.gradeBoundaries.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            ),
        }));

        setSuccess("");
    }

    function addGradeBoundary() {
        setSettings((previous) => ({
            ...previous,
            gradeBoundaries: [
                ...previous.gradeBoundaries,
                {
                    minimumMark: "",
                    maximumMark: "",
                    grade: "",
                    description: "",
                },
            ],
        }));
    }

    function removeGradeBoundary(index) {
        setSettings((previous) => ({
            ...previous,
            gradeBoundaries: previous.gradeBoundaries.filter(
                (_, i) => i !== index
            ),
        }));

        setSuccess("");
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const payload = {
                ...settings,
                academicYear: settings.academicYear.trim(),
                gradeBoundaries: settings.gradeBoundaries.map((item) => ({
                    minimumMark: Number(item.minimumMark),
                    maximumMark: Number(item.maximumMark),
                    grade: item.grade.trim(),
                    description: item.description,
                })),
            };

            const updated = await updateSystemSettings(payload);

            setSettings({
                ...initialSettings,
                ...updated,
                gradeBoundaries: (updated.gradeBoundaries || []).map(
                    (item) => ({
                        ...item,
                        minimumMark: String(item.minimumMark),
                        maximumMark: String(item.maximumMark),
                    })
                ),
            });

            setSuccess("School system settings saved successfully.");
        } catch (err) {
            setError(err.message || "Unable to save system settings.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#790d29]" />
                    <p className="text-sm text-gray-500">
                        Loading system settings...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-7 pb-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-1 text-sm font-medium text-[#790d29]">
                        Administration
                    </p>
                    <h1 className="text-2xl font-bold text-gray-900">
                        System Settings
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage your school's general information and academic configuration.
                    </p>
                </div>

                <button
                    type="submit"
                    form="system-settings-form"
                    disabled={saving}
                    className="rounded-lg bg-[#790d29] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#650d27] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {saving ? "Saving Changes..." : "Save Settings"}
                </button>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            <form
                id="system-settings-form"
                onSubmit={handleSubmit}
                className="space-y-7"
            >
                {/* School information */}
                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 px-6 py-5">
                        <h2 className="font-bold text-gray-900">
                            School Information
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            General contact and identity details for the school.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
                        <div className="md:col-span-2">
                            <label className={labelClass}>School Name *</label>
                            <input
                                className={inputClass}
                                name="schoolName"
                                value={settings.schoolName}
                                onChange={handleChange}
                                required
                                maxLength={255}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className={labelClass}>School Address</label>
                            <input
                                className={inputClass}
                                name="address"
                                value={settings.address || ""}
                                onChange={handleChange}
                                maxLength={500}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Phone Number</label>
                            <input
                                className={inputClass}
                                name="phone"
                                value={settings.phone || ""}
                                onChange={handleChange}
                                maxLength={50}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>School Email</label>
                            <input
                                className={inputClass}
                                type="email"
                                name="email"
                                value={settings.email || ""}
                                onChange={handleChange}
                                maxLength={150}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Website</label>
                            <input
                                className={inputClass}
                                name="website"
                                value={settings.website || ""}
                                onChange={handleChange}
                                maxLength={255}
                                placeholder="https://example.com"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>School Logo URL</label>
                            <input
                                className={inputClass}
                                name="logoUrl"
                                value={settings.logoUrl || ""}
                                onChange={handleChange}
                                maxLength={1000}
                                placeholder="https://..."
                            />
                        </div>
                    </div>
                </section>

                {/* Academic configuration */}
                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 px-6 py-5">
                        <h2 className="font-bold text-gray-900">
                            Academic Configuration
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Set the active academic year and current school term.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
                        <div>
                            <label className={labelClass}>Academic Year *</label>
                            <input
                                className={inputClass}
                                name="academicYear"
                                value={settings.academicYear}
                                onChange={handleChange}
                                required
                                maxLength={20}
                                placeholder="2026"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Current Term *</label>
                            <select
                                className={inputClass}
                                name="currentTerm"
                                value={settings.currentTerm}
                                onChange={handleChange}
                                required
                            >
                                <option value="TERM_1">Term 1</option>
                                <option value="TERM_2">Term 2</option>
                                <option value="TERM_3">Term 3</option>
                            </select>
                        </div>
                    </div>

                    <div className="mx-6 mb-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                        Changing the active academic year does not automatically
                        rewrite historical academic records.
                    </div>
                </section>

                {/* Grading scale */}
                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-bold text-gray-900">
                                Grading Scale
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Configure the mark ranges used by the school.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={addGradeBoundary}
                            className="rounded-lg border border-[#790d29] px-4 py-2 text-sm font-semibold text-[#790d29] transition hover:bg-[#790d29] hover:text-white"
                        >
                            + Add Grade
                        </button>
                    </div>

                    <div className="space-y-4 p-6">
                        {settings.gradeBoundaries.map((boundary, index) => (
                            <div
                                key={boundary.id ?? index}
                                className="grid grid-cols-1 items-end gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 lg:grid-cols-5"
                            >
                                <div>
                                    <label className={labelClass}>
                                        Minimum Mark
                                    </label>
                                    <input
                                        className={inputClass}
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        required
                                        value={boundary.minimumMark}
                                        onChange={(e) =>
                                            handleGradeChange(
                                                index,
                                                "minimumMark",
                                                e.target.value
                                            )
                                        }
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Maximum Mark
                                    </label>
                                    <input
                                        className={inputClass}
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        required
                                        value={boundary.maximumMark}
                                        onChange={(e) =>
                                            handleGradeChange(
                                                index,
                                                "maximumMark",
                                                e.target.value
                                            )
                                        }
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Grade</label>
                                    <input
                                        className={inputClass}
                                        value={boundary.grade}
                                        onChange={(e) =>
                                            handleGradeChange(
                                                index,
                                                "grade",
                                                e.target.value
                                            )
                                        }
                                        required
                                        maxLength={10}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Description
                                    </label>
                                    <input
                                        className={inputClass}
                                        value={boundary.description || ""}
                                        onChange={(e) =>
                                            handleGradeChange(
                                                index,
                                                "description",
                                                e.target.value
                                            )
                                        }
                                        maxLength={150}
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => removeGradeBoundary(index)}
                                    className="rounded-lg border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                                >
                                    Remove
                                </button>
                            </div>
                        ))}

                        {settings.gradeBoundaries.length === 0 && (
                            <p className="rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
                                No grading boundaries configured. Add a grade to begin.
                            </p>
                        )}
                    </div>

                    <div className="border-t border-gray-100 px-6 py-4 text-xs text-gray-500">
                        Grading ranges must cover 0–100 without gaps or overlaps.
                    </div>
                </section>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-lg bg-[#790d29] px-8 py-3 font-semibold text-white shadow-sm transition hover:bg-[#650d27] disabled:opacity-60"
                    >
                        {saving ? "Saving Changes..." : "Save All Settings"}
                    </button>
                </div>
            </form>
        </div>
    );
}
