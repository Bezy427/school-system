
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
    const token = localStorage.getItem("token");

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem("user"));
    } catch {
        user = null;
    }

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    // Normalize roles such as "teacher", "Teacher" and "ROLE_TEACHER".
    const userRole = String(user.role || "")
        .replace(/^ROLE_/i, "")
        .toUpperCase();

    const permittedRoles = allowedRoles.map(role =>
        String(role).replace(/^ROLE_/i, "").toUpperCase()
    );

    if (permittedRoles.length > 0 && !permittedRoles.includes(userRole)) {
        console.error("Access denied. User role:", userRole);
        return <Navigate to="/login" replace />;
    }

    return children;
}
