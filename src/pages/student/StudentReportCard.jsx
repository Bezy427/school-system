
import { Printer, GraduationCap } from "lucide-react";

export default function StudentReportCard({
    profile,
    results = [],
    selectedYear = "ALL",
}) {
    const gradedResults = results.filter((result) => {
        const marks = Number(result.marks);
        return (
            result.marks !== null &&
            result.marks !== undefined &&
            result.marks !== "" &&
            Number.isFinite(marks) &&
            marks >= 0 &&
            marks <= 100
        );
    });

    const average = gradedResults.length
        ? (
            gradedResults.reduce(
                (sum, result) => sum + Number(result.marks),
                0
            ) / gradedResults.length
        ).toFixed(1)
        : "N/A";

    const reportYear =
        selectedYear === "ALL"
            ? [...new Set(results.map((r) => r.academicYear).filter(Boolean))]
                .sort((a, b) => Number(b) - Number(a))
                .join(", ") || "Not available"
            : selectedYear;

    const formatDate = (value) => {
        if (!value) return "Not available";

        const date = new Date(`${value}T00:00:00`);

        return Number.isNaN(date.getTime())
            ? "Not available"
            : date.toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
            });
    };

    return (
        <section className="mb-8">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">
                        Student Report Card
                    </h3>
                    <p className="text-sm text-gray-500">
                        Generate a printable copy of your academic performance.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#650d27] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#790d29]"
                >
                    <Printer size={17} />
                    Print Report Card
                </button>
            </div>

            <div
                id="student-report-card"
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9"
            >
                <div className="border-b-4 border-[#d5ad55] pb-6 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-[#650d27] text-yellow-400">
                        <GraduationCap size={32} />
                    </div>

                    <h2 className="text-xl font-extrabold tracking-wide text-[#650d27]">
                        DOMBOTOMBO GOVERNMENT PRIMARY SCHOOL
                    </h2>

                    <p className="mt-2 text-sm font-semibold uppercase tracking-widest text-gray-500">
                        Student Academic Report Card
                    </p>

                    <p className="mt-2 text-sm font-bold text-gray-700">
                        Academic Year: {reportYear}
                    </p>
                </div>

                <div className="my-6 grid gap-4 sm:grid-cols-2">
                    <div>
                        <p className="text-xs font-semibold uppercase text-gray-500">
                            Student Name
                        </p>
                        <p className="mt-1 font-bold text-gray-800">
                            {profile
                                ? `${profile.firstName || ""} ${profile.lastName || ""}`.trim()
                                : "Not available"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold uppercase text-gray-500">
                            Registration Number
                        </p>
                        <p className="mt-1 font-bold text-gray-800">
                            {profile?.registrationNumber || "Not available"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold uppercase text-gray-500">
                            Class
                        </p>
                        <p className="mt-1 font-bold text-gray-800">
                            {profile?.grade || "Not available"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold uppercase text-gray-500">
                            Report Generated
                        </p>
                        <p className="mt-1 font-bold text-gray-800">
                            {new Date().toLocaleDateString("en-GB")}
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[500px] border-collapse text-left text-sm">
                        <thead>
                            <tr className="bg-[#650d27] text-white">
                                <th className="border border-gray-300 px-4 py-3">
                                    Subject
                                </th>
                                <th className="border border-gray-300 px-4 py-3">
                                    Marks (%)
                                </th>
                                <th className="border border-gray-300 px-4 py-3">
                                    Grade
                                </th>
                                <th className="border border-gray-300 px-4 py-3">
                                    Status
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {results.length > 0 ? (
                                results.map((result) => (
                                    <tr key={result.id}>
                                        <td className="border border-gray-300 px-4 py-3 font-semibold">
                                            {result.subjectName || "Unknown Subject"}
                                        </td>
                                        <td className="border border-gray-300 px-4 py-3">
                                            {result.marks ?? "Pending"}
                                        </td>
                                        <td className="border border-gray-300 px-4 py-3 font-bold">
                                            {result.grade || "Pending"}
                                        </td>
                                        <td className="border border-gray-300 px-4 py-3">
                                            {result.status || "Not recorded"}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="4"
                                        className="border border-gray-300 px-4 py-6 text-center text-gray-500"
                                    >
                                        No examination results available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-semibold uppercase text-gray-500">
                            Examinations
                        </p>
                        <p className="mt-2 text-2xl font-extrabold text-gray-800">
                            {results.length}
                        </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-semibold uppercase text-gray-500">
                            Average Marks
                        </p>
                        <p className="mt-2 text-2xl font-extrabold text-gray-800">
                            {average}{average !== "N/A" ? "%" : ""}
                        </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-semibold uppercase text-gray-500">
                            Graded Subjects
                        </p>
                        <p className="mt-2 text-2xl font-extrabold text-gray-800">
                            {gradedResults.length}
                        </p>
                    </div>
                </div>

                <div className="mt-12 grid gap-12 sm:grid-cols-2">
                    <div className="border-t border-gray-400 pt-2">
                        <p className="text-sm font-semibold text-gray-700">
                            Class Teacher's Signature
                        </p>
                    </div>

                    <div className="border-t border-gray-400 pt-2">
                        <p className="text-sm font-semibold text-gray-700">
                            Principal's Signature
                        </p>
                    </div>
                </div>

                <div className="mt-10 border-t border-gray-200 pt-4 text-center">
                    <p className="text-xs text-gray-500">
                        Dombotombo Government Primary School
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                        Official Student Academic Report
                    </p>
                </div>
            </div>

            <style>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 15mm;
                    }

                    body * {
                        visibility: hidden !important;
                    }

                    #student-report-card,
                    #student-report-card * {
                        visibility: visible !important;
                    }

                    #student-report-card {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        border: none !important;
                        box-shadow: none !important;
                        padding: 0 !important;
                    }
                }
            `}</style>
        </section>
    );
}
