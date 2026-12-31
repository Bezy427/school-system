
import { useMemo } from "react";
import {
    TrendingUp,
    Award,
    BookOpen,
    Target,
    BarChart3,
    TrendingDown,
} from "lucide-react";

export default function StudentPerfomanceAnalytics({
    results = [],
    selectedYear = "ALL",
}) {
    const analytics = useMemo(() => {
        const filteredResults = selectedYear === "ALL"
            ? results
            : results.filter(
                (result) =>
                    String(result.academicYear) === String(selectedYear)
            );

        const graded = filteredResults
            .map((result) => ({
                ...result,
                numericMarks: Number(result.marks),
            }))
            .filter(
                (result) =>
                    result.marks !== null &&
                    result.marks !== undefined &&
                    result.marks !== "" &&
                    Number.isFinite(result.numericMarks) &&
                    result.numericMarks >= 0 &&
                    result.numericMarks <= 100
            );

        const average = graded.length
            ? graded.reduce(
                (sum, result) => sum + result.numericMarks,
                0
            ) / graded.length
            : 0;

        const subjectsMap = {};
        const yearMap = {};
        const gradeDistribution = {};

        graded.forEach((result) => {
            const subject = result.subjectName || "Unknown Subject";
            const year = result.academicYear || "Unknown Year";
            const grade = result.grade || "Ungraded";

            if (!subjectsMap[subject]) {
                subjectsMap[subject] = { total: 0, count: 0 };
            }

            subjectsMap[subject].total += result.numericMarks;
            subjectsMap[subject].count += 1;

            if (!yearMap[year]) {
                yearMap[year] = { total: 0, count: 0 };
            }

            yearMap[year].total += result.numericMarks;
            yearMap[year].count += 1;

            gradeDistribution[grade] =
                (gradeDistribution[grade] || 0) + 1;
        });

        const subjects = Object.entries(subjectsMap)
            .map(([name, data]) => ({
                name,
                average: data.total / data.count,
                count: data.count,
            }))
            .sort((a, b) => b.average - a.average);

        const yearComparison = Object.entries(yearMap)
            .map(([year, data]) => ({
                year,
                average: data.total / data.count,
                count: data.count,
            }))
            .filter((item) => item.year !== "Unknown Year")
            .sort((a, b) => Number(a.year) - Number(b.year));

        const trend = [...graded].sort(
            (a, b) =>
                new Date(a.examDate || 0) -
                new Date(b.examDate || 0)
        );

        return {
            graded,
            average,
            subjects,
            gradeDistribution: Object.entries(gradeDistribution).sort(
                (a, b) => b[1] - a[1]
            ),
            trend,
            yearComparison,
        };
    }, [results, selectedYear]);

    const strongest = analytics.subjects[0] || null;

    const weakest = analytics.subjects.length
        ? analytics.subjects[analytics.subjects.length - 1]
        : null;

    function getBarColor(value) {
        if (value >= 80) return "bg-green-500";
        if (value >= 60) return "bg-blue-500";
        if (value >= 50) return "bg-yellow-500";
        return "bg-red-500";
    }

    function getPerformanceLabel(value) {
        if (value >= 80) return "Excellent";
        if (value >= 70) return "Very Good";
        if (value >= 60) return "Good";
        if (value >= 50) return "Fair";
        return "Needs Improvement";
    }

    if (analytics.graded.length === 0) {
        return (
            <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
                <BarChart3
                    size={38}
                    className="mx-auto text-[#790d29]"
                />
                <h3 className="mt-4 font-bold text-gray-800">
                    Performance Analytics
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                    Analytics will appear once your examination marks
                    have been recorded for this academic period.
                </p>
            </section>
        );
    }

    return (
        <section className="mb-8 space-y-6">

            <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#790d29]">
                    Academic Insights
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-gray-800">
                    Student Performance Analytics
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                    {selectedYear === "ALL"
                        ? "An overview of your recorded examination performance."
                        : `Your examination performance for academic year ${selectedYear}.`}
                </p>
            </div>

            {/* Summary cards */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Overall Average
                        </p>
                        <TrendingUp className="text-green-600" size={22} />
                    </div>
                    <h4 className="mt-3 text-3xl font-extrabold text-gray-800">
                        {analytics.average.toFixed(1)}%
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                        {getPerformanceLabel(analytics.average)}
                    </p>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Exams Graded
                        </p>
                        <BookOpen className="text-blue-600" size={22} />
                    </div>
                    <h4 className="mt-3 text-3xl font-extrabold text-gray-800">
                        {analytics.graded.length}
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                        Recorded examination results
                    </p>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Subjects Assessed
                        </p>
                        <Target className="text-[#790d29]" size={22} />
                    </div>
                    <h4 className="mt-3 text-3xl font-extrabold text-gray-800">
                        {analytics.subjects.length}
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                        Subjects with recorded marks
                    </p>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Best Subject
                        </p>
                        <Award className="text-yellow-600" size={22} />
                    </div>
                    <h4 className="mt-3 truncate text-xl font-extrabold text-gray-800">
                        {strongest?.name || "N/A"}
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                        {strongest
                            ? `${strongest.average.toFixed(1)}% average`
                            : "No data available"}
                    </p>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Lowest Subject
                        </p>
                        <TrendingDown className="text-red-600" size={22} />
                    </div>
                    <h4 className="mt-3 truncate text-xl font-extrabold text-gray-800">
                        {weakest?.name || "N/A"}
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                        {weakest
                            ? `${weakest.average.toFixed(1)}% average`
                            : "No data available"}
                    </p>
                </div>

            </div>

            {/* Subject averages and grade distribution */}
            <div className="grid gap-6 xl:grid-cols-2">

                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <h4 className="font-bold text-gray-800">
                        Average Marks by Subject
                    </h4>
                    <p className="mb-6 mt-1 text-xs text-gray-500">
                        Your average performance in each subject.
                    </p>

                    <div className="space-y-6">
                        {analytics.subjects.map((subject) => (
                            <div key={subject.name}>
                                <div className="mb-2 flex justify-between gap-3 text-sm">
                                    <span className="font-semibold text-gray-700">
                                        {subject.name}
                                    </span>
                                    <span className="font-bold text-gray-800">
                                        {subject.average.toFixed(1)}%
                                    </span>
                                </div>

                                <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                                    <div
                                        className={`h-full rounded-full transition-all ${getBarColor(subject.average)}`}
                                        style={{
                                            width: `${Math.max(0, Math.min(100, subject.average))}%`,
                                        }}
                                    />
                                </div>
                                <p className="mt-1 text-xs text-gray-400">
                                    {subject.count} examination(s)
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <h4 className="font-bold text-gray-800">
                        Grade Distribution
                    </h4>
                    <p className="mb-6 mt-1 text-xs text-gray-500">
                        Breakdown of your recorded grades.
                    </p>

                    <div className="space-y-5">
                        {analytics.gradeDistribution.map(([grade, count]) => {
                            const percentage =
                                (count / analytics.graded.length) * 100;

                            return (
                                <div key={grade}>
                                    <div className="mb-2 flex justify-between text-sm">
                                        <span className="font-semibold text-gray-700">
                                            Grade {grade}
                                        </span>
                                        <span className="text-gray-500">
                                            {count} ({percentage.toFixed(0)}%)
                                        </span>
                                    </div>

                                    <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                                        <div
                                            className="h-full rounded-full bg-[#790d29]"
                                            style={{
                                                width: `${percentage}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>

            {/* Academic year comparison */}
            {selectedYear === "ALL" && (
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <h4 className="font-bold text-gray-800">
                        Academic-Year Performance Comparison
                    </h4>

                    <p className="mb-6 mt-1 text-xs text-gray-500">
                        Compare your average examination marks across academic years.
                    </p>

                    {analytics.yearComparison.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            Academic-year comparison is not available yet.
                        </p>
                    ) : (
                        <div className="space-y-6">
                            {analytics.yearComparison.map((item, index) => {
                                const previous = analytics.yearComparison[index - 1];

                                const difference = previous
                                    ? item.average - previous.average
                                    : null;

                                return (
                                    <div key={item.year}>
                                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                            <span className="font-semibold text-gray-700">
                                                Academic Year {item.year}
                                            </span>
                                            <span className="font-bold text-gray-800">
                                                {item.average.toFixed(1)}%
                                            </span>
                                        </div>

                                        <div className="h-4 overflow-hidden rounded-full bg-gray-100">
                                            <div
                                                className={`h-full rounded-full ${getBarColor(item.average)}`}
                                                style={{
                                                    width: `${Math.max(0, Math.min(100, item.average))}%`,
                                                }}
                                            />
                                        </div>

                                        <div className="mt-2 flex justify-between text-xs text-gray-500">
                                            <span>
                                                {item.count} graded examination(s)
                                            </span>
                                            {difference !== null && (
                                                <span className={
                                                    difference > 0
                                                        ? "font-semibold text-green-600"
                                                        : difference < 0
                                                        ? "font-semibold text-red-600"
                                                        : "text-gray-500"
                                                }>
                                                    {difference > 0 ? "+" : ""}
                                                    {difference.toFixed(1)} percentage points
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Performance trend */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h4 className="font-bold text-gray-800">
                    Examination Performance Trend
                </h4>
                <p className="mb-6 mt-1 text-xs text-gray-500">
                    Marks recorded across your examinations, ordered by date.
                </p>

                <div className="space-y-5">
                    {analytics.trend.map((result, index) => (
                        <div
                            key={result.id ?? `${result.subjectName}-${index}`}
                            className="grid grid-cols-[minmax(0,1fr)_minmax(100px,2fr)_55px] items-center gap-3"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-gray-700">
                                    {result.subjectName || "Unknown Subject"}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {result.examDate || "Date unavailable"}
                                </p>
                            </div>

                            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                                <div
                                    className={`h-full rounded-full ${getBarColor(result.numericMarks)}`}
                                    style={{
                                        width: `${Math.max(0, Math.min(100, result.numericMarks))}%`,
                                    }}
                                />
                            </div>

                            <p className="text-right text-sm font-bold text-gray-800">
                                {result.numericMarks}%
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Performance insight */}
            <div className="rounded-2xl border border-[#ead6dc] bg-[#fff8fa] p-6">
                <h4 className="font-bold text-[#650d27]">
                    Performance Overview
                </h4>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                    Your current overall average is{" "}
                    <strong>{analytics.average.toFixed(1)}%</strong>.
                    {strongest && (
                        <>
                            {" "}Your strongest subject is{" "}
                            <strong>{strongest.name}</strong>.
                        </>
                    )}
                    {weakest && analytics.subjects.length > 1 && (
                        <>
                            {" "}Your lowest subject average is in{" "}
                            <strong>{weakest.name}</strong>.
                        </>
                    )}
                    {" "}Use these results to identify subjects that may
                    need more attention.
                </p>
            </div>

        </section>
    );
}
