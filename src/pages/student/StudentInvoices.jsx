
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Wallet,
    FileText,
    CheckCircle,
    AlertCircle,
    Eye,
    Printer,
    RefreshCw,
    X,
    Receipt,
    CreditCard,
    ArrowLeft,
} from "lucide-react";

import {
    getMyInvoices,
    getMyPayments,
    getMyReceipts,
} from "../../services/financeService";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const extractList = (response) => {
    const data = response?.data ?? response;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.items)) return data.items;

    return [];
};

const formatMoney = (amount, currency = "USD") => {
    const value = Number(amount ?? 0);
    return `${currency} ${value.toFixed(2)}`;
};

const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(`${String(date).slice(0, 10)}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString();
};

const formatDateTime = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleString();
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
            return "bg-amber-100 text-amber-700";
        default:
            return "bg-gray-100 text-gray-600";
    }
};

const escapeHtml = (value) => {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;",
        };

        return entities[character];
    });
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function StudentInvoices() {
    const navigate = useNavigate();

    // Data
    const [invoices, setInvoices] = useState([]);
    const [payments, setPayments] = useState([]);
    const [receipts, setReceipts] = useState([]);
    const [allReceipts, setAllReceipts] = useState([]);

    // Loading and errors
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [paymentsLoading, setPaymentsLoading] = useState(false);
    const [paymentsError, setPaymentsError] = useState("");

    const [receiptsLoading, setReceiptsLoading] = useState(false);
    const [receiptsError, setReceiptsError] = useState("");

    // Selected records
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [selectedReceipt, setSelectedReceipt] = useState(null);

    // Fee payment statement
    const [showStatement, setShowStatement] = useState(false);
    const [statementPayments, setStatementPayments] = useState([]);
    const [statementReceipts, setStatementReceipts] = useState([]);
    const [statementLoading, setStatementLoading] = useState(false);
    const [statementError, setStatementError] = useState("");

    // --------------------------------------------------
    // LOAD STUDENT INVOICES AND RECEIPT COUNT
    // --------------------------------------------------

    const loadInvoices = async (showRefresh = false) => {
        try {
            if (showRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await getMyInvoices();
            setInvoices(extractList(response));

            // Load all receipts independently.
            // A receipt loading error should not prevent invoices from displaying.
            try {
                const receiptResponse = await getMyReceipts();
                setAllReceipts(extractList(receiptResponse));
            } catch (receiptErr) {
                console.error("Error loading student receipts:", receiptErr);
                setAllReceipts([]);
            }
        } catch (err) {
            console.error("Error loading student invoices:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your invoices. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadInvoices();
    }, []);

    // --------------------------------------------------
    // LOAD PAYMENTS AND RECEIPTS FOR AN INVOICE
    // --------------------------------------------------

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
            const paymentResponse = await getMyPayments();
            const allPayments = extractList(paymentResponse);

            setPayments(
                allPayments.filter(
                    (payment) =>
                        Number(payment.invoiceId) === Number(invoice.id)
                )
            );
        } catch (err) {
            console.error("Error loading payments:", err);

            setPaymentsError(
                err.response?.data?.message ||
                "Unable to load payment history."
            );
        } finally {
            setPaymentsLoading(false);
        }

        try {
            const receiptResponse = await getMyReceipts();
            const allInvoiceReceipts = extractList(receiptResponse);

            setReceipts(
                allInvoiceReceipts.filter(
                    (receipt) =>
                        Number(receipt.invoiceId) === Number(invoice.id)
                )
            );

            setAllReceipts(allInvoiceReceipts);
        } catch (err) {
            console.error("Error loading receipts:", err);

            setReceiptsError(
                err.response?.data?.message ||
                "Unable to load payment receipts."
            );
        } finally {
            setReceiptsLoading(false);
        }
    };

    // --------------------------------------------------
    // LOAD COMPLETE STUDENT FEE STATEMENT
    // --------------------------------------------------

    const handleViewStatement = async () => {
        try {
            setStatementLoading(true);
            setStatementError("");
            setShowStatement(true);

            const [paymentResponse, receiptResponse] = await Promise.all([
                getMyPayments(),
                getMyReceipts(),
            ]);

            setStatementPayments(extractList(paymentResponse));
            setStatementReceipts(extractList(receiptResponse));
            setAllReceipts(extractList(receiptResponse));
        } catch (err) {
            console.error("Error loading fee statement:", err);

            setStatementError(
                err.response?.data?.message ||
                "Unable to load your fee payment statement. Please try again."
            );
        } finally {
            setStatementLoading(false);
        }
    };

    // --------------------------------------------------
    // FINANCIAL SUMMARY
    // --------------------------------------------------

    const financialSummary = useMemo(() => {
        const summary = {};

        invoices.forEach((invoice) => {
            const currency = invoice.currency || "USD";

            if (!summary[currency]) {
                summary[currency] = {
                    total: 0,
                    paid: 0,
                    balance: 0,
                };
            }

            summary[currency].total += Number(invoice.totalAmount || 0);
            summary[currency].paid += Number(invoice.amountPaid || 0);
            summary[currency].balance += Number(invoice.balance || 0);
        });

        return summary;
    }, [invoices]);

    const outstandingInvoices = invoices.filter(
        (invoice) =>
            invoice.status === "UNPAID" ||
            invoice.status === "PARTIALLY_PAID" ||
            invoice.status === "OVERDUE"
    );

    const paidInvoices = invoices.filter(
        (invoice) => invoice.status === "PAID"
    );

    // --------------------------------------------------
    // PRINT INVOICE
    // --------------------------------------------------

    const handlePrintInvoice = (invoice) => {
        const invoicePayments = payments;

        const printWindow = window.open("", "_blank", "width=900,height=700");

        if (!printWindow) {
            alert("Please allow pop-ups to print your invoice.");
            return;
        }

        const itemRows = (invoice.invoiceItems || [])
            .map(
                (item) => `
                    <tr>
                        <td>${escapeHtml(item.name)}</td>
                        <td>${escapeHtml(item.description || "-")}</td>
                        <td class="right">
                            ${escapeHtml(formatMoney(item.amount, invoice.currency))}
                        </td>
                    </tr>
                `
            )
            .join("");

        const paymentRows = invoicePayments
            .map(
                (payment) => `
                    <tr>
                        <td>${escapeHtml(payment.paymentReference)}</td>
                        <td>${escapeHtml(formatDate(payment.paymentDate))}</td>
                        <td>${escapeHtml(payment.paymentMethod)}</td>
                        <td class="right">
                            ${escapeHtml(formatMoney(payment.amount, invoice.currency))}
                        </td>
                    </tr>
                `
            )
            .join("");

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Invoice ${escapeHtml(invoice.invoiceNumber)}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 35px; color: #333; }
                    .header { text-align: center; border-bottom: 3px solid #650d27; padding-bottom: 20px; margin-bottom: 25px; }
                    .header h1 { color: #650d27; margin-bottom: 5px; }
                    .section { margin-top: 25px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
                    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
                    th { background: #650d27; color: white; }
                    .right { text-align: right; }
                    .summary { margin-top: 25px; margin-left: auto; width: 300px; }
                    .summary p { display: flex; justify-content: space-between; }
                    .balance { color: #650d27; font-weight: bold; font-size: 18px; border-top: 2px solid #d5ad55; padding-top: 12px; }
                    .footer { margin-top: 45px; text-align: center; color: #777; font-size: 12px; }
                    @media print { body { padding: 10px; } }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Dombotombo Government Primary School</h1>
                    <p>STUDENT FEE INVOICE</p>
                    <h3>${escapeHtml(invoice.invoiceNumber)}</h3>
                </div>

                <div class="section">
                    <h3>Student Information</h3>
                    <p><strong>Student:</strong> ${escapeHtml(invoice.studentName)}</p>
                    <p><strong>Registration Number:</strong> ${escapeHtml(invoice.registrationNumber)}</p>
                    <p><strong>Grade:</strong> ${escapeHtml(invoice.grade)}</p>
                    <p><strong>Academic Year:</strong> ${escapeHtml(invoice.academicYear)}</p>
                    <p><strong>Term:</strong> ${escapeHtml(invoice.term)}</p>
                </div>

                <div class="section">
                    <h3>Fee Breakdown</h3>
                    <table>
                        <thead>
                            <tr><th>Fee Item</th><th>Description</th><th class="right">Amount</th></tr>
                        </thead>
                        <tbody>
                            ${itemRows || '<tr><td colspan="3">No fee items available.</td></tr>'}
                        </tbody>
                    </table>
                </div>

                <div class="summary">
                    <p><span>Total:</span><strong>${escapeHtml(formatMoney(invoice.totalAmount, invoice.currency))}</strong></p>
                    <p><span>Amount Paid:</span><strong>${escapeHtml(formatMoney(invoice.amountPaid, invoice.currency))}</strong></p>
                    <p class="balance"><span>Balance:</span><strong>${escapeHtml(formatMoney(invoice.balance, invoice.currency))}</strong></p>
                </div>

                <div class="section">
                    <h3>Payment History</h3>
                    <table>
                        <thead>
                            <tr><th>Reference</th><th>Date</th><th>Method</th><th class="right">Amount</th></tr>
                        </thead>
                        <tbody>
                            ${paymentRows || '<tr><td colspan="4">No payments recorded.</td></tr>'}
                        </tbody>
                    </table>
                </div>

                <div class="footer">
                    <p>Thank you for making your school fee payments.</p>
                    <p>Dombotombo Government Primary School</p>
                </div>

                <script>
                    window.onload = function() { window.print(); };
                </script>
            </body>
            </html>
        `);

        printWindow.document.close();
    };

    // --------------------------------------------------
    // PRINT RECEIPT
    // --------------------------------------------------

    const handlePrintReceipt = (receipt) => {
        const printWindow = window.open("", "_blank", "width=900,height=700");

        if (!printWindow) {
            alert("Please allow pop-ups to print your receipt.");
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Receipt ${escapeHtml(receipt.receiptNumber)}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 35px; color: #333; }
                    .header { text-align: center; border-bottom: 3px solid #650d27; padding-bottom: 20px; }
                    .header h1 { color: #650d27; }
                    .details { margin-top: 25px; }
                    .details p { padding: 7px 0; border-bottom: 1px solid #eee; }
                    .amount { background: #f8f4f5; border: 2px solid #d5ad55; padding: 20px; margin-top: 25px; text-align: center; }
                    .amount h2 { color: #650d27; font-size: 28px; }
                    .footer { margin-top: 45px; text-align: center; color: #777; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Dombotombo Government Primary School</h1>
                    <h2>OFFICIAL PAYMENT RECEIPT</h2>
                    <h3>${escapeHtml(receipt.receiptNumber)}</h3>
                </div>

                <div class="details">
                    <p><strong>Payment Reference:</strong> ${escapeHtml(receipt.paymentReference)}</p>
                    <p><strong>Invoice Number:</strong> ${escapeHtml(receipt.invoiceNumber)}</p>
                    <p><strong>Student:</strong> ${escapeHtml(receipt.studentName)}</p>
                    <p><strong>Registration Number:</strong> ${escapeHtml(receipt.registrationNumber)}</p>
                    <p><strong>Grade:</strong> ${escapeHtml(receipt.grade)}</p>
                    <p><strong>Academic Year:</strong> ${escapeHtml(receipt.academicYear)}</p>
                    <p><strong>Term:</strong> ${escapeHtml(receipt.term)}</p>
                    <p><strong>Payment Method:</strong> ${escapeHtml(receipt.paymentMethod)}</p>
                    <p><strong>Payment Date:</strong> ${escapeHtml(formatDate(receipt.paymentDate))}</p>
                    <p><strong>Issued At:</strong> ${escapeHtml(formatDateTime(receipt.issuedAt))}</p>
                    <p><strong>Received By:</strong> ${escapeHtml(receipt.receivedBy)}</p>
                    <p><strong>Description:</strong> ${escapeHtml(receipt.description || "-")}</p>
                </div>

                <div class="amount">
                    <p>AMOUNT RECEIVED</p>
                    <h2>${escapeHtml(formatMoney(receipt.amount, receipt.currency))}</h2>
                </div>

                <div class="details">
                    <p><strong>Previous Balance:</strong> ${escapeHtml(formatMoney(receipt.previousBalance, receipt.currency))}</p>
                    <p><strong>Remaining Balance:</strong> ${escapeHtml(formatMoney(receipt.remainingBalance, receipt.currency))}</p>
                </div>

                <div class="footer">
                    <p>Thank you for your payment.</p>
                    <p>Dombotombo Government Primary School</p>
                </div>

                <script>
                    window.onload = function() { window.print(); };
                </script>
            </body>
            </html>
        `);

        printWindow.document.close();
    };

    // --------------------------------------------------
    // PRINT STUDENT FEE STATEMENT
    // --------------------------------------------------

    const handlePrintStatement = () => {
        const printWindow = window.open("", "_blank", "width=1000,height=750");

        if (!printWindow) {
            alert("Please allow pop-ups to print your fee statement.");
            return;
        }

        const student = invoices[0] || {};

        const invoiceRows = invoices.map((invoice) => `
            <tr>
                <td>${escapeHtml(invoice.invoiceNumber)}</td>
                <td>${escapeHtml(invoice.academicYear)}</td>
                <td>${escapeHtml(invoice.term)}</td>
                <td>${escapeHtml(invoice.status)}</td>
                <td class="right">${escapeHtml(formatMoney(invoice.totalAmount, invoice.currency))}</td>
                <td class="right">${escapeHtml(formatMoney(invoice.amountPaid, invoice.currency))}</td>
                <td class="right">${escapeHtml(formatMoney(invoice.balance, invoice.currency))}</td>
            </tr>
        `).join("");

        const paymentRows = statementPayments.map((payment) => {
            const receipt = statementReceipts.find(
                (item) => Number(item.paymentId) === Number(payment.id)
            );

            return `
                <tr>
                    <td>${escapeHtml(payment.paymentReference)}</td>
                    <td>${escapeHtml(receipt?.receiptNumber || payment.receiptNumber || "-")}</td>
                    <td>${escapeHtml(payment.invoiceNumber || "-")}</td>
                    <td>${escapeHtml(formatDate(payment.paymentDate))}</td>
                    <td>${escapeHtml(payment.paymentMethod)}</td>
                    <td class="right">${escapeHtml(formatMoney(payment.amount, payment.currency || "USD"))}</td>
                </tr>
            `;
        }).join("");

        const summaryRows = Object.entries(financialSummary).map(
            ([currency, summary]) => `
                <tr>
                    <td>${escapeHtml(currency)}</td>
                    <td class="right">${escapeHtml(formatMoney(summary.total, currency))}</td>
                    <td class="right">${escapeHtml(formatMoney(summary.paid, currency))}</td>
                    <td class="right">${escapeHtml(formatMoney(summary.balance, currency))}</td>
                </tr>
            `
        ).join("");

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Student Fee Statement</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 30px; color: #333; }
                    .header { text-align: center; border-bottom: 3px solid #650d27; padding-bottom: 20px; }
                    .header h1 { color: #650d27; }
                    h3 { color: #650d27; margin-top: 30px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
                    th, td { border: 1px solid #ddd; padding: 9px; text-align: left; }
                    th { background: #650d27; color: white; }
                    .right { text-align: right; }
                    .footer { margin-top: 40px; text-align: center; color: #777; font-size: 12px; }
                    @media print { body { padding: 10px; } }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Dombotombo Government Primary School</h1>
                    <h2>STUDENT FEE PAYMENT STATEMENT</h2>
                    <p>Generated: ${escapeHtml(new Date().toLocaleString())}</p>
                </div>

                <h3>Student Information</h3>
                <p><strong>Student:</strong> ${escapeHtml(student.studentName || "-")}</p>
                <p><strong>Registration Number:</strong> ${escapeHtml(student.registrationNumber || "-")}</p>
                <p><strong>Grade:</strong> ${escapeHtml(student.grade || "-")}</p>

                <h3>Financial Summary</h3>
                <table>
                    <thead>
                        <tr><th>Currency</th><th>Total Fees</th><th>Total Paid</th><th>Outstanding</th></tr>
                    </thead>
                    <tbody>
                        ${summaryRows || '<tr><td colspan="4">No financial records.</td></tr>'}
                    </tbody>
                </table>

                <h3>Invoice History</h3>
                <table>
                    <thead>
                        <tr><th>Invoice</th><th>Year</th><th>Term</th><th>Status</th><th>Total</th><th>Paid</th><th>Balance</th></tr>
                    </thead>
                    <tbody>
                        ${invoiceRows || '<tr><td colspan="7">No invoices found.</td></tr>'}
                    </tbody>
                </table>

                <h3>Payment History</h3>
                <table>
                    <thead>
                        <tr><th>Payment Reference</th><th>Receipt Number</th><th>Invoice</th><th>Date</th><th>Method</th><th>Amount</th></tr>
                    </thead>
                    <tbody>
                        ${paymentRows || '<tr><td colspan="6">No payments recorded.</td></tr>'}
                    </tbody>
                </table>

                <div class="footer">
                    <p>This statement summarises the fee and payment records available in the school system.</p>
                    <p>Dombotombo Government Primary School</p>
                </div>

                <script>
                    window.onload = function() { window.print(); };
                </script>
            </body>
            </html>
        `);

        printWindow.document.close();
    };

    // --------------------------------------------------
    // LOADING SCREEN
    // --------------------------------------------------

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <RefreshCw
                        size={35}
                        className="mx-auto animate-spin text-[#650d27]"
                    />
                    <p className="mt-4 text-sm text-gray-500">
                        Loading your school fees...
                    </p>
                </div>
            </div>
        );
    }

    // --------------------------------------------------
    // PAGE
    // --------------------------------------------------

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

            {/* PAGE HEADER */}

            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <button
                        type="button"
                        onClick={() => navigate("/students")}
                        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#650d27]"
                    >
                        <ArrowLeft size={17} />
                        Back to Dashboard
                    </button>

                    <h1 className="text-2xl font-bold text-[#650d27] sm:text-3xl">
                        School Fees & Invoices
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        View your school fee invoices, payment history and receipts.
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={handleViewStatement}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#650d27] px-5 py-3 text-sm font-semibold text-[#650d27] transition hover:bg-rose-50"
                    >
                        <FileText size={17} />
                        Fee Statement
                    </button>

                    <button
                        type="button"
                        onClick={() => loadInvoices(true)}
                        disabled={refreshing}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650d27] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#790d29] disabled:opacity-60"
                    >
                        <RefreshCw
                            size={17}
                            className={refreshing ? "animate-spin" : ""}
                        />
                        {refreshing ? "Refreshing..." : "Refresh"}
                    </button>
                </div>
            </div>

            {/* ERROR */}

            {error && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={20} className="shrink-0" />
                    {error}
                </div>
            )}

            {/* SUMMARY CARDS */}

            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total Invoices</p>
                            <h2 className="mt-2 text-3xl font-bold text-gray-800">
                                {invoices.length}
                            </h2>
                        </div>
                        <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
                            <FileText size={23} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Outstanding Invoices</p>
                            <h2 className="mt-2 text-3xl font-bold text-amber-600">
                                {outstandingInvoices.length}
                            </h2>
                        </div>
                        <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                            <AlertCircle size={23} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Fully Paid Invoices</p>
                            <h2 className="mt-2 text-3xl font-bold text-green-600">
                                {paidInvoices.length}
                            </h2>
                        </div>
                        <div className="rounded-xl bg-green-50 p-3 text-green-600">
                            <CheckCircle size={23} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total Receipts</p>
                            <h2 className="mt-2 text-3xl font-bold text-[#650d27]">
                                {allReceipts.length}
                            </h2>
                        </div>
                        <div className="rounded-xl bg-rose-50 p-3 text-[#650d27]">
                            <Receipt size={23} />
                        </div>
                    </div>
                </div>
            </div>

            {/* FINANCIAL SUMMARY BY CURRENCY */}

            <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <h2 className="mb-5 text-lg font-bold text-gray-800">
                    Financial Summary
                </h2>

                {Object.keys(financialSummary).length === 0 ? (
                    <p className="text-sm text-gray-500">
                        No financial records available.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {Object.entries(financialSummary).map(([currency, summary]) => (
                            <div
                                key={currency}
                                className="rounded-xl border border-gray-100 bg-gray-50 p-4"
                            >
                                <h3 className="mb-4 font-bold text-[#650d27]">
                                    {currency} Summary
                                </h3>

                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">Total Invoiced</span>
                                        <strong>{formatMoney(summary.total, currency)}</strong>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">Total Paid</span>
                                        <strong className="text-green-600">
                                            {formatMoney(summary.paid, currency)}
                                        </strong>
                                    </div>

                                    <div className="flex justify-between gap-3 border-t border-gray-200 pt-3">
                                        <span className="font-semibold text-gray-700">
                                            Outstanding Balance
                                        </span>
                                        <strong className="text-[#650d27]">
                                            {formatMoney(summary.balance, currency)}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* PAYMENT INSTRUCTIONS */}

            <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-rose-50 p-3 text-[#650d27]">
                        <CreditCard size={23} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-[#650d27]">
                            School Fee Payment Instructions
                        </h2>
                        <p className="text-sm text-gray-500">
                            Important information about paying your school fees.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                        <div className="mb-3 flex items-center gap-2">
                            <Wallet size={20} className="text-[#650d27]" />
                            <h3 className="font-semibold text-gray-800">Cash Payment</h3>
                        </div>
                        <p className="text-sm leading-6 text-gray-600">
                            Visit the school finance office to make your cash payment.
                            Always request an official payment receipt.
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                        <div className="mb-3 flex items-center gap-2">
                            <CreditCard size={20} className="text-[#650d27]" />
                            <h3 className="font-semibold text-gray-800">Bank Transfer</h3>
                        </div>
                        <p className="text-sm leading-6 text-gray-600">
                            Contact the school finance office for verified bank account
                            details before making a transfer. Keep your proof of payment.
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                        <div className="mb-3 flex items-center gap-2">
                            <Receipt size={20} className="text-[#650d27]" />
                            <h3 className="font-semibold text-gray-800">Mobile Money</h3>
                        </div>
                        <p className="text-sm leading-6 text-gray-600">
                            Contact the school finance office for the approved mobile
                            money payment details. Keep your transaction confirmation.
                        </p>
                    </div>
                </div>

                <div className="mt-5 rounded-xl border border-[#d5ad55]/40 bg-[#faf7f0] p-4">
                    <div className="flex items-start gap-3">
                        <AlertCircle
                            size={20}
                            className="mt-0.5 shrink-0 text-[#650d27]"
                        />
                        <div>
                            <h3 className="font-semibold text-[#650d27]">
                                Important Payment Notice
                            </h3>
                            <p className="mt-1 text-sm leading-6 text-gray-600">
                                Always provide your student registration number and
                                invoice number when making a payment. Keep your proof
                                of payment and request an official school receipt.
                                Your payment balance will be updated after the school
                                finance office records your payment.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* MAIN INVOICE TABLE */}

            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-bold text-gray-800">My Invoices</h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Your school fee invoices and outstanding balances.
                        </p>
                    </div>

                    <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-[#650d27]">
                        {invoices.length} invoice(s)
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px] text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                            <tr>
                                <th className="px-5 py-4">Invoice</th>
                                <th className="px-5 py-4">Academic Year</th>
                                <th className="px-5 py-4">Term</th>
                                <th className="px-5 py-4 text-right">Total</th>
                                <th className="px-5 py-4 text-right">Paid</th>
                                <th className="px-5 py-4 text-right">Balance</th>
                                <th className="px-5 py-4">Due Date</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-center">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {invoices.map((invoice) => (
                                <tr
                                    key={invoice.id}
                                    className="transition hover:bg-gray-50"
                                >
                                    <td className="px-5 py-4 font-semibold text-[#650d27]">
                                        {invoice.invoiceNumber}
                                    </td>
                                    <td className="px-5 py-4 text-gray-600">
                                        {invoice.academicYear}
                                    </td>
                                    <td className="px-5 py-4 text-gray-600">
                                        {invoice.term?.replace("_", " ")}
                                    </td>
                                    <td className="px-5 py-4 text-right font-medium">
                                        {formatMoney(invoice.totalAmount, invoice.currency)}
                                    </td>
                                    <td className="px-5 py-4 text-right font-medium text-green-600">
                                        {formatMoney(invoice.amountPaid, invoice.currency)}
                                    </td>
                                    <td className="px-5 py-4 text-right font-semibold text-[#650d27]">
                                        {formatMoney(invoice.balance, invoice.currency)}
                                    </td>
                                    <td className="px-5 py-4 text-gray-600">
                                        {formatDate(invoice.dueDate)}
                                    </td>
                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(invoice.status)}`}
                                        >
                                            {invoice.status?.replaceAll("_", " ")}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-center">
                                        <button
                                            type="button"
                                            onClick={() => handleViewInvoice(invoice)}
                                            className="inline-flex items-center gap-2 rounded-lg bg-[#650d27] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#790d29]"
                                        >
                                            <Eye size={14} />
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {invoices.length === 0 && (
                                <tr>
                                    <td colSpan="9" className="px-5 py-12 text-center">
                                        <Wallet
                                            size={35}
                                            className="mx-auto mb-3 text-gray-300"
                                        />
                                        <p className="font-semibold text-gray-600">
                                            No invoices found
                                        </p>
                                        <p className="mt-1 text-sm text-gray-400">
                                            Your school fee invoices will appear here.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* INVOICE DETAILS MODAL */}

            {selectedInvoice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
                    <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white p-5">
                            <div>
                                <h2 className="text-lg font-bold text-[#650d27] sm:text-xl">
                                    Invoice Details
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    {selectedInvoice.invoiceNumber}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedInvoice(null);
                                    setSelectedReceipt(null);
                                }}
                                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-red-600"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div className="space-y-7 p-5 sm:p-7">
                            {/* Student and invoice information */}

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div className="rounded-xl bg-gray-50 p-5">
                                    <h3 className="mb-4 font-bold text-[#650d27]">
                                        Student Information
                                    </h3>
                                    <div className="space-y-3 text-sm">
                                        <p>
                                            <span className="text-gray-500">Student Name:</span>
                                            <strong className="ml-2 text-gray-800">
                                                {selectedInvoice.studentName}
                                            </strong>
                                        </p>
                                        <p>
                                            <span className="text-gray-500">Registration Number:</span>
                                            <strong className="ml-2 text-gray-800">
                                                {selectedInvoice.registrationNumber}
                                            </strong>
                                        </p>
                                        <p>
                                            <span className="text-gray-500">Grade:</span>
                                            <strong className="ml-2 text-gray-800">
                                                {selectedInvoice.grade}
                                            </strong>
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-xl bg-gray-50 p-5">
                                    <h3 className="mb-4 font-bold text-[#650d27]">
                                        Invoice Information
                                    </h3>
                                    <div className="space-y-3 text-sm">
                                        <p>
                                            <span className="text-gray-500">Academic Year:</span>
                                            <strong className="ml-2 text-gray-800">
                                                {selectedInvoice.academicYear}
                                            </strong>
                                        </p>
                                        <p>
                                            <span className="text-gray-500">Term:</span>
                                            <strong className="ml-2 text-gray-800">
                                                {selectedInvoice.term?.replace("_", " ")}
                                            </strong>
                                        </p>
                                        <p>
                                            <span className="text-gray-500">Issue Date:</span>
                                            <strong className="ml-2 text-gray-800">
                                                {formatDate(selectedInvoice.issueDate)}
                                            </strong>
                                        </p>
                                        <p>
                                            <span className="text-gray-500">Due Date:</span>
                                            <strong className="ml-2 text-gray-800">
                                                {formatDate(selectedInvoice.dueDate)}
                                            </strong>
                                        </p>
                                        <p>
                                            <span className="text-gray-500">Status:</span>
                                            <span
                                                className={`ml-2 inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusStyle(selectedInvoice.status)}`}
                                            >
                                                {selectedInvoice.status?.replaceAll("_", " ")}
                                            </span>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Itemised fee breakdown */}

                            <div>
                                <h3 className="mb-4 font-bold text-gray-800">
                                    Itemised Fee Breakdown
                                </h3>
                                <div className="overflow-x-auto rounded-xl border border-gray-100">
                                    <table className="w-full min-w-[500px] text-left text-sm">
                                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                            <tr>
                                                <th className="px-4 py-3">Fee Item</th>
                                                <th className="px-4 py-3">Description</th>
                                                <th className="px-4 py-3 text-right">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {(selectedInvoice.invoiceItems || []).map((item, index) => (
                                                <tr key={item.id ?? index}>
                                                    <td className="px-4 py-3 font-medium text-gray-800">
                                                        {item.name}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-500">
                                                        {item.description || "-"}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-semibold">
                                                        {formatMoney(item.amount, selectedInvoice.currency)}
                                                    </td>
                                                </tr>
                                            ))}

                                            {(selectedInvoice.invoiceItems || []).length === 0 && (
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

                            {/* Invoice financial summary */}

                            <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                                <div className="ml-auto max-w-sm space-y-3 text-sm">
                                    <div className="flex justify-between gap-4">
                                        <span className="text-gray-500">Total Amount</span>
                                        <strong>
                                            {formatMoney(selectedInvoice.totalAmount, selectedInvoice.currency)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <span className="text-gray-500">Amount Paid</span>
                                        <strong className="text-green-600">
                                            {formatMoney(selectedInvoice.amountPaid, selectedInvoice.currency)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between gap-4 border-t border-gray-200 pt-3">
                                        <span className="font-bold text-gray-700">
                                            Outstanding Balance
                                        </span>
                                        <strong className="text-lg text-[#650d27]">
                                            {formatMoney(selectedInvoice.balance, selectedInvoice.currency)}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            {/* PAYMENT HISTORY */}

                            <div>
                                <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                    <div>
                                        <h3 className="font-bold text-gray-800">Payment History</h3>
                                        <p className="mt-1 text-xs text-gray-500">
                                            Payments and their associated receipts.
                                        </p>
                                    </div>
                                    <span className="text-xs font-medium text-gray-500">
                                        {payments.length} payment(s)
                                    </span>
                                </div>

                                {paymentsLoading && (
                                    <div className="flex items-center gap-2 py-5 text-sm text-gray-500">
                                        <RefreshCw size={16} className="animate-spin" />
                                        Loading payment history...
                                    </div>
                                )}

                                {paymentsError && (
                                    <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                        {paymentsError}
                                    </div>
                                )}

                                {!paymentsLoading && !paymentsError && (
                                    <div className="overflow-x-auto rounded-xl border border-gray-100">
                                        <table className="w-full min-w-[850px] text-left text-sm">
                                            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                                <tr>
                                                    <th className="px-4 py-3">Payment Reference</th>
                                                    <th className="px-4 py-3">Receipt Number</th>
                                                    <th className="px-4 py-3">Payment Date</th>
                                                    <th className="px-4 py-3">Method</th>
                                                    <th className="px-4 py-3 text-right">Amount</th>
                                                    <th className="px-4 py-3 text-center">Receipt</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {payments.map((payment) => {
                                                    const paymentReceipt = receipts.find(
                                                        (receipt) =>
                                                            Number(receipt.paymentId) === Number(payment.id)
                                                    );

                                                    return (
                                                        <tr key={payment.id}>
                                                            <td className="px-4 py-3 font-medium text-gray-800">
                                                                {payment.paymentReference}
                                                            </td>
                                                            <td className="px-4 py-3 text-[#790d29]">
                                                                {paymentReceipt?.receiptNumber || payment.receiptNumber || "-"}
                                                            </td>
                                                            <td className="px-4 py-3 text-gray-600">
                                                                {formatDate(payment.paymentDate)}
                                                            </td>
                                                            <td className="px-4 py-3 text-gray-600">
                                                                {payment.paymentMethod?.replaceAll("_", " ")}
                                                            </td>
                                                            <td className="px-4 py-3 text-right font-semibold text-gray-800">
                                                                {formatMoney(payment.amount, selectedInvoice.currency)}
                                                            </td>
                                                            <td className="px-4 py-3 text-center">
                                                                {paymentReceipt ? (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setSelectedReceipt(paymentReceipt)}
                                                                        className="inline-flex items-center gap-2 rounded-lg bg-[#650d27] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#790d29]"
                                                                    >
                                                                        <Receipt size={14} />
                                                                        View Receipt
                                                                    </button>
                                                                ) : (
                                                                    <span className="text-xs text-gray-400">
                                                                        Not available
                                                                    </span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}

                                                {payments.length === 0 && (
                                                    <tr>
                                                        <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                                                            No payments recorded for this invoice.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {receiptsLoading && (
                                    <p className="mt-3 text-sm text-gray-500">
                                        Loading payment receipts...
                                    </p>
                                )}

                                {receiptsError && (
                                    <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                        {receiptsError}
                                    </p>
                                )}
                            </div>

                            {/* INVOICE ACTIONS */}

                            <div className="flex flex-col justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => handlePrintInvoice(selectedInvoice)}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650d27] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#790d29]"
                                >
                                    <Printer size={17} />
                                    Print / Save Invoice PDF
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSelectedInvoice(null)}
                                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* RECEIPT DETAILS MODAL */}

            {selectedReceipt && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-3 sm:p-5">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-gray-100 p-5">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-rose-50 p-3 text-[#650d27]">
                                    <Receipt size={23} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-[#650d27]">
                                        Payment Receipt
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-500">
                                        {selectedReceipt.receiptNumber}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedReceipt(null)}
                                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-red-600"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div className="space-y-6 p-5 sm:p-7">
                            {/* Amount received */}

                            <div className="rounded-2xl border border-[#d5ad55]/50 bg-[#faf7f0] p-6 text-center">
                                <p className="text-sm font-medium text-gray-500">
                                    Amount Received
                                </p>
                                <h3 className="mt-2 text-3xl font-bold text-[#650d27]">
                                    {formatMoney(selectedReceipt.amount, selectedReceipt.currency)}
                                </h3>
                                <span className="mt-3 inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                    Payment Recorded
                                </span>
                            </div>

                            {/* Receipt details */}

                            <div>
                                <h3 className="mb-4 font-bold text-gray-800">
                                    Receipt Information
                                </h3>
                                <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                                    <div>
                                        <p className="text-gray-500">Receipt Number</p>
                                        <p className="mt-1 font-semibold text-[#650d27]">
                                            {selectedReceipt.receiptNumber}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Payment Reference</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedReceipt.paymentReference}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Invoice Number</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedReceipt.invoiceNumber}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Payment Method</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedReceipt.paymentMethod?.replaceAll("_", " ")}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Payment Date</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {formatDate(selectedReceipt.paymentDate)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Issued At</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {formatDateTime(selectedReceipt.issuedAt)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Student information */}

                            <div className="rounded-xl bg-gray-50 p-5">
                                <h3 className="mb-4 font-bold text-gray-800">
                                    Student Information
                                </h3>
                                <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                                    <div>
                                        <p className="text-gray-500">Student Name</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedReceipt.studentName}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Registration Number</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedReceipt.registrationNumber}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Grade</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedReceipt.grade}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Academic Year</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedReceipt.academicYear}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Term</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedReceipt.term?.replace("_", " ")}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Received By</p>
                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedReceipt.receivedBy || "-"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Balance information */}

                            <div>
                                <h3 className="mb-4 font-bold text-gray-800">
                                    Balance Information
                                </h3>
                                <div className="space-y-3 rounded-xl border border-gray-100 p-5 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">Previous Balance</span>
                                        <strong>
                                            {formatMoney(selectedReceipt.previousBalance, selectedReceipt.currency)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between gap-3 border-t border-gray-100 pt-3">
                                        <span className="font-semibold text-gray-700">
                                            Remaining Balance
                                        </span>
                                        <strong className="text-lg text-[#650d27]">
                                            {formatMoney(selectedReceipt.remainingBalance, selectedReceipt.currency)}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}

                            {selectedReceipt.description && (
                                <div>
                                    <h3 className="mb-2 font-bold text-gray-800">
                                        Description
                                    </h3>
                                    <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                                        {selectedReceipt.description}
                                    </p>
                                </div>
                            )}

                            {/* Receipt actions */}

                            <div className="flex flex-col justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => handlePrintReceipt(selectedReceipt)}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650d27] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#790d29]"
                                >
                                    <Printer size={17} />
                                    Print / Save Receipt PDF
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSelectedReceipt(null)}
                                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* STUDENT FEE STATEMENT MODAL */}

            {showStatement && (
                <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/50 p-3 sm:p-5">
                    <div className="max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white p-5">
                            <div>
                                <h2 className="text-lg font-bold text-[#650d27] sm:text-xl">
                                    Student Fee Payment Statement
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Complete overview of your school fee records.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowStatement(false)}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div className="space-y-7 p-5 sm:p-7">
                            {statementLoading && (
                                <div className="flex items-center gap-2 py-8 text-sm text-gray-500">
                                    <RefreshCw size={18} className="animate-spin" />
                                    Loading your complete fee statement...
                                </div>
                            )}

                            {statementError && (
                                <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                                    {statementError}
                                </div>
                            )}

                            {!statementLoading && !statementError && (
                                <>
                                    {/* Student information */}

                                    <div className="rounded-xl bg-gray-50 p-5">
                                        <h3 className="mb-4 font-bold text-[#650d27]">
                                            Student Information
                                        </h3>
                                        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
                                            <div>
                                                <p className="text-gray-500">Student Name</p>
                                                <p className="mt-1 font-semibold text-gray-800">
                                                    {invoices[0]?.studentName || "-"}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Registration Number</p>
                                                <p className="mt-1 font-semibold text-gray-800">
                                                    {invoices[0]?.registrationNumber || "-"}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Grade</p>
                                                <p className="mt-1 font-semibold text-gray-800">
                                                    {invoices[0]?.grade || "-"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Financial summary */}

                                    <div>
                                        <h3 className="mb-4 font-bold text-gray-800">
                                            Financial Summary
                                        </h3>
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            {Object.entries(financialSummary).map(([currency, summary]) => (
                                                <div
                                                    key={currency}
                                                    className="rounded-xl border border-gray-100 p-5"
                                                >
                                                    <h4 className="mb-4 font-bold text-[#650d27]">
                                                        {currency}
                                                    </h4>
                                                    <div className="space-y-3 text-sm">
                                                        <div className="flex justify-between gap-3">
                                                            <span className="text-gray-500">Total Fees</span>
                                                            <strong>{formatMoney(summary.total, currency)}</strong>
                                                        </div>
                                                        <div className="flex justify-between gap-3">
                                                            <span className="text-gray-500">Total Paid</span>
                                                            <strong className="text-green-600">
                                                                {formatMoney(summary.paid, currency)}
                                                            </strong>
                                                        </div>
                                                        <div className="flex justify-between gap-3 border-t border-gray-100 pt-3">
                                                            <span className="font-semibold">Outstanding</span>
                                                            <strong className="text-[#650d27]">
                                                                {formatMoney(summary.balance, currency)}
                                                            </strong>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}

                                            {Object.keys(financialSummary).length === 0 && (
                                                <p className="text-sm text-gray-500">
                                                    No financial records available.
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Invoice history */}

                                    <div>
                                        <h3 className="mb-4 font-bold text-gray-800">
                                            Invoice History
                                        </h3>
                                        <div className="overflow-x-auto rounded-xl border border-gray-100">
                                            <table className="w-full min-w-[850px] text-left text-sm">
                                                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                                    <tr>
                                                        <th className="px-4 py-3">Invoice</th>
                                                        <th className="px-4 py-3">Year</th>
                                                        <th className="px-4 py-3">Term</th>
                                                        <th className="px-4 py-3">Status</th>
                                                        <th className="px-4 py-3 text-right">Total</th>
                                                        <th className="px-4 py-3 text-right">Paid</th>
                                                        <th className="px-4 py-3 text-right">Balance</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100">
                                                    {invoices.map((invoice) => (
                                                        <tr key={invoice.id}>
                                                            <td className="px-4 py-3 font-medium text-[#650d27]">
                                                                {invoice.invoiceNumber}
                                                            </td>
                                                            <td className="px-4 py-3">{invoice.academicYear}</td>
                                                            <td className="px-4 py-3">
                                                                {invoice.term?.replace("_", " ")}
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <span className={`rounded-full px-2 py-1 text-xs font-semibold ${getStatusStyle(invoice.status)}`}>
                                                                    {invoice.status?.replaceAll("_", " ")}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 text-right">
                                                                {formatMoney(invoice.totalAmount, invoice.currency)}
                                                            </td>
                                                            <td className="px-4 py-3 text-right text-green-600">
                                                                {formatMoney(invoice.amountPaid, invoice.currency)}
                                                            </td>
                                                            <td className="px-4 py-3 text-right font-semibold text-[#650d27]">
                                                                {formatMoney(invoice.balance, invoice.currency)}
                                                            </td>
                                                        </tr>
                                                    ))}

                                                    {invoices.length === 0 && (
                                                        <tr>
                                                            <td colSpan="7" className="px-4 py-6 text-center text-gray-500">
                                                                No invoices found.
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* Payment history */}

                                    <div>
                                        <h3 className="mb-4 font-bold text-gray-800">
                                            Payment History
                                        </h3>
                                        <div className="overflow-x-auto rounded-xl border border-gray-100">
                                            <table className="w-full min-w-[850px] text-left text-sm">
                                                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                                    <tr>
                                                        <th className="px-4 py-3">Payment Reference</th>
                                                        <th className="px-4 py-3">Receipt Number</th>
                                                        <th className="px-4 py-3">Invoice</th>
                                                        <th className="px-4 py-3">Date</th>
                                                        <th className="px-4 py-3">Method</th>
                                                        <th className="px-4 py-3 text-right">Amount</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100">
                                                    {statementPayments.map((payment) => {
                                                        const receipt = statementReceipts.find(
                                                            (item) =>
                                                                Number(item.paymentId) === Number(payment.id)
                                                        );

                                                        return (
                                                            <tr key={payment.id}>
                                                                <td className="px-4 py-3 font-medium">
                                                                    {payment.paymentReference}
                                                                </td>
                                                                <td className="px-4 py-3 text-[#650d27]">
                                                                    {receipt?.receiptNumber || payment.receiptNumber || "-"}
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    {payment.invoiceNumber ||
                                                                        invoices.find(
                                                                            (invoice) =>
                                                                                Number(invoice.id) === Number(payment.invoiceId)
                                                                        )?.invoiceNumber ||
                                                                        "-"}
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    {formatDate(payment.paymentDate)}
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    {payment.paymentMethod?.replaceAll("_", " ")}
                                                                </td>
                                                                <td className="px-4 py-3 text-right font-semibold">
                                                                    {formatMoney(payment.amount, payment.currency || "USD")}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}

                                                    {statementPayments.length === 0 && (
                                                        <tr>
                                                            <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                                                                No payments recorded.
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* Statement actions */}

                                    <div className="flex flex-col justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                                        <button
                                            type="button"
                                            onClick={handlePrintStatement}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650d27] px-5 py-3 text-sm font-semibold text-white hover:bg-[#790d29]"
                                        >
                                            <Printer size={17} />
                                            Print / Save Statement PDF
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setShowStatement(false)}
                                            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
