
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import Register from "./pages/Register";

import AdminStudents from "./pages/admin/AdminStudents";
import AdminEnrollments from "./pages/admin/AdminEnrollments";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAttendance from "./pages/admin/AdminAttendance";
import FinanceDashboard from "./pages/admin/FinanceDashboard";
import FeeStructures from "./pages/admin/FeeStructures";
import Invoices from "./pages/admin/Invoices";
import Events from "./pages/admin/Events";
import Announcements from "./pages/admin/Announcements";

import StudentInvoices from "./pages/student/StudentInvoices";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";
import StudentSubjects from "./pages/student/StudentSubjects";
import Assignments from "./pages/student/Assignments";
import StudentAttendance from "./pages/student/StudentAttendance";
import StudentResults from "./pages/student/StudentResults";
import StudentEvents from "./pages/student/StudentEvents";
import StudentAnnouncements from "./pages/student/StudentAnnouncements";

import TeacherDashboard from "./pages/teacher/TeacherDashboard";

import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
    return (
        <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Principal routes */}
            <Route
                path="/admin"
                element={
                    <ProtectedRoute allowedRoles={["PRINCIPAL"]}>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/students"
                element={
                    <ProtectedRoute allowedRoles={["PRINCIPAL"]}>
                        <AdminStudents />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/enrollments"
                element={
                    <ProtectedRoute allowedRoles={["PRINCIPAL"]}>
                        <AdminEnrollments />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/attendance"
                element={
                    <ProtectedRoute allowedRoles={["PRINCIPAL"]}>
                        <AdminAttendance />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/fees"
                element={
                    <ProtectedRoute allowedRoles={["PRINCIPAL"]}>
                        <FinanceDashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/fee-structures"
                element={
                    <ProtectedRoute allowedRoles={["PRINCIPAL"]}>
                        <FeeStructures />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/invoices"
                element={
                    <ProtectedRoute allowedRoles={["PRINCIPAL"]}>
                        <Invoices />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/events"
                element={
                    <ProtectedRoute allowedRoles={["PRINCIPAL"]}>
                        <Events />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/announcements"
                element={
                    <ProtectedRoute allowedRoles={["PRINCIPAL"]}>
                        <Announcements />
                    </ProtectedRoute>
                }
            />

            {/* Student routes */}
            <Route
                path="/students"
                element={
                    <ProtectedRoute allowedRoles={["STUDENT"]}>
                        <StudentDashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/students/profile"
                element={
                    <ProtectedRoute allowedRoles={["STUDENT"]}>
                        <StudentProfile />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/students/subjects"
                element={
                    <ProtectedRoute allowedRoles={["STUDENT"]}>
                        <StudentSubjects />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/students/assignments"
                element={
                    <ProtectedRoute allowedRoles={["STUDENT"]}>
                        <Assignments />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/students/attendance"
                element={
                    <ProtectedRoute allowedRoles={["STUDENT"]}>
                        <StudentAttendance />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/students/results"
                element={
                    <ProtectedRoute allowedRoles={["STUDENT"]}>
                        <StudentResults />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/students/fees"
                element={
                    <ProtectedRoute allowedRoles={["STUDENT"]}>
                        <StudentInvoices />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/students/events"
                element={
                    <ProtectedRoute allowedRoles={["STUDENT"]}>
                        <StudentEvents />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/students/announcements"
                element={
                    <ProtectedRoute allowedRoles={["STUDENT"]}>
                        <StudentAnnouncements />
                    </ProtectedRoute>
                }
            />

            {/* Teacher routes */}
            <Route
                path="/teachers"
                element={
                    <ProtectedRoute allowedRoles={["TEACHER"]}>
                        <TeacherDashboard />
                    </ProtectedRoute>
                }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
