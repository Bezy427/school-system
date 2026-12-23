
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
    Wallet,
    Receipt,
    CreditCard,
    FileText,
    RefreshCw,
    ArrowLeft,
    TrendingUp,
    AlertCircle,
} from "lucide-react";

import {
    getAllInvoices,
    getAllPayments,
} from "../../services/financeService";

const cardClass =
    "rounded-xl border border-[#eee9eb] bg-white shadow-sm";

const formatMoney = (amount, currency) =>
    new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(amount || 0)) + ` ${currency}`;

export default function FinanceDashboard() {
    const [invoices, setInvoices] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState([]);

    async function loadFinanceData() {
        setLoading(true);
        setErrors([]);

        const results = await Promise.allSettled([
            getAllInvoices(),
            getAllPayments(),
        ]);

        const newErrors = [];

        if (results[0].status === "fulfilled") {
            setInvoices(results[0].value.data || []);
        } else {
            setInvoices([]);
            newErrors.push("Unable to load invoices.");
        }

        if (results[1].status === "fulfilled") {
            setPayments(results[1].value.data || []);
        } else {
            setPayments([]);
            newErrors.push("Unable to load payments.");
        }

        setErrors(newErrors);
        setLoading(false);
    }

    useEffect(() => {
        loadFinanceData();
    }, []);

    const currencies = ["USD", "ZIG"];

    const totals = currencies.map((currency) => {
        const currencyInvoices = invoices.filter(
            (invoice) => invoice.currency === currency
        );

        const currencyPayments = payments.filter(
            (payment) => payment.currency === currency
        );

        return {
            currency,
            invoiced: currencyInvoices.reduce(
                (sum, invoice) => sum + Number(invoice.totalAmount || 0),
                0
            ),
            collected: currencyPayments.reduce(
                (sum, payment) => sum + Number(payment.amount || 0),
                0
            ),
            outstanding: currencyInvoices.reduce(
                (sum, invoice) => sum + Number(invoice.balance || 0),
                0
            ),
        };
    });

    const stats = [
        {
            title: "Total Invoices",
            value: invoices.length,
            icon: FileText,
            color: "bg-[#f7e9ed] text-[#650d27]",
        },
        {
            title: "Total Payments",
            value: payments.length,
            icon: CreditCard,
            color: "bg-[#fbf3df] text-[#a77a1d]",
        },
        {
            title: "Outstanding Invoices",
            value: invoices.filter(
                (invoice) => Number(invoice.balance || 0) > 0
            ).length,
            icon: Wallet,
            color: "bg-[#f7e9ed] text-[#650d27]",
        },
        {
            title: "Fully Paid Invoices",
            value: invoices.filter(
                (invoice) => invoice.status === "PAID"
            ).length,
            icon: Receipt,
            color: "bg-[#e8f4ed] text-[#368357]",
        },
    ];

    return (
        <div className="min-h-screen bg-[#f6f6f8] p-5 text-[#29232a] md:p-8">
            <div className="mx-auto max-w-[1500px] space-y-7">

                
                <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <NavLink
                            to="/admin"
                            className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[#790d29] hover:underline"
                        >
                            <ArrowLeft size={17} />
                            Back to Admin Dashboard
                        </NavLink>

                        <h1 className="text-2xl font-extrabold text-[#650d27] md:text-3xl">
                            Finance & Payments
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Manage school fees, invoices, payments and receipts.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <NavLink
                            to="/admin/fee-structures"
                            className="inline-flex items-center justify-center rounded-xl border border-[#650d27] bg-white px-5 py-3 text-sm font-bold text-[#650d27] hover:bg-[#f7e9ed]"
                        >
                            Manage Fee Structures
                        </NavLink>

                        <NavLink
                            to="/admin/invoices"
                            className="inline-flex items-center justify-center rounded-xl border border-[#650d27] bg-white px-5 py-3 text-sm font-bold text-[#650d27] hover:bg-[#f7e9ed]"
                        >
                            Manage Invoices
                        </NavLink>

                        <button
                            onClick={loadFinanceData}
                            disabled={loading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650d27] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#790d29] disabled:opacity-60"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh Data
                        </button>
                    </div>
                </header>


                {errors.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="mt-0.5 text-amber-700" size={20} />
                            <div>
                                <p className="text-sm font-bold text-amber-800">
                                    Some finance data could not be loaded.
                                </p>
                                {errors.map((error) => (
                                    <p key={error} className="mt-1 text-xs text-amber-700">
                                        {error}
                                    </p>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div key={stat.title} className={`${cardClass} p-5`}>
                                <div className="flex items-center justify-between">
                                    <div className={`grid h-12 w-12 place-items-center rounded-xl ${stat.color}`}>
                                        <Icon size={22} />
                                    </div>
                                    <TrendingUp size={19} className="text-gray-300" />
                                </div>

                                <p className="mt-5 text-xs font-semibold text-gray-500">
                                    {stat.title}
                                </p>

                                <h2 className="mt-2 text-3xl font-extrabold text-[#29232a]">
                                    {loading ? "..." : stat.value}
                                </h2>
                            </div>
                        );
                    })}
                </section>

                <section>
                    <div className="mb-5">
                        <h2 className="text-lg font-extrabold text-gray-800">
                            Financial Summary
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Collections and outstanding balances by currency.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                        {totals.map((total) => (
                            <div key={total.currency} className={`${cardClass} p-6`}>
                                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                                    <div>
                                        <h3 className="text-lg font-extrabold text-[#650d27]">
                                            {total.currency}
                                        </h3>
                                        <p className="text-xs text-gray-500">
                                            {total.currency === "USD"
                                                ? "United States Dollar"
                                                : "Zimbabwe Gold"}
                                        </p>
                                    </div>
                                    <Wallet size={25} className="text-[#d5ad55]" />
                                </div>

                                <div className="mt-5 space-y-5">
                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Total Invoiced
                                        </p>
                                        <p className="mt-1 text-2xl font-extrabold text-gray-800">
                                            {loading ? "..." : formatMoney(total.invoiced, total.currency)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Total Collected
                                        </p>
                                        <p className="mt-1 text-2xl font-extrabold text-green-700">
                                            {loading ? "..." : formatMoney(total.collected, total.currency)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Outstanding Balance
                                        </p>
                                        <p className="mt-1 text-2xl font-extrabold text-[#790d29]">
                                            {loading ? "..." : formatMoney(total.outstanding, total.currency)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className={`${cardClass} overflow-hidden`}>
                    <div className="border-b border-gray-100 p-5">
                        <h2 className="font-extrabold text-gray-800">
                            Recent Payments
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Latest recorded school fee payments.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left text-sm">
                            <thead className="bg-[#faf8f9] text-xs text-gray-500">
                                <tr>
                                    <th className="px-5 py-4">Reference</th>
                                    <th className="px-5 py-4">Student</th>
                                    <th className="px-5 py-4">Date</th>
                                    <th className="px-5 py-4">Method</th>
                                    <th className="px-5 py-4">Amount</th>
                                    <th className="px-5 py-4">Currency</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="px-5 py-10 text-center text-gray-400">
                                            Loading payments...
                                        </td>
                                    </tr>
                                ) : payments.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-5 py-10 text-center text-gray-400">
                                            No payments recorded yet.
                                        </td>
                                    </tr>
                                ) : (
                                    [...payments]
                                        .sort((a, b) =>
                                            new Date(b.recordedAt || b.paymentDate) -
                                            new Date(a.recordedAt || a.paymentDate)
                                        )
                                        .slice(0, 8)
                                        .map((payment) => (
                                            <tr key={payment.id} className="hover:bg-[#fcfafb]">
                                                <td className="px-5 py-4 font-semibold text-[#790d29]">
                                                    {payment.paymentReference}
                                                </td>
                                                <td className="px-5 py-4 font-medium text-gray-700">
                                                    {payment.studentName}
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">
                                                    {payment.paymentDate}
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">
                                                    {payment.paymentMethod?.replace("_", " ")}
                                                </td>
                                                <td className="px-5 py-4 font-bold text-gray-800">
                                                    {formatMoney(payment.amount, payment.currency)}
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">
                                                    {payment.currency}
                                                </td>
                                            </tr>
                                        ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <footer className="border-t border-[#ece9eb] pt-5 text-center text-[11px] text-gray-400">
                    © {new Date().getFullYear()} Dombotombo Government Primary School.
                    All rights reserved.
                </footer>
            </div>
        </div>
    );
}
