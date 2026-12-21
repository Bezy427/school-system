
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export async function getMyStudentProfile() {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("You are not logged in. Please log in.");
    }

    const response = await fetch(`${API_URL}/students/me`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error("Your session has expired. Please log in.");
        }

        if (response.status === 403) {
            throw new Error("You do not have permission to access this profile.");
        }

        throw new Error("Failed to fetch student profile. Please try again later.");
    }

    return response.json();
}

export async function getMyStudentEnrollments() {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("You are not logged in. Please log in.");
    }

    const response = await fetch(`${API_URL}/enrollments/my-enrollments`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error("Your session has expired. Please log in.");
        }

        if (response.status === 403) {
            throw new Error("You do not have permission to access your enrollments.");
        }

        if (response.status === 404) {
            throw new Error("Student profile not found.");
        }

        throw new Error("Failed to fetch your enrolled subjects.");
    }

    return response.json();
}
export async function getMyStudentResults() {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("You are not logged in. Please log in.");
    }

    const response = await fetch(`${API_URL}/results/student/my-results`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error("Your session has expired. Please log in.");
        }

        if (response.status === 403) {
            throw new Error("You do not have permission to access your results.");
        }

        throw new Error("Failed to fetch your examination results.");
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [];
}
