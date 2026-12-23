
import React, { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
    ArrowLeft,
    FileText,
    PlusCircle,
    RefreshCw,
    Wallet,
    AlertCircle,
    Eye,
    X,
    Printer,
    Receipt,
    CalendarDays,
} from "lucide-react";

import { getAdminStudents } from "../../services/adminService";

import {
    getAllInvoices,
    getFeeStructures,
    createInvoice,
    getPaymentsByInvoice,
} from "../../services/financeService";

const extractList = (response) => {
    const data = response?.data ?? response;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.items)) return data.items;

    return [];
};

const formatMoney = (amount, currency) => {
    const value = Number(amount || 0).toFixed(2);
    return `${currency || "USD"} ${value}`;
};

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString();
};

const getStatusStyle = (status) => {
    switch (status) {
        case "PAID":
            return "bg-green-100 text-green-700";

        case "PARTIALLY_PAID":
            return "bg-blue-100 text-blue-700";

        case "OVERDUE":
            return "bg-red-100 text-red-700";

        case "UNPAID":
        default:
            return "bg-yellow-100 text-yellow-700";
    }
};

const escapeHtml = (value) => {
    return String(value ?? "—").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
    })[character]);
};

const getPaymentMethodLabel = (method) =>
    method?.replaceAll("_", " ") || "—";

