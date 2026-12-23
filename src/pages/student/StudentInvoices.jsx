
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Wallet,
    FileText,
    CheckCircle,
    AlertCircle,
    Clock,
    Eye,
    Printer,
    RefreshCw,
    X,
    Receipt,
    CreditCard,
} from "lucide-react";

import {
    getMyInvoices,
    getMyPayments,
    getMyReceipts,
} from "../../services/financeService";

function extractList(response) {
    const data = response?.data ?? response;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.items)) return data.items;

    return [];
}

function formatMoney(amount, currency = "USD") {
    return `${currency} ${Number(amount || 0).toFixed(2)}`;
}

function formatDate(dateValue) {
    if (!dateValue) return "Not available";

    const date = new Date(`${dateValue}T00:00:00`);

    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function formatDateTime(dateValue) {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleString("en-GB");
}

function getStatusStyle(status) {
    switch (status) {
        case "PAID":
            return "bg-green-100 text-green-700";

        case "PARTIALLY_PAID":
            return "bg-blue-100 text-blue-700";

        case "OVERDUE":
            return "bg-red-100 text-red-700";

        default:
            return "bg-amber-100 text-amber-700";
    }
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
    })[character]);
}

export default function StudentInvoices() {
    const [invoices, setInvoices] = useState([]);
    const [payments, setPayments] = useState([]);
    const [receipts, setReceipts] = useState([]);
    const [selectedReceipt, setSelectedReceipt] = useState(null);
    const [receiptsLoading, setReceiptsLoading] = useState(false);
    const [receiptsError, setReceiptsError] = useState("");

    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [paymentsLoading, setPaymentsLoading] = useState(false);
    const [paymentsError, setPaymentsError] = useState("");

    const loadInvoices = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await getMyInvoices();
            setInvoices(extractList(response));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load your invoices."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadInvoices();
    }, []);

    const summary = useMemo(() => {
        const result = {
            USD: { total: 0, paid: 0, balance: 0 },
            ZIG: { total: 0, paid: 0, balance: 0 },
        };

        invoices.forEach((invoice) => {
            const currency = invoice.currency || "USD";

            if (!result[currency]) {
                result[currency] = {
                    total: 0,
                    paid: 0,
                    balance: 0,
                };
            }

            result[currency].total += Number(invoice.totalAmount || 0);
            result[currency].paid += Number(invoice.amountPaid || 0);
            result[currency].balance += Number(invoice.balance || 0);
        });

        return result;
    }, [invoices]);

    const handleViewInvoice = async (invoice) => {
        setSelectedInvoice(invoice);
        setSelectedReceipt(null);

        setPayments([]);
        setReceipts([]);

        setPaymentsError("");
        setReceiptsError("");

        setPaymentsLoading(true);
        setReceiptsLoading(true);

        try {
            const response = await getMyPayments();
            const allPayments = extractList(response);

            const invoicePayments = allPayments.filter(
                (payment) => Number(payment.invoiceId) === Number(invoice.id)
            );

            setPayments(invoicePayments);
        } catch (err) {
            setPaymentsError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load payment history."
            );
        } finally {
            setPaymentsLoading(false);
        }

        try {
            const response = await getMyReceipts();
            const allReceipts = extractList(response);

            const invoiceReceipts = allReceipts.filter(
                (receipt) => Number(receipt.invoiceId) === Number(invoice.id)
            );

            setReceipts(invoiceReceipts);
        } catch (err) {
            setReceiptsError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load receipts."
            );
        } finally {
            setReceiptsLoading(false);
        }
    };

    const handlePrintInvoice = () => {
        if (!selectedInvoice) return;

        const invoice = selectedInvoice;

        const items = (invoice.invoiceItems || []).map((item) => `
            <tr>
                <td>${escapeHtml(item.name)}</td>
                <td>${escapeHtml(item.description || "-")}</td>
                <td class="amount">${formatMoney(item.amount, invoice.currency)}</td>
            </tr>
        `).join("");

        const paymentRows = payments.map((payment) => `
            <tr>
                <td>${escapeHtml(payment.paymentReference)}</td>
                <td>${escapeHtml(payment.receiptNumber || "-")}</td>
                <td>${formatDate(payment.paymentDate)}</td>
                <td>${escapeHtml(payment.paymentMethod)}</td>
                <td class="amount">${formatMoney(payment.amount, invoice.currency)}</td>
            </tr>
        `).join("");

        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            alert("Please allow pop-ups to print your invoice.");
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Invoice ${escapeHtml(invoice.invoiceNumber)}</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        color: #333;
                        padding: 35px;
                    }
                    .header {
                        text-align: center;
                        border-bottom: 3px solid #650d27;
                        padding-bottom: 20px;
                    }
                    h1 { color: #650d27; margin-bottom: 5px; }
                    h2 { color: #650d27; margin-top: 30px; }
                    .details {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 15px;
                        margin: 25px 0;
                    }
                    .detail { margin-bottom: 10px; }
                    .label { color: #777; font-size: 12px; }
                    .value { font-weight: bold; margin-top: 5px; }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 15px;
                    }
                    th, td {
                        padding: 11px;
                        border: 1px solid #ddd;
                        text-align: left;
                        font-size: 12px;
                    }
                    th { background: #650d27; color: white; }
                    .amount { text-align: right; }
                    .totals {
                        width: 320px;
                        margin: 25px 0 0 auto;
                    }
                    .total-row {
                        display: flex;
                        justify-content: space-between;
                        padding: 8px;
                        border-bottom: 1px solid #ddd;
                    }
                    .balance {
                        background: #f8edf1;
                        color: #650d27;
                        font-weight: bold;
                    }
                    .footer {
                        margin-top: 50px;
                        text-align: center;
                        color: #777;
                        font-size: 11px;
                    }
                    @media print {
                        body { padding: 10px; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>DOMBOTOMBO GOVERNMENT PRIMARY SCHOOL</h1>
                    <p>STUDENT FEE INVOICE</p>
                </div>

                <div class="details">
                    <div>
                        <div class="detail">
                            <div class="label">Invoice Number</div>
                            <div class="value">${escapeHtml(invoice.invoiceNumber)}</div>
                        </div>
                        <div class="detail">
                            <div class="label">Student Name</div>
                            <div class="value">${escapeHtml(invoice.studentName)}</div>
                        </div>
                        <div class="detail">
                            <div class="label">Registration Number</div>
                            <div class="value">${escapeHtml(invoice.registrationNumber)}</div>
                        </div>
                    </div>
                    <div>
                        <div class="detail">
                            <div class="label">Grade</div>
                            <div class="value">${escapeHtml(invoice.grade)}</div>
                        </div>
                        <div class="detail">
                            <div class="label">Academic Year / Term</div>
                            <div class="value">${escapeHtml(invoice.academicYear)} / ${escapeHtml(invoice.term)}</div>
                        </div>
                        <div class="detail">
                            <div class="label">Due Date</div>
                            <div class="value">${formatDate(invoice.dueDate)}</div>
                        </div>
                        <div class="detail">
                            <div class="label">Status</div>
                            <div class="value">${escapeHtml(invoice.status)}</div>
                        </div>
                    </div>
                </div>

                <h2>Fee Breakdown</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Fee Description</th>
                            <th>Details</th>
                            <th class="amount">Amount</th>
                        </tr>
                    </thead>
                    <tbody>${items || "<tr><td colspan='3'>No invoice items available.</td></tr>"}</tbody>
                </table>

                <div class="totals">
                    <div class="total-row">
                        <span>Total Amount</span>
                        <strong>${formatMoney(invoice.totalAmount, invoice.currency)}</strong>
                    </div>
                    <div class="total-row">
                        <span>Amount Paid</span>
                        <strong>${formatMoney(invoice.amountPaid, invoice.currency)}</strong>
                    </div>
                    <div class="total-row balance">
                        <span>Outstanding Balance</span>
                        <strong>${formatMoney(invoice.balance, invoice.currency)}</strong>
                    </div>
                </div>

                <h2>Payment History</h2>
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
                    <tbody>${paymentRows || "<tr><td colspan='5'>No payments recorded.</td></tr>"}</tbody>
                </table>

                <div class="footer">
                    <p>Thank you for being part of Dombotombo Government Primary School.</p>
                    <p>This is a computer-generated invoice.</p>
                </div>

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

    const statistics = [
        {
            title: "Total Invoices",
            value: invoices.length,
            icon: FileText,
            color: "bg-blue-50 text-blue-700",
        },
        {
            title: "Paid Invoices",
            value: invoices.filter((invoice) => invoice.status === "PAID").length,
            icon: CheckCircle,
            color: "bg-green-50 text-green-700",
        },
        {
            title: "Outstanding Invoices",
            value: invoices.filter(
                (invoice) =>
                    ["UNPAID", "PARTIALLY_PAID", "OVERDUE"].includes(invoice.status)
            ).length,
            icon: AlertCircle,
            color: "bg-amber-50 text-amber-700",
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 px-5 py-8 sm:px-8">
            <div className="mx-auto max-w-7xl">

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-[#790d29]">
                            Student Finance
                        </p>

                        <h1 className="mt-2 text-3xl font-extrabold text-gray-800">
                            My School Fees
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            View your invoices, payment records and outstanding balances.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => navigate("/students")}
                            className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                        >
                            ← Back to Dashboard
                        </button>

                        <button
                            type="button"
                            onClick={() => loadInvoices(true)}
                            disabled={refreshing}
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                        >
                            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
                            Refresh
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {statistics.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            {stat.title}
                                        </p>

                                        <h2 className="mt-3 text-3xl font-extrabold text-gray-800">
                                            {loading ? "..." : stat.value}
                                        </h2>
                                    </div>

                                    <div className={`rounded-xl p-4 ${stat.color}`}>
                                        <Icon size={25} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </section>

                {/* Currency summaries */}
                <section className="mb-8 grid gap-5 md:grid-cols-2">
                    {["USD", "ZIG"].map((currency) => (
                        <div
                            key={currency}
                            className="rounded-2xl bg-[#650d27] p-6 text-white shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-white/10 p-3">
                                    <Wallet size={23} />
                                </div>

                                <div>
                                    <p className="text-sm text-white/70">
                                        Outstanding balance
                                    </p>

                                    <h2 className="mt-1 text-2xl font-extrabold">
                                        {formatMoney(summary[currency]?.balance || 0, currency)}
                                    </h2>
                                </div>
                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-4">
                                <div>
                                    <p className="text-xs text-white/60">Total invoiced</p>
                                    <p className="mt-1 font-bold">
                                        {formatMoney(summary[currency]?.total || 0, currency)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-white/60">Total paid</p>
                                    <p className="mt-1 font-bold">
                                        {formatMoney(summary[currency]?.paid || 0, currency)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </section>

                {/* Invoice table */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-6">
                        <div>
                            <h2 className="font-bold text-gray-800">
                                My Invoices
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Your school fee invoices and payment status.
                            </p>
                        </div>

                        <Receipt size={25} className="text-[#790d29]" />
                    </div>

                    {loading ? (
                        <div className="p-10 text-center text-sm text-gray-500">
                            Loading your invoices...
                        </div>
                    ) : invoices.length === 0 ? (
                        <div className="flex flex-col items-center px-6 py-14 text-center">
                            <div className="rounded-full bg-gray-100 p-5 text-gray-400">
                                <FileText size={30} />
                            </div>

                            <h3 className="mt-4 font-bold text-gray-700">
                                No invoices available
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Your school fee invoices will appear here when issued.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1050px] text-left text-sm">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                    <tr>
                                        <th className="px-5 py-4">Invoice</th>
                                        <th className="px-5 py-4">Academic Year</th>
                                        <th className="px-5 py-4">Term</th>
                                        <th className="px-5 py-4">Total</th>
                                        <th className="px-5 py-4">Paid</th>
                                        <th className="px-5 py-4">Balance</th>
                                        <th className="px-5 py-4">Due Date</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {invoices.map((invoice) => (
                                        <tr key={invoice.id} className="hover:bg-gray-50">
                                            <td className="px-5 py-4 font-semibold text-gray-800">
                                                {invoice.invoiceNumber}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {invoice.academicYear}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {invoice.term?.replace("_", " ")}
                                            </td>

                                            <td className="px-5 py-4 font-semibold text-gray-800">
                                                {formatMoney(invoice.totalAmount, invoice.currency)}
                                            </td>

                                            <td className="px-5 py-4 text-green-700">
                                                {formatMoney(invoice.amountPaid, invoice.currency)}
                                            </td>

                                            <td className="px-5 py-4 font-semibold text-[#790d29]">
                                                {formatMoney(invoice.balance, invoice.currency)}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {formatDate(invoice.dueDate)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(invoice.status)}`}>
                                                    {invoice.status?.replace("_", " ")}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <button
                                                    type="button"
                                                    onClick={() => handleViewInvoice(invoice)}
                                                    className="inline-flex items-center gap-2 rounded-lg bg-[#650d27] px-3 py-2 text-xs font-semibold text-white hover:bg-[#790d29]"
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

                {/* Invoice details modal */}
                {selectedInvoice && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
                        onClick={() => setSelectedInvoice(null)}
                    >
                        <div
                            className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
                                <div>
                                    <h2 className="text-lg font-extrabold text-gray-800">
                                        Invoice Details
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {selectedInvoice.invoiceNumber}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedInvoice(null)}
                                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                                    aria-label="Close invoice details"
                                >
                                    <X size={22} />
                                </button>
                            </div>

                            <div className="p-6">
                                <div className="rounded-xl border-2 border-[#650d27] p-5 text-center">
                                    <h3 className="text-xl font-extrabold text-[#650d27]">
                                        DOMBOTOMBO GOVERNMENT PRIMARY SCHOOL
                                    </h3>

                                    <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-gray-500">
                                        Student Fee Invoice
                                    </p>

                                    <p className="mt-3 text-sm font-bold text-gray-800">
                                        {selectedInvoice.invoiceNumber}
                                    </p>
                                </div>

                                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                    {[
                                        ["Student Name", selectedInvoice.studentName],
                                        ["Registration Number", selectedInvoice.registrationNumber],
                                        ["Grade", selectedInvoice.grade],
                                        ["Academic Year", selectedInvoice.academicYear],
                                        ["Term", selectedInvoice.term?.replace("_", " ")],
                                        ["Issue Date", formatDate(selectedInvoice.issueDate)],
                                        ["Due Date", formatDate(selectedInvoice.dueDate)],
                                        ["Status", selectedInvoice.status?.replace("_", " ")],
                                    ].map(([label, value]) => (
                                        <div key={label}>
                                            <p className="text-xs text-gray-500">{label}</p>
                                            <p className="mt-1 font-semibold text-gray-800">
                                                {value || "Not available"}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-8">
                                    <h3 className="font-bold text-gray-800">
                                        Itemised Fee Breakdown
                                    </h3>

                                    <div className="mt-3 overflow-x-auto rounded-xl border border-gray-100">
                                        <table className="w-full min-w-[500px] text-left text-sm">
                                            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                                <tr>
                                                    <th className="px-4 py-3">Fee Item</th>
                                                    <th className="px-4 py-3">Description</th>
                                                    <th className="px-4 py-3 text-right">Amount</th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-gray-100">
                                                {(selectedInvoice.invoiceItems || []).map((item) => (
                                                    <tr key={item.id}>
                                                        <td className="px-4 py-3 font-medium text-gray-800">
                                                            {item.name}
                                                        </td>

                                                        <td className="px-4 py-3 text-gray-500">
                                                            {item.description || "-"}
                                                        </td>

                                                        <td className="px-4 py-3 text-right font-semibold text-gray-800">
                                                            {formatMoney(item.amount, selectedInvoice.currency)}
                                                        </td>
                                                    </tr>
                                                ))}

                                                {(!selectedInvoice.invoiceItems || selectedInvoice.invoiceItems.length === 0) && (
                                                    <tr>
                                                        <td colSpan="3" className="px-4 py-6 text-center text-gray-500">
                                                            No fee items available.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="ml-auto mt-6 max-w-sm space-y-3 rounded-xl bg-gray-50 p-5">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Total Amount</span>
                                        <strong>{formatMoney(selectedInvoice.totalAmount, selectedInvoice.currency)}</strong>
                                    </div>

                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Amount Paid</span>
                                        <strong className="text-green-700">
                                            {formatMoney(selectedInvoice.amountPaid, selectedInvoice.currency)}
                                        </strong>
                                    </div>

                                    <div className="flex justify-between border-t border-gray-200 pt-3">
                                        <span className="font-bold text-[#650d27]">
                                            Outstanding Balance
                                        </span>

                                        <strong className="text-lg text-[#650d27]">
                                            {formatMoney(selectedInvoice.balance, selectedInvoice.currency)}
                                        </strong>
                                    </div>
                                </div>

                                <div className="mt-8">
                                    <div className="flex items-center gap-2">
                                        <CreditCard size={21} className="text-[#790d29]" />

                                        <h3 className="font-bold text-gray-800">
                                            Payment History
                                        </h3>
                                    </div>

                                    {paymentsLoading && (
                                        <p className="mt-4 rounded-xl bg-gray-50 p-5 text-center text-sm text-gray-500">
                                            Loading payment history...
                                        </p>
                                    )}

                                    {paymentsError && (
                                        <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                                            {paymentsError}
                                        </p>
                                    )}

                                    {!paymentsLoading && !paymentsError && (
                                        <div className="mt-4 overflow-x-auto rounded-xl border border-gray-100">
                                            <table className="w-full min-w-[650px] text-left text-sm">
                                                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                                    <tr>
                                                        <th className="px-4 py-3">Payment Reference</th>
                                                        <th className="px-4 py-3">Receipt Number</th>
                                                        <th className="px-4 py-3">Payment Date</th>
                                                        <th className="px-4 py-3">Method</th>
                                                        <th className="px-4 py-3 text-right">Amount</th>
                                                    </tr>
                                                </thead>

                                                <tbody className="divide-y divide-gray-100">
                                                    {payments.map((payment) => (
                                                        <tr key={payment.id}>
                                                            <td className="px-4 py-3 font-medium text-gray-800">
                                                                {payment.paymentReference}
                                                            </td>

                                                            <td className="px-4 py-3 text-[#790d29]">
                                                                {payment.receiptNumber || "-"}
                                                            </td>

                                                            <td className="px-4 py-3 text-gray-600">
                                                                {formatDate(payment.paymentDate)}
                                                            </td>

                                                            <td className="px-4 py-3 text-gray-600">
                                                                {payment.paymentMethod?.replace("_", " ")}
                                                            </td>

                                                            <td className="px-4 py-3 text-right font-semibold text-gray-800">
                                                                {formatMoney(payment.amount, selectedInvoice.currency)}
                                                            </td>
                                                        </tr>
                                                    ))}

                                                    {payments.length === 0 && (
                                                        <tr>
                                                            <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                                                                No payments recorded for this invoice.
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedInvoice(null)}
                                        className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                    >
                                        Close
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handlePrintInvoice}
                                        disabled={paymentsLoading}
                                        className="inline-flex items-center gap-2 rounded-lg bg-[#650d27] px-5 py-3 text-sm font-semibold text-white hover:bg-[#790d29] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Printer size={17} />
                                        Print / Save PDF
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
