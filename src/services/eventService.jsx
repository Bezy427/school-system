
import api from "../api/axios";

// Get all events (Principal)
export const getAllEvents = async () => {
    const response = await api.get("/events/all");
    return response.data;
};

// Get published events (Students, Teachers, Principal)
export const getPublishedEvents = async () => {
    const response = await api.get("/events");
    return response.data;
};

// Get a single event by ID
export const getEventById = async (id) => {
    const response = await api.get(`/events/${id}`);
    return response.data;
};

// Create a new event
export const createEvent = async (eventData) => {
    const response = await api.post("/events", eventData);
    return response.data;
};

// Update an existing event
export const updateEvent = async (id, eventData) => {
    const response = await api.put(`/events/${id}`, eventData);
    return response.data;
};

// Delete an event
export const deleteEvent = async (id) => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
};
