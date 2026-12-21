
const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080"
).replace(/\/+$/, "");

function getHeaders() {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("Your session has expired. Please log in again.");
    }

    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    };
}

async function handleResponse(response, defaultMessage) {
    const responseText = await response.text();

    if (!response.ok) {
        let message = responseText || defaultMessage;

        try {
            const errorData = JSON.parse(responseText);
            message =
                errorData.message ||
                errorData.detail ||
                errorData.error ||
                message;
        } catch {
            // Keep the response text as the error message.
        }

        throw new Error(message);
    }

    if (!responseText) {
        return null;
    }

    try {
        return JSON.parse(responseText);
    } catch {
        throw new Error("The server returned invalid data.");
    }
}

// =====================================================
// TEACHERS
// =====================================================

export async function getAllTeachers() {
    const response = await fetch(`${API_URL}/teachers`, {
        method: "GET",
        headers: getHeaders(),
    });

    const data = await handleResponse(
        response,
        "Failed to load teachers."
    );

    if (!Array.isArray(data)) {
        throw new Error("The server returned invalid teacher data.");
    }

    return data;
}

// =====================================================
// TEACHER ASSIGNMENT SUBMISSIONS
// =====================================================

export async function getTeacherSubmissions() {
    const response = await fetch(
        `${API_URL}/teacher/assignment-submissions`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    const data = await handleResponse(
        response,
        "Failed to load student submissions."
    );

    return Array.isArray(data) ? data : [];
}

export async function getSubmissionsForAssignment(assignmentId) {
    const response = await fetch(
        `${API_URL}/teacher/assignment-submissions/assignment/${assignmentId}`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    const data = await handleResponse(
        response,
        "Failed to load assignment submissions."
    );

    return Array.isArray(data) ? data : [];
}

export async function gradeAssignmentSubmission(submissionId, gradeData) {
    const response = await fetch(
        `${API_URL}/teacher/assignment-submissions/${submissionId}/grade`,
        {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify(gradeData),
        }
    );

    return handleResponse(
        response,
        "Failed to grade submission."
    );
}

// =====================================================
// TEACHER SUBJECTS
// =====================================================

export async function getMyTeacherSubjects() {
    const response = await fetch(
        `${API_URL}/teachers/me/subjects`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    const data = await handleResponse(
        response,
        "Failed to load your subjects."
    );

    return Array.isArray(data) ? data : [];
}

// =====================================================
// TEACHER EXAM RESULTS
// =====================================================

export async function getTeacherExams() {
    const response = await fetch(
        `${API_URL}/results/teacher/exams`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    const data = await handleResponse(
        response,
        "Failed to load your exams."
    );

    return Array.isArray(data) ? data : [];
}

export async function getStudentsForExam(examId) {
    const response = await fetch(
        `${API_URL}/results/teacher/exam/${examId}`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    const data = await handleResponse(
        response,
        "Failed to load students for this exam."
    );

    return Array.isArray(data) ? data : [];
}

export async function createStudentResult(resultData) {
    const response = await fetch(
        `${API_URL}/results/teacher`,
        {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(resultData),
        }
    );

    return handleResponse(
        response,
        "Failed to save student result."
    );
}

export async function updateStudentResult(resultId, resultData) {
    const response = await fetch(
        `${API_URL}/results/teacher/${resultId}`,
        {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify(resultData),
        }
    );

    return handleResponse(
        response,
        "Failed to update student result."
    );
}

// =====================================================
// TEACHER ASSIGNMENTS
// =====================================================

export async function getTeacherAssignments() {
    const response = await fetch(
        `${API_URL}/assignments/teacher/my-assignments`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    const data = await handleResponse(
        response,
        "Failed to load your assignments."
    );

    return Array.isArray(data) ? data : [];
}

export async function createTeacherAssignment(assignmentData) {
    const response = await fetch(
        `${API_URL}/assignments/teacher`,
        {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(assignmentData),
        }
    );

    return handleResponse(
        response,
        "Failed to create assignment."
    );
}

export async function updateTeacherAssignment(
    assignmentId,
    assignmentData
) {
    const response = await fetch(
        `${API_URL}/assignments/teacher/${assignmentId}`,
        {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify(assignmentData),
        }
    );

    return handleResponse(
        response,
        "Failed to update assignment."
    );
}

export async function deleteTeacherAssignment(assignmentId) {
    const response = await fetch(
        `${API_URL}/assignments/teacher/${assignmentId}`,
        {
            method: "DELETE",
            headers: getHeaders(),
        }
    );

    return handleResponse(
        response,
        "Failed to delete assignment."
    );
}

// =====================================================
// ALL SCHOOL SUBJECTS
// =====================================================

export async function getAllSubjects() {
    const response = await fetch(
        `${API_URL}/api/subjects`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    const data = await handleResponse(
        response,
        "Failed to load subjects."
    );

    return Array.isArray(data) ? data : [];
}
// =====================================================
// TEACHER ATTENDANCE
// =====================================================

export async function markStudentAttendance(attendanceData) {
    const response = await fetch(`${API_URL}/attendance/teacher`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(attendanceData),
    });

    return handleResponse(
        response,
        "Failed to mark student attendance."
    );
}

export async function updateStudentAttendance(attendanceId, attendanceData) {
    const response = await fetch(
        `${API_URL}/attendance/teacher/${attendanceId}`,
        {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify(attendanceData),
        }
    );

    return handleResponse(
        response,
        "Failed to update student attendance."
    );
}

export async function getSubjectAttendance(subjectId, academicYear) {
    const params = new URLSearchParams({ academicYear });

    const response = await fetch(
        `${API_URL}/attendance/teacher/subject/${subjectId}?${params}`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    const data = await handleResponse(
        response,
        "Failed to load subject attendance."
    );

    return Array.isArray(data) ? data : [];
}

export async function getSubjectAttendanceSummary(subjectId, academicYear) {
    const params = new URLSearchParams({ academicYear });

    const response = await fetch(
        `${API_URL}/attendance/teacher/subject/${subjectId}/summary?${params}`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    const data = await handleResponse(
        response,
        "Failed to load attendance summary."
    );

    return Array.isArray(data) ? data : [];
}

export async function getStudentsForAttendance(subjectId, academicYear) {
    const params = new URLSearchParams({ academicYear });

    const response = await fetch(
        `${API_URL}/attendance/teacher/subject/${subjectId}/students?${params}`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    const data = await handleResponse(
        response,
        "Failed to load enrolled students."
    );

    return Array.isArray(data) ? data : [];
}
// export async function getStudentsForAttendance(subjectId, academicYear) {
//   const params = new URLSearchParams({
//     academicYear: String(academicYear),
//   });

//   const response = await fetch(
//     `${API_URL}/attendance/teacher/subject/${subjectId}/students?${params}`,
//     {
//       method: "GET",
//       headers: getHeaders(),
//     }
//   );

//   const data = await handleResponse(
//     response,
//     "Failed to load enrolled students."
//   );

//   return Array.isArray(data) ? data : [];
// }