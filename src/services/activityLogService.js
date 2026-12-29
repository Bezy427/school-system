
import api from "../api/axios";

// Get all activity log records (Principal only)
export const getActivityLogs = async () => {
    const response = await api.get("/activity-logs");
    return response.data;
};
