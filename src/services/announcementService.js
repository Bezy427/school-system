
import api from "../api/axios";

// Get all announcements (Principal)
export const getAllAnnouncements = async () => {
    const response = await api.get("/announcements/all");
    return response.data;
};

// Get published announcements (Students and Teachers)
export const getPublishedAnnouncements = async () => {
    const response = await api.get("/announcements");
    return response.data;
};

// Get one announcement by ID (Principal)
export const getAnnouncementById = async (id) => {
    const response = await api.get(`/announcements/${id}`);
    return response.data;
};

// Create announcement (Principal)
export const createAnnouncement = async (announcementData) => {
    const response = await api.post("/announcements", announcementData);
    return response.data;
};

// Update announcement (Principal)
export const updateAnnouncement = async (id, announcementData) => {
    const response = await api.put(
        `/announcements/${id}`,
        announcementData
    );
    return response.data;
};

// Delete announcement (Principal)
export const deleteAnnouncement = async (id) => {
    const response = await api.delete(`/announcements/${id}`);
    return response.data;
};
