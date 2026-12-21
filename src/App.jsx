
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import Register from "./pages/Register";
import AdminStudents from "./pages/admin/AdminStudents";
import AdminEnrollments from "./pages/admin/AdminEnrollments";
import AdminDashboard from "./pages/admin/AdminDashboard";
import PrincipalLectures from "./pages/admin/PrincipalLectures";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";
import StudentSubjects from "./pages/student/StudentSubjects";
import Assignments from "./pages/student/Assignments";

import TeacherDashboard from "./pages/teacher/TeacherDashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import StudentAttendance from "./pages/student/StudentAttendance";

export default function App() {
  return (
    <Routes>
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
          <ProtectedRoute>
            <StudentAttendance />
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

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
