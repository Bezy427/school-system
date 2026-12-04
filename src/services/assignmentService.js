
const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080"
).replace(/\/$/, "");

export async function getMyAssignments() {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("Your session has expired. Please log in again.");
    }

    const response = await fetch(`${API_URL}/assignments/my-assignments`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        let message = "Failed to load assignments.";

        try {
            const errorData = await response.json();
            message = errorData.message || errorData.detail || message;
        } catch {
            // Keep the default message if the response is not JSON.
        }

        throw new Error(message);
    }

    return response.json();
}
