
const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080"
).replace(/\/+$/, "");

async function getAdminData(endpoint) {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("You are not logged in. Please log in again.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
        },
    });

    if (!response.ok) {
        let message = `Request failed (${response.status})`;

        try {
            const errorData = await response.json();
            message = errorData.message || errorData.error || message;
        } catch {
            // Keep the default error message.
        }

        throw new Error(message);
    }

    return response.json();
}

function extractList(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.items)) return data.items;

    return [];
}

export async function getAdminStudents() {
    const data = await getAdminData("/api/students");
    return extractList(data);
}

export async function getAdminTeachers() {
    const data = await getAdminData("/api/teachers");
    return extractList(data);
}

export async function getAdminLectures() {
    const data = await getAdminData("/api/lectures");
    return extractList(data);
}

export async function getAdminPrincipals() {
    const data = await getAdminData("/api/principal");

    if (Array.isArray(data)) return data;

    if (data && typeof data === "object") {
        if (Array.isArray(data.data)) return data.data;
        if (Array.isArray(data.content)) return data.content;

        return [data];
    }

    return [];
}
