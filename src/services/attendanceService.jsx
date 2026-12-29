
import api from "../api/axios";

// PRINCIPAL: Retrieve all school attendance records
export const getAllAttendance = async () => {
    const response = await api.get("/attendance/admin/all");
    return response.data;
};

// PRINCIPAL: Retrieve attendance by academic year
export const getAttendanceByAcademicYear = async (academicYear) => {
    const response = await api.get("/attendance/admin/year", {
        params: { academicYear },
    });

    return response.data;
};

// PRINCIPAL: Retrieve attendance by date
export const getAttendanceByDate = async (date) => {
    const response = await api.get("/attendance/admin/date", {
        params: { date },
    });

    return response.data;
};
