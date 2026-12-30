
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
            // Keep default error message.
        }

        throw new Error(message);
    }

    return response.json();
}

async function updateAdminData(endpoint, body) {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("You are not logged in. Please log in again.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        let message = `Request failed (${response.status})`;

        try {
            const errorData = await response.json();
            message = errorData.message || errorData.error || message;
        } catch {
            // Keep default error message.
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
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

// DASHBOARD DATA

export async function getAdminStudents() {
    return extractList(await getAdminData("/api/students"));
}

export async function getAdminTeachers() {
    return extractList(await getAdminData("/api/teachers"));
}

export async function getAdminLectures() {
    return extractList(await getAdminData("/api/lectures"));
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

// PRINCIPAL ACCOUNT SETTINGS

export async function getMyPrincipal() {
    return getAdminData("/principal/me");
}

export async function updateMyPrincipal(request) {
    return updateAdminData("/principal/me", request);
}

// PRINCIPAL PASSWORD CHANGE

export async function changeMyPrincipalPassword({
    currentPassword,
    password,
    confirmPassword,
}) {
    return updateMyPrincipal({
        currentPassword,
        password,
        confirmPassword,
    });
}
