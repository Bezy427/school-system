
import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
    ArrowLeft,
    Plus,
    Trash2,
    Pencil,
    RefreshCw,
    Wallet,
    X,
    AlertCircle,
} from "lucide-react";

import {
    getFeeStructures,
    createFeeStructure,
    updateFeeStructure,
    deleteFeeStructure,
} from "../../services/financeService";

const cardClass =
    "rounded-xl border border-[#eee9eb] bg-white shadow-sm";

const emptyItem = () => ({
    name: "",
    description: "",
    amount: "",
});

const initialForm = {
    grade: "",
    academicYear: "2027",
    term: "TERM_1",
    currency: "USD",
    description: "",
    feeItems: [emptyItem()],
};

export default function FeeStructures() {
    const [feeStructures, setFeeStructures] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function loadFeeStructures() {
        setLoading(true);
        setError("");

        try {
            const response = await getFeeStructures();
            setFeeStructures(response.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load fee structures."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadFeeStructures();
    }, []);

    const totalAmount = useMemo(
        () =>
            form.feeItems.reduce(
                (total, item) => total + Number(item.amount || 0),
                0
            ),
        [form.feeItems]
    );

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    function handleItemChange(index, field, value) {
        setForm((previous) => ({
            ...previous,
            feeItems: previous.feeItems.map((item, itemIndex) =>
                itemIndex === index
                    ? { ...item, [field]: value }
                    : item
            ),
        }));
    }

    function addFeeItem() {
        setForm((previous) => ({
            ...previous,
            feeItems: [...previous.feeItems, emptyItem()],
        }));
    }

    function removeFeeItem(index) {
        setForm((previous) => ({
            ...previous,
            feeItems: previous.feeItems.filter(
                (_, itemIndex) => itemIndex !== index
            ),
        }));
    }

    function resetForm() {
        setForm(initialForm);
        setEditingId(null);
    }

    function startEditing(structure) {
        setEditingId(structure.id);

        setForm({
            grade: structure.grade || "",
            academicYear: structure.academicYear || "",
            term: structure.term || "TERM_1",
            currency: structure.currency || "USD",
            description: structure.description || "",
            feeItems: structure.feeItems?.length
                ? structure.feeItems.map((item) => ({
                    name: item.name || "",
                    description: item.description || "",
                    amount: String(item.amount ?? ""),
                }))
                : [emptyItem()],
        });

        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!form.grade.trim()) {
            setError("Please enter a grade.");
            return;
        }

        if (!form.academicYear.trim()) {
            setError("Please enter an academic year.");
            return;
        }

        if (form.feeItems.length === 0) {
            setError("Add at least one fee item.");
            return;
        }

        const invalidItem = form.feeItems.some(
            (item) =>
                !item.name.trim() ||
                item.amount === "" ||
                !Number.isFinite(Number(item.amount)) ||
                Number(item.amount) <= 0
        );

        if (invalidItem) {
            setError(
                "Every fee item needs a name and a valid amount greater than zero."
            );
            return;
        }

        const payload = {
            grade: form.grade.trim(),
            academicYear: form.academicYear.trim(),
            term: form.term,
            currency: form.currency,
            description: form.description.trim(),
            feeItems: form.feeItems.map((item) => ({
                name: item.name.trim(),
                description: item.description.trim(),
                amount: Number(item.amount),
            })),
        };

        setSaving(true);

        try {
            if (editingId) {
                await updateFeeStructure(editingId, payload);
                setSuccess("Fee structure updated successfully.");
            } else {
                await createFeeStructure(payload);
                setSuccess("Fee structure created successfully.");
            }

            resetForm();
            await loadFeeStructures();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to save the fee structure."
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(structure) {
        const confirmed = window.confirm(
            `Are you sure you want to delete the ${structure.grade} ${structure.currency} fee structure for ${structure.academicYear}, ${structure.term}?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await deleteFeeStructure(structure.id);
            setSuccess("Fee structure deleted successfully.");
            await loadFeeStructures();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete this fee structure. It may already be linked to invoices."
            );
        }
    }

    function formatMoney(amount, currency) {
        return `${currency} ${Number(amount || 0).toFixed(2)}`;
    }

    return (
        <div className="min-h-screen bg-[#f6f6f8] p-5 text-[#29232a] md:p-8">
            <div className="mx-auto max-w-[1500px] space-y-7">

                {/* Header */}
                <header>
                    <NavLink
                        to="/admin/fees"
                        className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[#790d29] hover:underline"
                    >
                        <ArrowLeft size={17} />
                        Back to Finance Dashboard
                    </NavLink>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-extrabold text-[#650d27] md:text-3xl">
                                Fee Structures
                            </h1>
                            <p className="mt-1 text-sm text-gray-500">
                                Create and manage school fees by grade, term and currency.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={loadFeeStructures}
                            disabled={loading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e9dce0] bg-white px-4 py-3 text-sm font-bold text-[#650d27] hover:bg-[#fbf5f7] disabled:opacity-60"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>
                </header>

                {/* Feedback */}
                {error && (
                    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <AlertCircle size={19} className="mt-0.5 shrink-0" />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
                        {success}
                    </div>
                )}

                {/* Form */}
                <section className={`${cardClass} p-5 md:p-7`}>
                    <div className="mb-6 flex items-center gap-3">
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#f7e9ed] text-[#650d27]">
                            <Wallet size={22} />
                        </div>

                        <div>
                            <h2 className="font-extrabold text-gray-800">
                                {editingId ? "Edit Fee Structure" : "Create Fee Structure"}
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                Define the fees payable by students.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
                            <div>
                                <label className="mb-2 block text-xs font-bold text-gray-600">
                                    Grade *
                                </label>
                                <input
                                    name="grade"
                                    value={form.grade}
                                    onChange={handleChange}
                                    placeholder="e.g. Grade 7"
                                    required
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold text-gray-600">
                                    Academic Year *
                                </label>
                                <input
                                    name="academicYear"
                                    value={form.academicYear}
                                    onChange={handleChange}
                                    placeholder="e.g. 2027"
                                    required
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold text-gray-600">
                                    School Term *
                                </label>
                                <select
                                    name="term"
                                    value={form.term}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#790d29]"
                                >
                                    <option value="TERM_1">Term 1</option>
                                    <option value="TERM_2">Term 2</option>
                                    <option value="TERM_3">Term 3</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold text-gray-600">
                                    Currency *
                                </label>
                                <select
                                    name="currency"
                                    value={form.currency}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#790d29]"
                                >
                                    <option value="USD">USD</option>
                                    <option value="ZIG">ZiG</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-bold text-gray-600">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={2}
                                placeholder="Optional description of this fee structure"
                                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#790d29]"
                            />
                        </div>

                        {/* Fee items */}
                        <div>
                            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                <div>
                                    <h3 className="font-extrabold text-gray-800">
                                        Fee Items
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Add tuition, levies and other charges.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={addFeeItem}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#f7e9ed] px-4 py-2.5 text-xs font-bold text-[#650d27] hover:bg-[#f0dce2]"
                                >
                                    <Plus size={16} />
                                    Add Fee Item
                                </button>
                            </div>

                            <div className="space-y-4">
                                {form.feeItems.map((item, index) => (
                                    <div
                                        key={index}
                                        className="grid grid-cols-1 items-end gap-3 rounded-xl border border-gray-100 bg-[#fcfbfc] p-4 md:grid-cols-12"
                                    >
                                        <div className="md:col-span-3">
                                            <label className="mb-2 block text-xs font-semibold text-gray-500">
                                                Item Name *
                                            </label>
                                            <input
                                                value={item.name}
                                                onChange={(event) =>
                                                    handleItemChange(index, "name", event.target.value)
                                                }
                                                placeholder="e.g. Tuition"
                                                required
                                                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#790d29]"
                                            />
                                        </div>

                                        <div className="md:col-span-5">
                                            <label className="mb-2 block text-xs font-semibold text-gray-500">
                                                Description
                                            </label>
                                            <input
                                                value={item.description}
                                                onChange={(event) =>
                                                    handleItemChange(index, "description", event.target.value)
                                                }
                                                placeholder="Optional description"
                                                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#790d29]"
                                            />
                                        </div>

                                        <div className="md:col-span-3">
                                            <label className="mb-2 block text-xs font-semibold text-gray-500">
                                                Amount ({form.currency}) *
                                            </label>
                                            <input
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                value={item.amount}
                                                onChange={(event) =>
                                                    handleItemChange(index, "amount", event.target.value)
                                                }
                                                placeholder="0.00"
                                                required
                                                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#790d29]"
                                            />
                                        </div>

                                        <div className="flex justify-end md:col-span-1">
                                            <button
                                                type="button"
                                                onClick={() => removeFeeItem(index)}
                                                disabled={form.feeItems.length === 1}
                                                title="Remove fee item"
                                                className="grid h-10 w-10 place-items-center rounded-lg text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Total */}
                        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#f0dfb4] bg-[#fbf6e9] p-5 sm:flex-row sm:items-center">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-[#9b741e]">
                                    Total Fee Structure
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Calculated from all fee items.
                                </p>
                            </div>

                            <p className="text-2xl font-extrabold text-[#650d27]">
                                {formatMoney(totalAmount, form.currency)}
                            </p>
                        </div>

                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel Editing
                                </button>
                            )}

                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650d27] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#790d29] disabled:opacity-60"
                            >
                                <Plus size={17} />
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Fee Structure"
                                        : "Create Fee Structure"}
                            </button>
                        </div>
                    </form>
                </section>

                {/* Existing structures */}
                <section className={`${cardClass} overflow-hidden`}>
                    <div className="border-b border-gray-100 p-5">
                        <h2 className="font-extrabold text-gray-800">
                            Existing Fee Structures
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            All configured school fee structures.
                        </p>
                    </div>

                    {loading ? (
                        <div className="p-10 text-center text-sm text-gray-400">
                            Loading fee structures...
                        </div>
                    ) : feeStructures.length === 0 ? (
                        <div className="p-10 text-center text-sm text-gray-400">
                            No fee structures have been created yet.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left text-sm">
                                <thead className="bg-[#faf8f9] text-xs text-gray-500">
                                    <tr>
                                        <th className="px-5 py-4">Grade</th>
                                        <th className="px-5 py-4">Year</th>
                                        <th className="px-5 py-4">Term</th>
                                        <th className="px-5 py-4">Currency</th>
                                        <th className="px-5 py-4">Fee Items</th>
                                        <th className="px-5 py-4">Total</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {feeStructures.map((structure) => (
                                        <tr
                                            key={structure.id}
                                            className="hover:bg-[#fcfafb]"
                                        >
                                            <td className="px-5 py-4 font-bold text-gray-800">
                                                {structure.grade}
                                            </td>
                                            <td className="px-5 py-4 text-gray-600">
                                                {structure.academicYear}
                                            </td>
                                            <td className="px-5 py-4 text-gray-600">
                                                {structure.term?.replace("_", " ")}
                                            </td>
                                            <td className="px-5 py-4 font-semibold text-gray-700">
                                                {structure.currency}
                                            </td>
                                            <td className="px-5 py-4 text-gray-600">
                                                {structure.feeItems?.length || 0}
                                            </td>
                                            <td className="px-5 py-4 font-extrabold text-[#650d27]">
                                                {formatMoney(
                                                    structure.totalAmount,
                                                    structure.currency
                                                )}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                                                    structure.active
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-gray-100 text-gray-500"
                                                }`}>
                                                    {structure.active ? "Active" : "Inactive"}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => startEditing(structure)}
                                                        title="Edit fee structure"
                                                        className="grid h-9 w-9 place-items-center rounded-lg text-[#790d29] hover:bg-[#f7e9ed]"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(structure)}
                                                        title="Delete fee structure"
                                                        className="grid h-9 w-9 place-items-center rounded-lg text-red-500 hover:bg-red-50"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <footer className="border-t border-[#ece9eb] pt-5 text-center text-[11px] text-gray-400">
                    © {new Date().getFullYear()} Dombotombo Government Primary School.
                    All rights reserved.
                </footer>
            </div>
        </div>
    );
}
