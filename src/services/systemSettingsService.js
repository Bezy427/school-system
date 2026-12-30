
const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080"
).replace(/\/+$/, "");

async function request(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("You are not logged in. Please log in again.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...options.headers,
        },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.error ||
            "Unable to process system settings request."
        );
    }

    return data;
}

export function getSystemSettings() {
    return request("/system-settings");
}

export function updateSystemSettings(settings) {
    return request("/system-settings", {
        method: "PUT",
        body: JSON.stringify(settings),
    });
}
