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