export default function Invoices() {
    const [students, setStudents] = useState([]);
    const [feeStructures, setFeeStructures] = useState([]);
    const [invoices, setInvoices] = useState([]);

    const [studentId, setStudentId] = useState("");
    const [feeStructureId, setFeeStructureId] = useState("");
    const [dueDate, setDueDate] = useState("");

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // INVOICE DETAILS
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [payments, setPayments] = useState([]);
    const [paymentsLoading, setPaymentsLoading] = useState(false);
    const [paymentsError, setPaymentsError] = useState("");

    const loadData = async () => {
        setLoading(true);
        setError("");

        try {
            const [studentResponse, feeResponse, invoiceResponse] =
                await Promise.all([
                    getAdminStudents(),
                    getFeeStructures(),
                    getAllInvoices(),
                ]);

            setStudents(extractList(studentResponse));
            setFeeStructures(extractList(feeResponse));
            setInvoices(extractList(invoiceResponse));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load invoice data."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const activeStudents = useMemo(
        () =>
            students.filter(
                (student) => student.accountStatus === "ACTIVE"
            ),
        [students]
    );

    const selectedStudent = useMemo(
        () =>
            activeStudents.find(
                (student) => String(student.id) === String(studentId)
            ),
        [activeStudents, studentId]
    );

    const availableFeeStructures = useMemo(() => {
        if (!selectedStudent) return [];

        return feeStructures.filter(
            (structure) =>
                structure.active === true &&
                structure.grade === selectedStudent.grade
        );
    }, [feeStructures, selectedStudent]);

    const selectedFeeStructure = useMemo(
        () =>
            availableFeeStructures.find(
                (structure) =>
                    String(structure.id) === String(feeStructureId)
            ),
        [availableFeeStructures, feeStructureId]
    );

    const handleStudentChange = (value) => {
        setStudentId(value);
        setFeeStructureId("");
        setSuccess("");
        setError("");
    };

    const handleCreateInvoice = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!studentId || !feeStructureId || !dueDate) {
            setError("Please complete all invoice fields.");
            return;
        }

        if (!selectedStudent || !selectedFeeStructure) {
            setError("Please select a valid student and fee structure.");
            return;
        }

        setCreating(true);

        try {
            await createInvoice({
                studentId: Number(studentId),
                feeStructureId: Number(feeStructureId),
                dueDate,
            });

            setSuccess("Invoice created successfully!");

            setStudentId("");
            setFeeStructureId("");
            setDueDate("");

            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Failed to create invoice."
            );
        } finally {
            setCreating(false);
        }
    };

    // LOAD INVOICE DETAILS AND PAYMENT HISTORY
    const handleViewInvoice = async (invoice) => {
        setSelectedInvoice(invoice);
        setPayments([]);
        setPaymentsError("");
        setPaymentsLoading(true);

        try {
            const response = await getPaymentsByInvoice(invoice.id);
            setPayments(extractList(response));
        } catch (err) {
            setPaymentsError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Failed to load payment history."
            );
        } finally {
            setPaymentsLoading(false);
        }
    };

    const closeInvoiceDetails = () => {
        setSelectedInvoice(null);
        setPayments([]);
        setPaymentsError("");
    };

    // PRINT / SAVE AS PDF
    const handlePrintInvoice = () => {
        if (!selectedInvoice) return;

        const invoice = selectedInvoice;
        const currency = invoice.currency || "USD";

        const items = (invoice.invoiceItems || []).map((item) => `
            <tr>
                <td>${escapeHtml(item.name)}</td>
                <td>${escapeHtml(item.description || "—")}</td>
                <td class="amount">${escapeHtml(formatMoney(item.amount, currency))}</td>
            </tr>
        `).join("");

        const paymentRows = payments.map((payment) => `
            <tr>
                <td>${escapeHtml(payment.paymentReference)}</td>
                <td>${escapeHtml(payment.receiptNumber || "—")}</td>
                <td>${escapeHtml(formatDate(payment.paymentDate))}</td>
                <td>${escapeHtml(getPaymentMethodLabel(payment.paymentMethod))}</td>
                <td class="amount">${escapeHtml(formatMoney(payment.amount, payment.currency || currency))}</td>
            </tr>
        `).join("");

        const printWindow = window.open("", "_blank", "width=1000,height=800");

        if (!printWindow) {
            setError("Please allow pop-ups in your browser to print invoices.");
            return;
        }

        printWindow.document.open();

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Invoice ${escapeHtml(invoice.invoiceNumber)}</title>
                <meta charset="UTF-8">
                <style>
                    * {
                        box-sizing: border-box;
                    }

                    body {
                        font-family: Arial, sans-serif;
                        color: #333;
                        margin: 0;
                        padding: 35px;
                        font-size: 13px;
                    }

                    .header {
                        text-align: center;
                        border-bottom: 3px solid #650d27;
                        padding-bottom: 20px;
                        margin-bottom: 25px;
                    }

                    .school-name {
                        color: #650d27;
                        font-size: 25px;
                        font-weight: 800;
                        margin: 0 0 8px;
                    }

                    .school-subtitle {
                        color: #777;
                        margin: 0;
                    }

                    .invoice-heading {
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;
                        margin-bottom: 25px;
                    }

                    h2 {
                        color: #650d27;
                        margin: 0 0 12px;
                    }

                    h3 {
                        color: #650d27;
                        margin-top: 25px;
                        margin-bottom: 10px;
                    }

                    .details-grid {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 20px;
                        margin-bottom: 25px;
                    }

                    .detail-box {
                        border: 1px solid #ddd;
                        border-radius: 8px;
                        padding: 15px;
                    }

                    .detail-box p {
                        margin: 7px 0;
                    }

                    .label {
                        color: #777;
                    }

                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 10px;
                    }

                    th {
                        background: #650d27;
                        color: white;
                        text-align: left;
                        padding: 11px;
                    }

                    td {
                        border-bottom: 1px solid #ddd;
                        padding: 11px;
                    }

                    .amount {
                        text-align: right;
                        white-space: nowrap;
                    }

                    .summary {
                        width: 340px;
                        margin: 25px 0 0 auto;
                        border: 1px solid #ddd;
                        border-radius: 8px;
                        padding: 15px;
                    }

                    .summary-row {
                        display: flex;
                        justify-content: space-between;
                        padding: 7px 0;
                    }

                    .balance {
                        border-top: 2px solid #650d27;
                        margin-top: 8px;
                        padding-top: 12px;
                        color: #650d27;
                        font-weight: bold;
                        font-size: 16px;
                    }

                    .status {
                        display: inline-block;
                        padding: 6px 12px;
                        border-radius: 20px;
                        background: #f7e9ed;
                        color: #650d27;
                        font-weight: bold;
                    }

                    .footer {
                        text-align: center;
                        border-top: 1px solid #ddd;
                        margin-top: 40px;
                        padding-top: 15px;
                        color: #777;
                    }

                    @media print {
                        body {
                            padding: 15px;
                        }

                        @page {
                            size: A4;
                            margin: 15mm;
                        }
                    }
                </style>
            </head>
            <body>
                <header class="header">
                    <h1 class="school-name">DOMBOTOMBO GOVERNMENT PRIMARY SCHOOL</h1>
                    <p class="school-subtitle">OFFICIAL STUDENT FEE INVOICE</p>
                </header>

                <div class="invoice-heading">
                    <div>
                        <h2>INVOICE</h2>
                        <p><strong>Invoice Number:</strong> ${escapeHtml(invoice.invoiceNumber)}</p>
                        <p><strong>Issue Date:</strong> ${escapeHtml(formatDate(invoice.issueDate))}</p>
                        <p><strong>Due Date:</strong> ${escapeHtml(formatDate(invoice.dueDate))}</p>
                    </div>

                    <div>
                        <span class="status">${escapeHtml(invoice.status?.replaceAll("_", " "))}</span>
                    </div>
                </div>

                <div class="details-grid">
                    <div class="detail-box">
                        <h3>Student Details</h3>
                        <p><span class="label">Name:</span> <strong>${escapeHtml(invoice.studentName)}</strong></p>
                        <p><span class="label">Registration:</span> ${escapeHtml(invoice.registrationNumber)}</p>
                        <p><span class="label">Grade:</span> ${escapeHtml(invoice.grade)}</p>
                    </div>

                    <div class="detail-box">
                        <h3>Academic Details</h3>
                        <p><span class="label">Academic Year:</span> ${escapeHtml(invoice.academicYear)}</p>
                        <p><span class="label">Term:</span> ${escapeHtml(invoice.term?.replaceAll("_", " "))}</p>
                        <p><span class="label">Currency:</span> ${escapeHtml(currency)}</p>
                    </div>
                </div>

                <h3>Invoice Fee Breakdown</h3>

                <table>
                    <thead>
                        <tr>
                            <th>Fee Item</th>
                            <th>Description</th>
                            <th class="amount">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items || '<tr><td colspan="3">No invoice items available.</td></tr>'}
                    </tbody>
                </table>

                <div class="summary">
                    <div class="summary-row">
                        <span>Total Amount</span>
                        <strong>${escapeHtml(formatMoney(invoice.totalAmount, currency))}</strong>
                    </div>
                    <div class="summary-row">
                        <span>Amount Paid</span>
                        <strong>${escapeHtml(formatMoney(invoice.amountPaid, currency))}</strong>
                    </div>
                    <div class="summary-row balance">
                        <span>Outstanding Balance</span>
                        <strong>${escapeHtml(formatMoney(invoice.balance, currency))}</strong>
                    </div>
                </div>

                <h3>Payment History</h3>

                <table>
                    <thead>
                        <tr>
                            <th>Payment Reference</th>
                            <th>Receipt Number</th>
                            <th>Date</th>
                            <th>Method</th>
                            <th class="amount">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${paymentRows || '<tr><td colspan="5">No payments recorded.</td></tr>'}
                    </tbody>
                </table>

                <footer class="footer">
                    <p>Thank you for your payment.</p>
                    <p>Dombotombo Government Primary School</p>
                    <p>This is a computer-generated invoice.</p>
                </footer>

                <script>
                    window.onload = function() {
                        window.print();
                    };
                </script>
            </body>
            </html>
        `);

        printWindow.document.close();
    };

    const totalInvoices = invoices.length;

    const unpaidInvoices = invoices.filter(
        (invoice) =>
            invoice.status === "UNPAID" ||
            invoice.status === "PARTIALLY_PAID" ||
            invoice.status === "OVERDUE"
    ).length;

    const paidInvoices = invoices.filter(
        (invoice) => invoice.status === "PAID"
    ).length;

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="mx-auto max-w-7xl space-y-8">

                {/* HEADER */}
                <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <NavLink
                            to="/admin/fees"
                            className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[#790d29] hover:underline"
                        >
                            <ArrowLeft size={17} />
                            Back to Finance Dashboard
                        </NavLink>

                        <h1 className="text-2xl font-extrabold text-[#650d27] md:text-3xl">
                            Invoice Management
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Generate and manage student fee invoices.
                        </p>
                    </div>

                    <button
                        onClick={loadData}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650d27] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#790d29] disabled:opacity-60"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh Data
                    </button>
                </header>

                {/* ALERTS */}
                {error && (
                    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <AlertCircle size={20} className="shrink-0" />
                        <p>{error}</p>
                    </div>
                )}

                {success && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700">
                        {success}
                    </div>
                )}

                {/* SUMMARY CARDS */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-gray-500">
                                Total Invoices
                            </p>
                            <FileText className="text-[#790d29]" size={22} />
                        </div>
                        <h2 className="mt-3 text-3xl font-extrabold text-[#650d27]">
                            {totalInvoices}
                        </h2>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-gray-500">
                                Outstanding Invoices
                            </p>
                            <Wallet className="text-yellow-600" size={22} />
                        </div>
                        <h2 className="mt-3 text-3xl font-extrabold text-yellow-600">
                            {unpaidInvoices}
                        </h2>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-gray-500">
                                Fully Paid
                            </p>
                            <FileText className="text-green-600" size={22} />
                        </div>
                        <h2 className="mt-3 text-3xl font-extrabold text-green-600">
                            {paidInvoices}
                        </h2>
                    </div>
                </section>

                {/* CREATE INVOICE */}
                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-xl bg-[#f7e9ed] p-3">
                            <PlusCircle className="text-[#650d27]" size={23} />
                        </div>

                        <div>
                            <h2 className="text-lg font-extrabold text-[#650d27]">
                                Generate New Invoice
                            </h2>
                            <p className="text-sm text-gray-500">
                                Select a student and assign an active fee structure.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={handleCreateInvoice}
                        className="grid grid-cols-1 gap-5 md:grid-cols-2"
                    >
                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-700">
                                Select Student
                            </label>

                            <select
                                value={studentId}
                                onChange={(e) =>
                                    handleStudentChange(e.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                            >
                                <option value="">Choose a student</option>

                                {activeStudents.map((student) => (
                                    <option
                                        key={student.id}
                                        value={student.id}
                                    >
                                        {student.firstName} {student.lastName}
                                        {" — "}
                                        {student.registrationNumber}
                                        {" — "}
                                        {student.grade}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-700">
                                Select Fee Structure
                            </label>

                            <select
                                value={feeStructureId}
                                onChange={(e) =>
                                    setFeeStructureId(e.target.value)
                                }
                                required
                                disabled={!studentId}
                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10 disabled:bg-gray-100"
                            >
                                <option value="">
                                    {!studentId
                                        ? "Select a student first"
                                        : "Choose a fee structure"}
                                </option>

                                {availableFeeStructures.map((structure) => (
                                    <option
                                        key={structure.id}
                                        value={structure.id}
                                    >
                                        {structure.academicYear}
                                        {" — "}
                                        {structure.term?.replace("_", " ")}
                                        {" — "}
                                        {structure.currency}
                                        {" — "}
                                        {formatMoney(
                                            structure.totalAmount,
                                            structure.currency
                                        )}
                                    </option>
                                ))}
                            </select>

                            {studentId &&
                                availableFeeStructures.length === 0 && (
                                    <p className="mt-2 text-xs text-red-600">
                                        No active fee structures are available
                                        for {selectedStudent?.grade}.
                                    </p>
                                )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-700">
                                Invoice Due Date
                            </label>

                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                min={new Date().toISOString().split("T")[0]}
                                required
                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#790d29] focus:ring-2 focus:ring-[#790d29]/10"
                            />
                        </div>

                        {selectedFeeStructure && (
                            <div className="rounded-xl border border-[#ead5dc] bg-[#fcf7f8] p-4">
                                <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                                    Selected Fee Structure Total
                                </p>

                                <p className="mt-2 text-2xl font-extrabold text-[#650d27]">
                                    {formatMoney(
                                        selectedFeeStructure.totalAmount,
                                        selectedFeeStructure.currency
                                    )}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    {selectedFeeStructure.grade} ·{" "}
                                    {selectedFeeStructure.academicYear} ·{" "}
                                    {selectedFeeStructure.term?.replace("_", " ")}
                                </p>
                            </div>
                        )}

                        <div className="flex items-end md:col-span-2">
                            <button
                                type="submit"
                                disabled={
                                    creating ||
                                    !studentId ||
                                    !feeStructureId ||
                                    !dueDate
                                }
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#650d27] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#790d29] disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
                            >
                                <PlusCircle size={18} />
                                {creating ? "Generating Invoice..." : "Generate Invoice"}
                            </button>
                        </div>
                    </form>
                </section>

                {/* INVOICE TABLE */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="border-b border-gray-100 p-5 md:p-6">
                        <h2 className="text-lg font-extrabold text-[#650d27]">
                            All Invoices
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            View generated invoices and outstanding balances.
                        </p>
                    </div>

                    {loading ? (
                        <div className="p-10 text-center text-sm text-gray-500">
                            Loading invoices...
                        </div>
                    ) : invoices.length === 0 ? (
                        <div className="p-10 text-center">
                            <FileText
                                size={38}
                                className="mx-auto mb-3 text-gray-300"
                            />
                            <p className="font-semibold text-gray-600">
                                No invoices found.
                            </p>
                            <p className="mt-1 text-sm text-gray-400">
                                Generate your first student invoice above.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1050px] text-left text-sm">
                                <thead className="bg-[#faf6f7] text-xs uppercase tracking-wide text-gray-500">
                                    <tr>
                                        <th className="px-5 py-4">Invoice</th>
                                        <th className="px-5 py-4">Student</th>
                                        <th className="px-5 py-4">Grade</th>
                                        <th className="px-5 py-4">Academic Year</th>
                                        <th className="px-5 py-4">Total</th>
                                        <th className="px-5 py-4">Paid</th>
                                        <th className="px-5 py-4">Balance</th>
                                        <th className="px-5 py-4">Due Date</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {[...invoices]
                                        .sort(
                                            (a, b) =>
                                                new Date(b.issueDate) -
                                                new Date(a.issueDate)
                                        )
                                        .map((invoice) => (
                                            <tr
                                                key={invoice.id}
                                                className="transition hover:bg-gray-50"
                                            >
                                                <td className="px-5 py-4 font-bold text-[#650d27]">
                                                    {invoice.invoiceNumber}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-gray-800">
                                                        {invoice.studentName}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {invoice.registrationNumber}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {invoice.grade}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {invoice.academicYear}
                                                    <p className="text-xs text-gray-400">
                                                        {invoice.term?.replace("_", " ")}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 font-semibold text-gray-800">
                                                    {formatMoney(
                                                        invoice.totalAmount,
                                                        invoice.currency
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-green-700">
                                                    {formatMoney(
                                                        invoice.amountPaid,
                                                        invoice.currency
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 font-bold text-[#650d27]">
                                                    {formatMoney(
                                                        invoice.balance,
                                                        invoice.currency
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {formatDate(invoice.dueDate)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(invoice.status)}`}
                                                    >
                                                        {invoice.status?.replaceAll("_", " ")}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <button
                                                        onClick={() => handleViewInvoice(invoice)}
                                                        className="inline-flex items-center gap-2 rounded-lg bg-[#f7e9ed] px-3 py-2 text-xs font-bold text-[#650d27] transition hover:bg-[#ead5dc]"
                                                    >
                                                        <Eye size={15} />
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>

            {/* INVOICE DETAILS MODAL */}
            {selectedInvoice && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 md:p-6"
                    onClick={closeInvoiceDetails}
                >
                    <div
                        className="max-h-[95vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* MODAL HEADER */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white p-5">
                            <div>
                                <h2 className="text-lg font-extrabold text-[#650d27]">
                                    Invoice Details
                                </h2>
                                <p className="text-xs text-gray-500">
                                    {selectedInvoice.invoiceNumber}
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handlePrintInvoice}
                                    disabled={paymentsLoading}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#650d27] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#790d29] disabled:opacity-50"
                                >
                                    <Printer size={17} />
                                    Print / PDF
                                </button>

                                <button
                                    onClick={closeInvoiceDetails}
                                    className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                                    aria-label="Close invoice details"
                                >
                                    <X size={22} />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-7 p-5 md:p-8">
                            {/* SCHOOL BRANDING */}
                            <div className="border-b-2 border-[#650d27] pb-5 text-center">
                                <h1 className="text-xl font-extrabold text-[#650d27] md:text-2xl">
                                    DOMBOTOMBO GOVERNMENT PRIMARY SCHOOL
                                </h1>
                                <p className="mt-1 text-sm font-semibold tracking-widest text-gray-500">
                                    OFFICIAL STUDENT FEE INVOICE
                                </p>
                            </div>

                            {/* INVOICE NUMBER AND STATUS */}
                            <div className="flex flex-col justify-between gap-4 sm:flex-row">
                                <div>
                                    <h3 className="text-2xl font-extrabold text-[#650d27]">
                                        INVOICE
                                    </h3>
                                    <p className="mt-2 text-sm text-gray-600">
                                        Invoice Number:{" "}
                                        <strong>{selectedInvoice.invoiceNumber}</strong>
                                    </p>
                                    <p className="mt-1 text-sm text-gray-600">
                                        Issue Date:{" "}
                                        <strong>{formatDate(selectedInvoice.issueDate)}</strong>
                                    </p>
                                    <p className="mt-1 text-sm text-gray-600">
                                        Due Date:{" "}
                                        <strong>{formatDate(selectedInvoice.dueDate)}</strong>
                                    </p>
                                </div>

                                <div>
                                    <span
                                        className={`inline-flex rounded-full px-4 py-2 text-xs font-extrabold ${getStatusStyle(selectedInvoice.status)}`}
                                    >
                                        {selectedInvoice.status?.replaceAll("_", " ")}
                                    </span>
                                </div>
                            </div>

                            {/* STUDENT AND ACADEMIC DETAILS */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="rounded-xl border border-gray-200 p-5">
                                    <h3 className="mb-3 font-extrabold text-[#650d27]">
                                        Student Details
                                    </h3>

                                    <p className="text-sm text-gray-600">
                                        Name
                                    </p>
                                    <p className="font-bold text-gray-800">
                                        {selectedInvoice.studentName}
                                    </p>

                                    <p className="mt-3 text-sm text-gray-600">
                                        Registration Number
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                        {selectedInvoice.registrationNumber}
                                    </p>

                                    <p className="mt-3 text-sm text-gray-600">
                                        Grade
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                        {selectedInvoice.grade}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-gray-200 p-5">
                                    <h3 className="mb-3 font-extrabold text-[#650d27]">
                                        Academic Details
                                    </h3>

                                    <p className="text-sm text-gray-600">
                                        Academic Year
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                        {selectedInvoice.academicYear}
                                    </p>

                                    <p className="mt-3 text-sm text-gray-600">
                                        Term
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                        {selectedInvoice.term?.replaceAll("_", " ")}
                                    </p>

                                    <p className="mt-3 text-sm text-gray-600">
                                        Currency
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                        {selectedInvoice.currency}
                                    </p>
                                </div>
                            </div>

                            {/* FEE ITEMS */}
                            <section>
                                <div className="mb-3 flex items-center gap-2">
                                    <FileText className="text-[#790d29]" size={20} />
                                    <h3 className="font-extrabold text-[#650d27]">
                                        Invoice Fee Breakdown
                                    </h3>
                                </div>

                                <div className="overflow-x-auto rounded-xl border border-gray-200">
                                    <table className="w-full min-w-[550px] text-left text-sm">
                                        <thead className="bg-[#faf6f7] text-xs uppercase text-gray-500">
                                            <tr>
                                                <th className="px-4 py-3">Fee Item</th>
                                                <th className="px-4 py-3">Description</th>
                                                <th className="px-4 py-3 text-right">Amount</th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-gray-100">
                                            {(selectedInvoice.invoiceItems || []).map((item) => (
                                                <tr key={item.id}>
                                                    <td className="px-4 py-3 font-semibold text-gray-800">
                                                        {item.name}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600">
                                                        {item.description || "—"}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-semibold text-gray-800">
                                                        {formatMoney(
                                                            item.amount,
                                                            selectedInvoice.currency
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}

                                            {(!selectedInvoice.invoiceItems ||
                                                selectedInvoice.invoiceItems.length === 0) && (
                                                <tr>
                                                    <td
                                                        colSpan="3"
                                                        className="px-4 py-6 text-center text-gray-500"
                                                    >
                                                        No invoice items available.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </section>

                            {/* FINANCIAL SUMMARY */}
                            <section className="ml-auto max-w-md rounded-xl border border-gray-200 bg-gray-50 p-5">
                                <div className="flex justify-between py-2 text-sm">
                                    <span className="text-gray-600">
                                        Total Amount
                                    </span>
                                    <strong>
                                        {formatMoney(
                                            selectedInvoice.totalAmount,
                                            selectedInvoice.currency
                                        )}
                                    </strong>
                                </div>

                                <div className="flex justify-between py-2 text-sm">
                                    <span className="text-gray-600">
                                        Amount Paid
                                    </span>
                                    <strong className="text-green-700">
                                        {formatMoney(
                                            selectedInvoice.amountPaid,
                                            selectedInvoice.currency
                                        )}
                                    </strong>
                                </div>

                                <div className="mt-2 flex justify-between border-t-2 border-[#650d27] pt-4 text-base">
                                    <span className="font-extrabold text-[#650d27]">
                                        Outstanding Balance
                                    </span>
                                    <strong className="text-lg text-[#650d27]">
                                        {formatMoney(
                                            selectedInvoice.balance,
                                            selectedInvoice.currency
                                        )}
                                    </strong>
                                </div>
                            </section>

                            {/* PAYMENT HISTORY */}
                            <section>
                                <div className="mb-3 flex items-center gap-2">
                                    <Receipt className="text-[#790d29]" size={20} />
                                    <h3 className="font-extrabold text-[#650d27]">
                                        Payment History
                                    </h3>
                                </div>

                                {paymentsLoading ? (
                                    <div className="rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
                                        Loading payment history...
                                    </div>
                                ) : paymentsError ? (
                                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                        {paymentsError}
                                    </div>
                                ) : payments.length === 0 ? (
                                    <div className="rounded-xl border border-gray-200 p-8 text-center">
                                        <Wallet
                                            size={30}
                                            className="mx-auto mb-2 text-gray-300"
                                        />
                                        <p className="font-semibold text-gray-600">
                                            No payments recorded.
                                        </p>
                                        <p className="mt-1 text-xs text-gray-400">
                                            Payments made against this invoice will appear here.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto rounded-xl border border-gray-200">
                                        <table className="w-full min-w-[750px] text-left text-sm">
                                            <thead className="bg-[#faf6f7] text-xs uppercase text-gray-500">
                                                <tr>
                                                    <th className="px-4 py-3">Reference</th>
                                                    <th className="px-4 py-3">Receipt</th>
                                                    <th className="px-4 py-3">Date</th>
                                                    <th className="px-4 py-3">Method</th>
                                                    <th className="px-4 py-3 text-right">Amount</th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-gray-100">
                                                {payments.map((payment) => (
                                                    <tr key={payment.id}>
                                                        <td className="px-4 py-3 font-semibold text-[#650d27]">
                                                            {payment.paymentReference}
                                                        </td>

                                                        <td className="px-4 py-3 text-gray-700">
                                                            {payment.receiptNumber || "—"}
                                                        </td>

                                                        <td className="px-4 py-3 text-gray-600">
                                                            <span className="inline-flex items-center gap-1">
                                                                <CalendarDays size={14} />
                                                                {formatDate(payment.paymentDate)}
                                                            </span>
                                                        </td>

                                                        <td className="px-4 py-3 text-gray-600">
                                                            {getPaymentMethodLabel(payment.paymentMethod)}
                                                        </td>

                                                        <td className="px-4 py-3 text-right font-bold text-green-700">
                                                            {formatMoney(
                                                                payment.amount,
                                                                payment.currency || selectedInvoice.currency
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </section>

                            <div className="border-t border-gray-200 pt-5 text-center text-xs text-gray-400">
                                <p>Thank you for your payment.</p>
                                <p className="mt-1">
                                    Dombotombo Government Primary School
                                </p>
                                <p className="mt-1">
                                    This is a computer-generated invoice.
                                </p>
                            </div>
                        </div>

                        {/* MODAL FOOTER */}
                        <div className="sticky bottom-0 flex justify-end gap-3 border-t border-gray-100 bg-white p-4">
                            <button
                                onClick={closeInvoiceDetails}
                                className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-50"
                            >
                                Close
                            </button>

                            <button
                                onClick={handlePrintInvoice}
                                disabled={paymentsLoading}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#650d27] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#790d29] disabled:opacity-50"
                            >
                                <Printer size={17} />
                                Print / Save PDF
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
